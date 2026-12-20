// Génération du planning par l'IA : construit un contexte académique complet,
// demande un plan structuré, puis le valide dans les créneaux réels avant sauvegarde.

import { base44 } from "@/api/base44Client";
import {
  DAY_NAMES,
  addDaysStr,
  daysBetween,
  fmtHM,
  fromDateStr,
  gradeStrategy,
  holidayFor,
  holidayStatus,
  nextExam,
  todayStr,
} from "./plannerCalendar";
import { dayWindows, maxStudyMinutes, scheduleSessions } from "./plannerSlots";
import { chaptersForPrompt } from "./plannerChapters";

function normalizeTasks(tasks, today) {
  return (tasks || [])
    .filter((t) => t && !t.completed)
    .filter((t) => !t.due_date || t.due_date >= today)
    .sort((a, b) => String(a.due_date || "9999").localeCompare(String(b.due_date || "9999")))
    .slice(0, 40)
    .map((t) => ({
      titre: t.title,
      matiere: t.subject,
      echeance: t.due_date || null,
      priorite: t.priority || "moyenne",
      duree_estimee_min: t.duration_minutes || 30,
      type: t.work_type || null,
      chapitre: t.chapter || null,
    }));
}

export function buildPlanningContext({ profile, tasks, chapters, config, existingPlan, today = todayStr() }) {
  const holidays = config?.schoolCalendar?.holidays || [];
  const schoolCalendar = config?.schoolCalendar || {};
  const grade = gradeStrategy(profile?.level);
  const status = holidayStatus(today, holidays);
  const exam = nextExam(schoolCalendar.exams || [], today);
  const pendingTasks = normalizeTasks(tasks, today);

  const farthest = pendingTasks.reduce(
    (max, t) => (t.echeance ? Math.max(max, daysBetween(today, t.echeance) ?? 0) : max),
    0
  );

  let horizon = 14;
  if (farthest > 13) horizon = Math.min(21, farthest + 1);
  if (status.active) horizon = Math.min(21, Math.max(7, status.daysRemaining));

  const cfg = {
    constraints: config?.constraints || {},
    timetable: config?.timetable || null,
    weekReference: config?.weekReference || null,
    blockedSlots: config?.blockedSlots || [],
    commitments: schoolCalendar.commitments || [],
    holidays,
    publicHolidays: schoolCalendar.public_holidays || [],
    preferredHours: schoolCalendar.preferred_hours || null,
  };

  const dates = [];
  for (let i = 0; i < horizon; i++) {
    const date = addDaysStr(today, i);
    const windows = dayWindows(date, cfg);
    dates.push({
      date,
      day: DAY_NAMES[fromDateStr(date).getDay()],
      mode: holidayFor(date, holidays) ? "vacances" : "école",
      windows,
      maxMinutes: maxStudyMinutes(date, cfg),
      holiday: holidayFor(date, holidays),
    });
  }

  const recentFeedback = [];
  (existingPlan?.days || []).forEach((d) => {
    (d.sessions || []).forEach((s) => {
      if (s.feedback) recentFeedback.push({ date: d.date, matiere: s.subject, tache: s.task, retour: s.feedback });
    });
  });

  return {
    today,
    horizonEnd: addDaysStr(today, Math.max(0, horizon - 1)),
    mode: status.active ? "holiday" : "school",
    holiday: status.active,
    holidayDays: status.daysRemaining,
    holidayNext: status.next,
    grade,
    exam,
    profile: profile || {},
    schoolCalendar,
    pendingTasks,
    chapters: chapters || [],
    advanceLearning: !!config?.advanceLearning,
    dates,
    cfg,
    recentFeedback: recentFeedback.slice(-10),
  };
}

function windowsText(windows) {
  if (!windows?.length) return "aucun créneau libre";
  return windows.map(([a, b]) => `${fmtHM(a)}–${fmtHM(b)}`).join(", ");
}

