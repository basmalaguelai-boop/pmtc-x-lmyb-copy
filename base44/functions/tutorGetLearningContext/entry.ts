import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { emptyState, normalizeState, currentSchoolYear, firstOf, asArray } from '../../shared/visualTutorState.ts';
import { buildProgramContext } from '../../shared/programmes.ts';
import { buildLearnerHistory, deriveAssumptions, mergeAssumptions } from '../../shared/learnerProfile.ts';

// get_learning_context — profil autorisé, référentiel applicable, acquis utiles
// et état de séance. L'identité vient de la session authentifiée : aucun
// student_id fourni par le modèle n'est accepté.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionKey = String(body.session_key || '').trim();
    if (!sessionKey) return Response.json({ error: 'session_key is required' }, { status: 400 });
    const courseText = String(body.course_text || '').slice(0, 20000);

    const profile = await firstOf(base44.entities.StudentProfile.filter({ created_by_id: user.id }, { limit: 1 }));

    // Le profil fournit le cadre scolaire une fois pour toutes : le tuteur ne le
    // redemande pas à chaque séance.
    const level = String(body.level || profile?.level || '').trim();
    const academicYear = String(body.academic_year || profile?.academic_year || currentSchoolYear()).trim();
    const track = String(body.track || profile?.track || '').trim();
    const specialtiesInput = Array.isArray(body.specialties) && body.specialties.length
      ? body.specialties
      : asArray(profile?.specialties);
    const optionsInput = Array.isArray(body.options) && body.options.length
      ? body.options
      : asArray(profile?.options);
    const specialties = specialtiesInput.map(String).slice(0, 6);
    const options = optionsInput.map(String).slice(0, 6);
    const subject = String(body.subject || '').trim();

    let session = await firstOf(base44.entities.VisualTutorSession.filter({ session_key: sessionKey }, { limit: 1 }));

    if (!session) {
      session = await base44.entities.VisualTutorSession.create({
        session_key: sessionKey,
        title: String(body.title || body.subject || 'Séance Tuteur visuel').slice(0, 120),
        tutor_session_id: String(body.tutor_session_id || ''),
        agent_conversation_id: String(body.agent_conversation_id || ''),
        subject,
        level,
        school_year: academicYear,
        track,
        specialties,
        options,
        chapter: String(body.chapter || ''),
        objective: String(body.objective || '').slice(0, 300),
        course_excerpt: courseText,
        step: 'diagnostic',
        revision: 0,
        mindmap: emptyState().mindmap,
        visuals: [],
        revealed_elements: [],
        key_points: [],
        processed_requests: [],
      });
    } else {
      if (session.created_by_id && session.created_by_id !== user.id) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
      const patch = {};
      if (body.agent_conversation_id && !session.agent_conversation_id) patch.agent_conversation_id = String(body.agent_conversation_id);
      if (body.tutor_session_id && !session.tutor_session_id) patch.tutor_session_id = String(body.tutor_session_id);
      if (body.subject && !session.subject) patch.subject = subject.slice(0, 80);
      if (level && !session.level) patch.level = level.slice(0, 40);
      if (academicYear && !session.school_year) patch.school_year = academicYear.slice(0, 20);
      if (track && !session.track) patch.track = track.slice(0, 40);
      if (specialties.length && !(session.specialties || []).length) patch.specialties = specialties;
      if (options.length && !(session.options || []).length) patch.options = options;
      if (body.chapter && !session.chapter) patch.chapter = String(body.chapter).slice(0, 160);
      if (body.objective && !session.objective) patch.objective = String(body.objective).slice(0, 300);
      if (courseText && !session.course_excerpt) patch.course_excerpt = courseText;
      if (Object.keys(patch).length) {
        session = await base44.entities.VisualTutorSession.update(session.id, patch);
      }
    }

    const skills = asArray(await base44.entities.VisualTutorSkill.filter({ created_by_id: user.id }, { limit: 60 }));

    // Profil d'apprentissage : erreurs récurrentes, niveau d'aide réellement
    // utilisé et suppositions corrigeables. Le tuteur choisit son aide AVANT de
    // poser sa question, au lieu de repartir de zéro à chaque séance.
    const [attemptsPage, observationsPage] = await Promise.all([
      base44.entities.VisualTutorAttempt.filter({ created_by_id: user.id }, { sort: '-created_date', limit: 40 }),
      base44.entities.LearnerObservation.filter({ created_by_id: user.id }, { limit: 60 }),
    ]);
    const observations = asArray(observationsPage);
    const learnerHistory = buildLearnerHistory({
      skills,
      attempts: asArray(attemptsPage),
      observations,
    });
    const learner = {
      ...learnerHistory,
      assumptions: mergeAssumptions(deriveAssumptions(learnerHistory), observations),
    };

    const program = buildProgramContext({
      level: session.level || level,
      schoolSystem: profile?.school_system || 'french',
      subject: session.subject || subject,
      track: session.track || track,
      specialties: session.specialties?.length ? session.specialties : specialties,
      options: session.options?.length ? session.options : options,
    });

    // Référentiel utilisé par le tuteur : enregistré comme source pour que
    // l'élève voie sur quel programme s'appuie l'explication.
    const programFrame = (program?.frames || []).find((f) => f?.source);
    if (programFrame && session?.id) {
      const src = programFrame.source;
      const srcLabel = typeof src === 'string' ? src : (src?.label || 'Programme officiel');
      const label = `${srcLabel} — ${programFrame.label || session.subject || ''}`.trim();
      const detail = [
        typeof src === 'string' ? '' : src?.bulletin,
        typeof src === 'string' ? '' : src?.application,
        ...(programFrame.themes || []).slice(0, 4),
      ].filter(Boolean).join(' · ');
      const existing = Array.isArray(session.sources) ? session.sources : [];
      if (!existing.some((s) => s && s.label === label)) {
        const merged = [
          ...existing,
          { id: `src_prog_${existing.length + 1}`, kind: 'programme', label, detail },
        ].slice(-8);
        session = await base44.entities.VisualTutorSession.update(session.id, { sources: merged });
      }
    }

    return Response.json({
      session,
      profile: {
        first_name: profile?.first_name || '',
        level: profile?.level || '',
        academic_year: profile?.academic_year || '',
        school_system: profile?.school_system || 'french',
        track: profile?.track || '',
        specialties: profile?.specialties || [],
        options: profile?.options || [],
        learning_style: profile?.learning_style || '',
        strong_subjects: profile?.strong_subjects || [],
        weak_subjects: profile?.weak_subjects || [],
        exams_preparing: profile?.exams_preparing || [],
      },
      context: {
        school_year: session.school_year || academicYear,
        level: session.level || level,
        subject: session.subject || subject,
        track: session.track || track,
        specialties: session.specialties?.length ? session.specialties : specialties,
        options: session.options?.length ? session.options : options,
        program_verified: false,
        program_note: program.note,
      },
      program,
      state: normalizeState({
        mindmap: session.mindmap,
        visuals: session.visuals,
        revealed_elements: session.revealed_elements,
        current_visual_id: session.current_visual_id,
      }),
      skills: skills.map((s) => ({
        skill: s.skill,
        state: s.state,
        next_review: s.next_review || null,
        recurring_error: s.recurring_error || '',
      })),
      learner,
      revision: session.revision || 0,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}