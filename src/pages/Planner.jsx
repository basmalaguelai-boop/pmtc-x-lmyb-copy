import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import PlannerDashboard from "@/components/planner/PlannerDashboard";
import PlannerActionBar from "@/components/planner/PlannerActionBar";
import PlannerCalendar from "@/components/planner/PlannerCalendar";
import PlannerToolbar from "@/components/planner/PlannerToolbar";
import SessionDetailModal from "@/components/planner/SessionDetailModal";
import SchoolCalendarPanel from "@/components/planner/SchoolCalendarPanel";
import ChapterPanel from "@/components/planner/ChapterPanel";
import GoogleCalendarSync from "@/components/planner/GoogleCalendarSync";
import SubjectColorPicker from "@/components/planner/SubjectColorPicker";
import TaskList from "@/components/planner/TaskList";
import PlannerTabs from "@/components/planner/PlannerTabs";
import PlannerWeekProgress from "@/components/planner/PlannerWeekProgress";
import TodayFocus from "@/pages/TodayFocus";
import { buildPlanningContext, generatePlanWithAI } from "@/lib/plannerAI";
import { lightenDay, redistributeMissed, validatePlacement } from "@/lib/plannerSlots";
import { ensureSessionIds, parseHM, sessionDuration, todayStr } from "@/lib/plannerCalendar";
import { feedbackToChapterUpdate } from "@/lib/plannerChapters";
import { getColorStyles } from "@/lib/subjectColors";

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Planner() {
  const { profile, loading: loadingProfile, updateProfileCache } = useStudentProfile();

  const [tasks, setTasks] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [libraryDocs, setLibraryDocs] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [constraints, setConstraints] = useState(null);
  const [blockedSlots, setBlockedSlots] = useState([]);
  const [subjectColors, setSubjectColors] = useState({});
  const [timetable, setTimetable] = useState(null);
  const [weekReference, setWeekReference] = useState(null);
  const [schoolCalendar, setSchoolCalendar] = useState(null);
  const [advanceLearning, setAdvanceLearning] = useState(false);
  const [aiPlan, setAiPlan] = useState(null);
  const [conflicts, setConflicts] = useState([]);
  const [configReady, setConfigReady] = useState(false);

  const [generating, setGenerating] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showSchool, setShowSchool] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [tab, setTab] = useState("planning");

  const configRef = useRef({});
  const autoDayRef = useRef(false);
  const autoTaskRef = useRef(false);

  // ── Chargement de la configuration persistée ──
  useEffect(() => {
    if (!profile) return;
    const pc = profile.planner_config || {};
    const c = pc.constraints ?? readLS("planner_constraints", null);
    const bs = pc.blocked_slots ?? readLS("planner_blocked_slots", []);
    const sc = pc.subject_colors ?? readLS("planner_subject_colors", {});
    const tt = pc.timetable ?? readLS("planner_timetable", null);
    const cal = pc.school_calendar || null;
    const plan = ensureSessionIds(pc.ai_plan || null);

    configRef.current = {
      constraints: c,
      blocked_slots: bs,
      subject_colors: sc,
      timetable: tt,
      ai_plan: plan,
      week_reference: pc.week_reference || null,
      school_calendar: cal,
      advance_learning: !!pc.advance_learning,
      last_generated: pc.last_generated || null,
      last_mode: pc.last_mode || null,
      conflicts: pc.conflicts || [],
    };

    setConstraints(c);
    setBlockedSlots(bs);
    setSubjectColors(sc);
    setTimetable(tt);
    setWeekReference(pc.week_reference || null);
    setSchoolCalendar(cal);
    setAdvanceLearning(!!pc.advance_learning);
    setAiPlan(plan);
    setConflicts(pc.conflicts || []);
    setConfigReady(true);
  }, [profile?.id]);

  useEffect(() => {
    loadTasks();
    loadChapters();
    loadLibrary();
  }, []);

  async function loadTasks() {
    setLoadingTasks(true);
    try {
      const data = await base44.entities.StudyTask.list("-due_date", 100);
      setTasks(Array.isArray(data) ? data : data?.items || []);
    } finally {
      setLoadingTasks(false);
    }
  }

  async function loadChapters() {
    try {
      const data = await base44.entities.Chapter.list("-created_date", 200);
      setChapters(Array.isArray(data) ? data : data?.items || []);
    } catch {
      setChapters([]);
    }
  }

  async function loadLibrary() {
    try {
      const docs = await base44.entities.Document.filter({ status: "approved" }, "-created_date", 50);
      setLibraryDocs(docs || []);
    } catch { /* pas de bibliothèque */ }
  }

  // ── Persistance (profil) ──
  // Écritures sérialisées : la dernière action de l'élève gagne toujours.
  const persistQueue = useRef(Promise.resolve());
  const persist = useCallback(
    (patch = {}) => {
      configRef.current = { ...configRef.current, ...patch };
      if (!profile?.id) return Promise.resolve();
      persistQueue.current = persistQueue.current.then(async () => {
        try {
          await base44.entities.StudentProfile.update(profile.id, { planner_config: configRef.current });
          updateProfileCache({ planner_config: configRef.current });
        } catch (e) {
          console.error("Planner persist failed", e);
        }
      });
      return persistQueue.current;
    },
    [profile?.id, updateProfileCache]
  );

  function saveConstraints(c) { setConstraints(c); persist({ constraints: c }); }
  function saveBlockedSlots(v) { setBlockedSlots(v); persist({ blocked_slots: v }); }
  function saveSubjectColors(v) { setSubjectColors(v); persist({ subject_colors: v }); }
  function saveTimetable(v) { setTimetable(v); persist({ timetable: v }); }
  function saveSchoolCalendar(v) {
    setSchoolCalendar(v);
    persist({ school_calendar: v });
    // Le calendrier scolaire change les disponibilités : on recalcule le planning.
    if (aiPlan?.days?.length) runAI("reorganize", null, { schoolCalendar: v });
  }
  function saveAdvanceLearning(v) { setAdvanceLearning(v); persist({ advance_learning: v }); }

  function setWeekType(type) {
    const ref = { date: todayStr(), type };
    setWeekReference(ref);
    persist({ week_reference: ref });
  }

  // ── Contexte de créneaux (partagé par tous les recalculs) ──
  function slotsConfig() {
    return {
      constraints: constraints || {},
      timetable,
      weekReference,
      blockedSlots,
      commitments: schoolCalendar?.commitments || [],
      holidays: schoolCalendar?.holidays || [],
      publicHolidays: schoolCalendar?.public_holidays || [],
      preferredHours: schoolCalendar?.preferred_hours || null,
    };
  }

  function taskDueMap() {
    const map = {};
    tasks.forEach((t) => { if (t.due_date) map[t.title] = t.due_date; });
    return map;
  }

  function findLibraryResource(subject, title) {
    if (!libraryDocs.length) return null;
    const s = String(subject || "").toLowerCase();
    const t = String(title || "").toLowerCase();
    const matches = libraryDocs.filter((d) => String(d.subject || "").toLowerCase() === s);
    if (!matches.length) return null;
    const exact = matches.find((d) => d.chapter && t.includes(String(d.chapter).toLowerCase()));
    const pick = exact || matches[0];
    return { title: pick.title, chapter: pick.chapter, level: pick.level, file_url: pick.file_url, id: pick.id };
  }

  function attachResources(days) {
    return (days || []).map((d) => ({
      ...d,
      sessions: (d.sessions || []).map((s) => {
        const chapter = chapters.find(
          (c) => c.name && s.chapter && String(c.name).toLowerCase() === String(s.chapter).toLowerCase()
        );
        return {
          ...s,
          library_resource: findLibraryResource(s.subject, s.task),
          chapter_id: chapter?.id || null,
        };
      }),
    }));
  }

  async function savePlan(days, extra = {}) {
    const plan = { ...(aiPlan || {}), ...extra, days };
    setAiPlan(plan);
    await persist({ ai_plan: plan, conflicts: plan.conflicts || [] });
    return plan;
  }

  // ── Génération / réorganisation par l'IA ──
  async function runAI(kind, tasksOverride, configOverride) {
    if (generating) return;
    const sourceTasks = tasksOverride || tasks;
    setGenerating(kind);
    try {
      const ctx = buildPlanningContext({
        profile,
        tasks: sourceTasks,
        chapters,
        config: {
          constraints,
          timetable,
          weekReference,
          blockedSlots,
          schoolCalendar,
          advanceLearning,
          ...(configOverride || {}),
        },
        existingPlan: aiPlan,
      });
      const result = await generatePlanWithAI({ ...ctx, existingPlan: aiPlan });
      const days = attachResources(result.days);
      const plan = {
        days,
        tips: result.tips,
        conflicts: result.conflicts,
        generated_at: result.generated_at,
        generated_on: result.generated_on,
        mode: result.mode,
        horizon_end: result.horizon_end,
      };
      setAiPlan(plan);
      setConflicts(result.conflicts);
      await persist({ ai_plan: plan, last_generated: result.generated_on, last_mode: result.mode, conflicts: result.conflicts });

      const total = days.reduce((acc, d) => acc + (d.sessions || []).length, 0);
      if (!total) {
        toast.error("Aucune session n'a pu être placée. Vérifie tes disponibilités.");
      } else if (result.conflicts.length) {
        toast.warning(`${total} session(s) placées · ${result.conflicts.length} objectif(s) ne rentrent pas dans le temps disponible.`, { duration: 7000 });
      } else {
        toast.success(`${total} session(s) placées sur ${days.length} jour(s), dans tes vrais créneaux libres.`, { duration: 6000 });
      }
    } catch (e) {
      console.error("Planner generation failed", e);
      toast.error("La génération a échoué. Réessaie dans un instant.");
    } finally {
      setGenerating(null);
    }
  }

  // "J'ai du retard" — replace les sessions manquées
  function handleLate() {
    if (!aiPlan?.days?.length) return;
    setGenerating("late");
    try {
      const res = redistributeMissed(aiPlan, slotsConfig(), { today: todayStr(), taskDueMap: taskDueMap() });
      if (!res.moved) {
        toast.info("Aucune session en retard. Tu es à jour !");
        return;
      }
      const plan = { ...aiPlan, days: res.days, conflicts: res.conflicts, generated_on: todayStr() };
      setAiPlan(plan);
      setConflicts(res.conflicts);
      persist({ ai_plan: plan, last_generated: todayStr(), conflicts: res.conflicts });
      if (res.conflicts.length) {
        toast.warning(`${res.moved} session(s) replacée(s), ${res.conflicts.length} impossible(s) à caser avant l'échéance.`, { duration: 7000 });
      } else {
        toast.success(`${res.moved} session(s) manquée(s) replacée(s) sur les prochains jours libres.`);
      }
    } finally {
      setGenerating(null);
    }
  }

  // "Je suis fatigué(e)" — allège la journée
  function handleTired() {
    if (!aiPlan?.days?.length) return;
    setGenerating("tired");
    try {
      const res = lightenDay(aiPlan, todayStr(), slotsConfig(), { today: todayStr(), taskDueMap: taskDueMap() });
      if (!res.moved && !res.kept) {
        toast.info("Rien à alléger aujourd'hui. Repose-toi, ton planning est déjà léger.");
        return;
      }
      const plan = { ...aiPlan, days: res.days, conflicts: res.conflicts };
      setAiPlan(plan);
      setConflicts(res.conflicts);
      persist({ ai_plan: plan, conflicts: res.conflicts });
      toast.success(
        res.moved
          ? `Journée allégée : une session courte conservée, ${res.moved} décalée(s) sur les prochains jours.`
          : "Session du jour raccourcie à 25 min pour souffler."
      );
    } finally {
      setGenerating(null);
    }
  }

  function handleAction(id) {
    if (id === "generate" || id === "reorganize") runAI(id);
    else if (id === "late") handleLate();
    else if (id === "tired") handleTired();
  }

  // ── Recalcul automatique à l'ouverture d'un nouveau jour ──
  useEffect(() => {
    if (!configReady || autoDayRef.current) return;
    autoDayRef.current = true;
    if (!aiPlan?.days?.length) return;
    if (aiPlan.generated_on === todayStr()) return;
    const res = redistributeMissed(aiPlan, slotsConfig(), { today: todayStr(), taskDueMap: taskDueMap() });
    if (res.moved > 0) {
      const plan = { ...aiPlan, days: res.days, conflicts: res.conflicts, generated_on: todayStr() };
      setAiPlan(plan);
      setConflicts(res.conflicts);
      persist({ ai_plan: plan, last_generated: todayStr(), conflicts: res.conflicts });
      toast.info(`${res.moved} session(s) manquée(s) replacée(s) automatiquement sur les prochains jours.`);
    }
  }, [configReady]);

  // ── Recalcul après ajout de devoir ──
  useEffect(() => {
    if (!autoTaskRef.current) return;
    autoTaskRef.current = false;
    if (aiPlan) runAI("reorganize", tasks);
  }, [tasks]);

  async function handleTaskAdded() {
    autoTaskRef.current = true;
    await loadTasks();
  }

  // ── Actions calendrier ──
  async function toggleSession(date, id) {
    if (!aiPlan) return;
    const days = aiPlan.days.map((d) =>
      d.date !== date
        ? d
        : { ...d, sessions: (d.sessions || []).map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)) }
    );
    const plan = { ...aiPlan, days };
    setAiPlan(plan);
    persist({ ai_plan: plan });
    const session = days.find((d) => d.date === date)?.sessions?.find((s) => s.id === id);
    if (session?.completed) setSelected({ session, date });
  }

  async function sendFeedback(date, id, feedbackId) {
    if (!aiPlan) return;
    const days = aiPlan.days.map((d) =>
      d.date !== date
        ? d
        : { ...d, sessions: (d.sessions || []).map((s) => (s.id === id ? { ...s, feedback: feedbackId, completed: true } : s)) }
    );
    const plan = { ...aiPlan, days };
    setAiPlan(plan);
    persist({ ai_plan: plan });

    const session = days.find((d) => d.date === date)?.sessions?.find((s) => s.id === id);
    setSelected(session ? { session, date } : null);

    const chapter = chapters.find(
      (c) => c.id === session?.chapter_id || (c.name && session?.chapter && String(c.name).toLowerCase() === String(session.chapter).toLowerCase())
    );
    if (chapter) {
      const patch = feedbackToChapterUpdate(chapter, feedbackId, date);
      try {
        await base44.entities.Chapter.update(chapter.id, patch);
        setChapters((prev) => prev.map((c) => (c.id === chapter.id ? { ...c, ...patch } : c)));
      } catch (e) {
        console.error("Chapter update failed", e);
      }
    }
    toast.success("Retour enregistré : les prochaines sessions s'adaptent.");
  }

  async function moveSession(fromDate, id, toDate, newTime) {
    if (!aiPlan || !fromDate || !toDate) return;
    const fromDay = aiPlan.days.find((d) => d.date === fromDate);
    const session = fromDay?.sessions?.find((s) => s.id === id);
    if (!session) return;

    const time = newTime || session.time;
    const dur = sessionDuration(session);
    const start = parseHM(time);
    if (start == null) return;

    const others = (aiPlan.days.find((d) => d.date === toDate)?.sessions || [])
      .filter((s) => s.id !== id)
      .map((s) => ({ start: parseHM(s.time) ?? 0, dur: sessionDuration(s) }));

    const reasons = validatePlacement(toDate, start, dur, others, slotsConfig());
    if (reasons.length) {
      toast.warning(reasons[0]);
      return;
    }

    // Déplacement dans la même journée : on ne fait que changer l'heure.
    if (fromDate === toDate) {
      const sameDay = aiPlan.days.map((d) =>
        d.date !== toDate
          ? d
          : {
              ...d,
              sessions: (d.sessions || [])
                .map((s) => (s.id === id ? { ...s, time } : s))
                .sort((a, b) => String(a.time).localeCompare(String(b.time))),
            }
      );
      const plan = { ...aiPlan, days: sameDay };
      setAiPlan(plan);
      persist({ ai_plan: plan });
      if (selected?.session?.id === id) setSelected({ session: { ...session, time }, date: toDate });
      return;
    }

    const days = aiPlan.days.map((d) => {
      if (d.date === fromDate) return { ...d, sessions: (d.sessions || []).filter((s) => s.id !== id) };
      if (d.date === toDate) return { ...d, sessions: [...(d.sessions || []), { ...session, time }] };
      return d;
    });
    const hasTarget = aiPlan.days.some((d) => d.date === toDate);
    if (!hasTarget) {
      const dow = new Date(`${toDate}T00:00:00`).getDay();
      days.push({
        date: toDate,
        day_name: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][dow],
        sessions: [{ ...session, time }],
      });
    }
    const cleaned = days
      .map((d) => ({ ...d, sessions: [...(d.sessions || [])].sort((a, b) => String(a.time).localeCompare(String(b.time))) }))
      .filter((d) => (d.sessions || []).length > 0);
    const plan = { ...aiPlan, days: cleaned };
    setAiPlan(plan);
    persist({ ai_plan: plan });
    if (selected?.session?.id === id) setSelected({ session: { ...session, time }, date: toDate });
  }

  async function resizeSession(date, id, minutes) {
    if (!aiPlan) return;
    const day = aiPlan.days.find((d) => d.date === date);
    const session = day?.sessions?.find((s) => s.id === id);
    if (!session) return;
    const others = (day.sessions || [])
      .filter((s) => s.id !== id)
      .map((s) => ({ start: parseHM(s.time) ?? 0, dur: sessionDuration(s) }));
    const reasons = validatePlacement(date, parseHM(session.time) ?? 0, minutes, others, slotsConfig());
    if (reasons.length) {
      toast.warning(reasons[0]);
      return;
    }
    const days = aiPlan.days.map((d) =>
      d.date !== date
        ? d
        : { ...d, sessions: (d.sessions || []).map((s) => (s.id === id ? { ...s, duration_minutes: minutes, duration: `${minutes} min` } : s)) }
    );
    const plan = { ...aiPlan, days };
    setAiPlan(plan);
    persist({ ai_plan: plan });
    if (selected?.session?.id === id) setSelected({ session: { ...session, duration_minutes: minutes, duration: `${minutes} min` }, date });
  }

  // ── Chapitres ──
  async function addChapter(data) {
    try {
      const rec = await base44.entities.Chapter.create(data);
      setChapters((prev) => [rec, ...prev]);
      toast.success("Chapitre ajouté à ta base de révision.");
    } catch {
      toast.error("Impossible d'ajouter ce chapitre.");
    }
  }

  async function updateChapter(chapter, patch) {
    setChapters((prev) => prev.map((c) => (c.id === chapter.id ? { ...c, ...patch } : c)));
    await base44.entities.Chapter.update(chapter.id, patch);
  }

  async function deleteChapter(chapter) {
    setChapters((prev) => prev.filter((c) => c.id !== chapter.id));
    await base44.entities.Chapter.delete(chapter.id);
  }

  async function toggleTask(task) {
    await base44.entities.StudyTask.update(task.id, { completed: !task.completed });
    loadTasks();
  }

  async function deleteTask(task) {
    await base44.entities.StudyTask.delete(task.id);
    toast.success("Devoir supprimé.");
    loadTasks();
  }

  if (loadingProfile || !configReady) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-7 h-7 animate-spin text-pink-500" />
      </div>
    );
  }

  const selectedChapter = selected
    ? chapters.find((c) => c.id === selected.session?.chapter_id) || null
    : null;
  const selectedColors = selected ? getColorStyles(selected.session?.subject, subjectColors) : null;

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4">
      {/* En-tête */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-300 to-amber-300 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-pink-900" />
            </span>
            Planning intelligent
          </h1>
          <p className="text-xs text-muted-foreground font-body mt-1">
            Ton coach organise ton année dans ton calendrier. Aucune conversation nécessaire.
          </p>
        </div>
        <PlannerToolbar
          level={profile?.level}
          onTaskAdded={handleTaskAdded}
          timetable={timetable}
          saveTimetable={saveTimetable}
          constraints={constraints}
          saveConstraints={saveConstraints}
          blockedSlots={blockedSlots}
          saveBlockedSlots={saveBlockedSlots}
          onOpenSchool={() => setShowSchool(true)}
          onOpenChapters={() => setShowChapters(true)}
        />
      </div>

      <PlannerTabs value={tab} onChange={setTab} />

      {tab === "today" && <TodayFocus embedded />}

      {tab === "week" && <PlannerWeekProgress plan={aiPlan} />}

      {tab === "planning" && (
        <>
      <PlannerDashboard
        profile={profile}
        plan={aiPlan}
        constraints={constraints}
        schoolCalendar={schoolCalendar}
        tasks={tasks}
        chapters={chapters}
        conflicts={conflicts}
        onOpenSchool={() => setShowSchool(true)}
        onOpenChapters={() => setShowChapters(true)}
      />

      <PlannerActionBar onAction={handleAction} busy={generating} hasPlan={!!aiPlan?.days?.length} />

      {aiPlan?.tips && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900 font-body leading-snug">{aiPlan.tips}</p>
        </div>
      )}

      <PlannerCalendar
        plan={aiPlan}
        tasks={tasks}
        subjectColors={subjectColors}
        timetable={timetable}
        weekReference={weekReference}
        constraints={constraints || {}}
        schoolCalendar={schoolCalendar}
        blockedSlots={blockedSlots}
        generating={generating !== null}
        onMoveSession={moveSession}
        onResizeSession={resizeSession}
        onToggleSession={toggleSession}
        onOpenSession={(session, date) => setSelected({ session, date })}
        onSetWeekType={setWeekType}
      />

      {aiPlan?.days?.length > 0 && <GoogleCalendarSync plan={aiPlan} />}

      <SubjectColorPicker subjectColors={subjectColors} onChange={saveSubjectColors} />

      {/* Devoirs */}
      <div className="rounded-3xl bg-card border border-border/60 overflow-hidden">
        <button onClick={() => setShowTasks((v) => !v)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-pink-50/50 transition">
          <span className="font-heading font-bold text-sm flex items-center gap-2">
            Mes devoirs
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-pink-100 text-pink-700">
              {tasks.filter((t) => !t.completed).length} à faire
            </span>
          </span>
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition ${showTasks ? "rotate-180" : ""}`} />
        </button>
        {showTasks && (
          <div className="px-4 pb-4">
            <TaskList
              tasks={tasks}
              loading={loadingTasks}
              onToggleComplete={toggleTask}
              onDeleteTask={deleteTask}
              onAddFirst={() => setShowTasks(false)}
              subjectColors={subjectColors}
            />
          </div>
        )}
      </div>
        </>
      )}

      {/* Modales */}
      <SessionDetailModal
        open={!!selected}
        onClose={() => setSelected(null)}
        session={selected?.session}
        date={selected?.date}
        colors={selectedColors}
        chapter={selectedChapter}
        onToggle={toggleSession}
        onFeedback={sendFeedback}
        onMove={moveSession}
        onResize={resizeSession}
      />

      <SchoolCalendarPanel
        open={showSchool}
        onOpenChange={setShowSchool}
        schoolCalendar={schoolCalendar}
        profile={profile}
        onSave={saveSchoolCalendar}
      />

      <ChapterPanel
        open={showChapters}
        onOpenChange={setShowChapters}
        chapters={chapters}
        profile={profile}
        advanceLearning={advanceLearning}
        onAdvanceLearningChange={saveAdvanceLearning}
        onCreate={addChapter}
        onUpdate={updateChapter}
        onDelete={deleteChapter}
      />
    </div>
  );
}