function buildPrompt(ctx) {
  const p = ctx.profile || {};
  const school = ctx.schoolCalendar || {};
  const constraints = ctx.cfg?.constraints || {};
  const grade = ctx.grade;

  const student = [
    `- Prénom : ${p.first_name || "l'élève"}`,
    `- Classe : ${p.level || "non précisée"}${p.track ? ` (voie ${p.track})` : ""}`,
    p.specialties?.length ? `- Spécialités : ${p.specialties.join(", ")}` : null,
    p.options?.length ? `- Options : ${p.options.join(", ")}` : null,
    p.academic_goals ? `- Objectifs annoncés : ${p.academic_goals}` : null,
    p.weak_subjects?.length ? `- Matières fragiles : ${p.weak_subjects.join(", ")}` : null,
    p.strong_subjects?.length ? `- Matières fortes : ${p.strong_subjects.join(", ")}` : null,
    school.school_name || school.city || school.country
      ? `- Établissement : ${[school.school_name, school.city, school.country].filter(Boolean).join(" — ")}`
      : null,
    school.system ? `- Système : ${school.system === "french_abroad" ? "établissement français à l'étranger" : school.system === "french_metropole" ? "français (métropole)" : school.system === "american" ? "américain" : "autre"}` : null,
    school.academic_year || p.academic_year ? `- Année scolaire : ${school.academic_year || p.academic_year}` : null,
  ].filter(Boolean).join("\n");

  const days = ctx.dates
    .map((d) => `- ${d.date} (${d.day}) · ${d.mode} · libre : ${windowsText(d.windows)} · plafond ${Math.round(d.maxMinutes)} min`)
    .join("\n");

  const tasks = ctx.pendingTasks.length
    ? ctx.pendingTasks
        .map(
          (t) =>
            `- « ${t.titre} » · ${t.matiere}${t.chapitre ? ` (${t.chapitre})` : ""} · échéance : ${t.echeance || "aucune"} · priorité : ${t.priorite} · durée estimée : ${t.duree_estimee_min} min`
        )
        .join("\n")
    : "Aucun devoir importé. Construis uniquement des sessions de révision à partir des chapitres suivis et du programme.";

  const chapters = ctx.chapters.length
    ? JSON.stringify(chaptersForPrompt(ctx.chapters.slice(0, 60)), null, 1)
    : "Aucun chapitre enregistré : appuie-toi sur les chapitres typiques du programme officiel de sa classe et de ses spécialités, en les nommant précisément.";

  const feedback = ctx.recentFeedback.length
    ? ctx.recentFeedback.map((f) => `- ${f.date} · ${f.matiere} · « ${f.tache} » → ${f.retour}`).join("\n")
    : "Aucun retour d'expérience pour le moment.";

  const exams = (school.exams || []).filter((e) => e.confirmed !== false && e.date).length
    ? (school.exams || []).filter((e) => e.confirmed !== false && e.date).map((e) => `- ${e.date} · ${e.label}${e.subject ? ` (${e.subject})` : ""}`).join("\n")
    : "Aucun examen confirmé. N'invente jamais une date d'examen.";

  const blocked = (ctx.cfg?.blockedSlots || []).length
    ? (ctx.cfg.blockedSlots || []).map((b) => `- ${b.day || `jour ${b.dayIdx}`} ${b.from}–${b.to} (${b.label || b.type || "indisponible"})`).join("\n")
    : "Aucun créneau bloqué.";

  const commitments = (school.commitments || []).length
    ? (school.commitments || []).map((c) => `- ${c.date || DAY_NAMES[c.dayIdx != null ? (c.dayIdx + 1) % 7 : 1]} ${c.from}–${c.to} (${c.label || "engagement"})`).join("\n")
    : "Aucun engagement particulier.";

  const modeBlock = ctx.holiday
    ? `MODE VACANCES — l'élève est en vacances (${ctx.holiday?.label || "vacances"}, ${ctx.holidayDays} jour(s) restant(s)).
Règles de vacances :
- L'emploi du temps scolaire est suspendu : ne planifie aucun cours.
- Répartis les objectifs sur TOUTE la période de vacances, pas seulement les premiers jours.
- Travaille le matin (9h-12h30) et l'après-midi (14h-17h30), jamais le soir tard.
- Inclus la révision de chapitres déjà étudiés, les devoirs et les contrôles à venir.
- Prévois des jours de repos et du temps libre personnel : pas plus de 4 sessions par jour.
- Évite la surcharge ; prépare progressivement la rentrée sur les derniers jours.`
    : `MODE ÉCOLE — l'élève a cours. Les soirées de semaine restent légères (1 h à 1 h 30 max après les cours). La charge lourde (révisions de fond, annales, bacs blancs, dissertations) va sur les créneaux les plus libres : mercredi après-midi, vendredi soir, samedi et dimanche.`;

  return `Tu es le coach académique de PMTC (Prête-Moi Ton Cerveau). Tu construis un planning de révision réaliste, exigeant et personnalisé, directement affiché dans un calendrier. Tu ne discutes pas : tu produis un plan.

ÉLÈVE
${student}

DATE DU JOUR : ${ctx.today}
${modeBlock}

STRATÉGIE OBLIGATOIRE POUR CETTE CLASSE (${grade.label})${grade.exam ? ` — examen visé : ${grade.exam}` : ""} :
${grade.focus.map((f) => `- ${f}`).join("\n")}
${ctx.exam ? `\nPROCHAIN EXAMEN CONFIRMÉ : ${ctx.exam.label} le ${ctx.exam.date} (dans ${ctx.exam.days} jours).` : ""}

CONTRAINTES DE VIE
- Lever : ${constraints.wakeTime || "07:00"} · coucher : ${constraints.sleepTime || "22:30"} · fin des devoirs : ${constraints.studyEndTime || "22:00"}
- Charge maximale : ${constraints.maxStudyPerDay || 2.5} h par jour (plafonds réels ci-dessous)
${constraints.transportMode ? `- Transport : ${constraints.transportMode}${constraints.morningDeparture ? `, départ le matin à ${constraints.morningDeparture}` : ""}` : ""}
- Créneaux bloqués (hebdomadaires) :
${blocked}
- Engagements et activités :
${commitments}

EXAMENS ET ÉCHÉANCES CONFIRMÉS
${exams}

JOURS À PLANIFIER (créneaux RÉELLEMENT libres — tu ne dois jamais sortir de ces fenêtres)
${days}

DEVOIRS ET CONTRÔLES À PRÉPARER
${tasks}

BASE DE CHAPITRES DE L'ÉLÈVE (matière, chapitre, maîtrise, dernière révision, révision recommandée, difficultés)
${chapters}
${ctx.advanceLearning ? "\nL'élève a explicitement autorisé l'apprentissage anticipé : tu peux introduire des chapitres non encore étudiés, en le signalant dans le nom de la tâche." : "\nNe planifie que des chapitres déjà étudiés (ou les chapitres en cours du programme de sa classe)."}

DERNIERS RETOURS D'EXPÉRIENCE (adapte-toi : une notion « pas compris » revient plus tôt, en session courte et active)
${feedback}

RÈGLES DE PRODUCTION
1. Tâches PRÉCISES et actionnables, jamais « Réviser les maths ». Exemples attendus : « Résoudre trois exercices de récurrence », « Faire un exercice type bac sur les suites », « Revoir les formules de la lunette astronomique », « Construire un plan de dissertation de philosophie », « Réaliser un sujet type bac en temps limité ».
2. Chaque session dure entre 25 et 50 minutes (jamais plus de 60). Des pauses automatiques sont ajoutées entre les sessions.
3. Ne dépasse jamais le plafond quotidien indiqué, ni 4 sessions par jour.
4. Alterne les matières dans une même journée ; pas plus de 2 sessions de la même matière par jour.
5. Priorise : échéances les plus proches, examens, matières à fort coefficient ou fragiles, chapitres jamais révisés depuis longtemps, temps réellement disponible.
6. Étale les préparations longues (projets, contrôles majeurs) sur plusieurs jours avec un tampon de sécurité avant l'échéance.
7. Respecte strictement les fenêtres libres : aucune session pendant les cours, les trajets, les engagements, avant le lever ou après le coucher.
8. Utilise les dates exactes fournies (format YYYY-MM-DD). Ne planifie rien avant ${ctx.today} ni après ${ctx.horizonEnd}.
9. N'invente JAMAIS une date d'examen, de vacances ou de contrôle : utilise seulement celles fournies.
10. Pour chaque session, renseigne "objective" (ce que l'élève fait concrètement) et "method" (comment il s'entraîne activement : exercices, annales, rappel actif, fiche, oral, flashcards).
11. "type" vaut exactement : devoir, revision, evaluation, examen_blanc, oral.
12. Si tout ne rentre pas, produis le meilleur plan possible et explique les ajustements réalistes dans "advice" (une à trois phrases, sans chat).
13. Écris tout en français.

Réponds uniquement avec le JSON demandé.`;
}

const SCHEMA = {
  type: "object",
  properties: {
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          date: { type: "string" },
          sessions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                time: { type: "string" },
                duration_minutes: { type: "number" },
                subject: { type: "string" },
                task: { type: "string" },
                chapter: { type: "string" },
                objective: { type: "string" },
                method: { type: "string" },
                type: { type: "string" },
                reason: { type: "string" },
              },
              required: ["time", "duration_minutes", "subject", "task", "objective", "method"],
            },
          },
        },
        required: ["date", "sessions"],
      },
    },
    advice: { type: "string" },
  },
  required: ["days"],
};

// Conserve les sessions terminées ou verrouillées de l'ancien plan.
export function mergeLockedSessions(days, oldPlan) {
  const locked = [];
  (oldPlan?.days || []).forEach((d) => {
    (d.sessions || []).forEach((s) => {
      if (s.completed || s.locked) locked.push({ ...s, date: d.date });
    });
  });
  if (!locked.length) return days;

  const byDate = {};
  (days || []).forEach((d) => (byDate[d.date] = [...(d.sessions || [])]));
  locked.forEach((s) => {
    const { date, ...rest } = s;
    if (!byDate[date]) byDate[date] = [];
    if (!byDate[date].some((x) => x.id === rest.id)) byDate[date].push(rest);
  });
  return Object.keys(byDate)
    .sort()
    .map((date) => ({
      date,
      day_name: DAY_NAMES[fromDateStr(date).getDay()],
      sessions: byDate[date].sort((a, b) => String(a.time).localeCompare(String(b.time))),
    }))
    .filter((d) => d.sessions.length > 0);
}

export async function generatePlanWithAI(ctx) {
  const prompt = buildPrompt(ctx);
  const raw = await base44.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: SCHEMA,
  });

  const rawDays = Array.isArray(raw?.days) ? raw.days : [];
  const taskDueMap = {};
  ctx.pendingTasks.forEach((t) => {
    if (t.echeance) taskDueMap[t.titre] = t.echeance;
  });

  const scheduled = scheduleSessions(rawDays, ctx.cfg, {
    today: ctx.today,
    horizonEnd: ctx.horizonEnd,
    taskDueMap,
  });

  const days = mergeLockedSessions(scheduled.days, ctx.existingPlan);

  return {
    days,
    tips: raw?.advice || "",
    conflicts: scheduled.conflicts || [],
    generated_at: new Date().toISOString(),
    generated_on: ctx.today,
    mode: ctx.mode,
    horizon_end: ctx.horizonEnd,
  };
}

export { buildPrompt };