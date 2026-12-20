import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/LanguageContext";
import {
  LEVELS_BY_SYSTEM,
  SUBJECTS_BY_SYSTEM,
  EXAMS_BY_SYSTEM,
  GRADING_BY_SYSTEM,
} from "@/lib/schoolSystems";
import { Sparkles, ChevronRight, ChevronLeft, GraduationCap, RefreshCw, Check, Mail, Lock } from "lucide-react";

const LEVEL_COLORS = {
  "6ème": "from-sky-400 to-blue-500", "5ème": "from-blue-400 to-indigo-500",
  "4ème": "from-indigo-400 to-violet-500", "3ème": "from-violet-400 to-purple-500",
  "2nde": "from-purple-400 to-pink-500", "1ère": "from-pink-400 to-rose-500",
  "Terminale": "from-rose-400 to-red-500",
  "Grade 6": "from-sky-400 to-blue-500", "Grade 7": "from-blue-400 to-indigo-500",
  "Grade 8": "from-indigo-400 to-violet-500", "Grade 9": "from-violet-400 to-purple-500",
  "Grade 10": "from-purple-400 to-pink-500", "Grade 11": "from-pink-400 to-rose-500",
  "Grade 12": "from-rose-400 to-red-500",
};

// Textes FR/EN locaux au composant. Pour le système français, les textes sont
// strictement identiques à la version d'origine.
const TEXTS = {
  french: {
    welcomeTitle: "Bienvenue sur",
    welcomeBodyPre: "Je suis ton tuteur IA personnel. Réponds à ",
    welcomeBodyBold: "5 questions rapides",
    welcomeBodyPost: " — je personnalise tout pour toi : cours, plans de révision, conseils. ✨",
    letsGo: "C'est parti !",
    connectedGoogle: "Connecté avec Google :",
    steps: [
      { emoji: "👋", label: "Identité", subtitle: "Qui es-tu ?" },
      { emoji: "🎯", label: "Apprentissage", subtitle: "Comment tu apprends ?" },
      { emoji: "📊", label: "Académique", subtitle: "Tes résultats & objectifs" },
      { emoji: "⏱️", label: "Productivité", subtitle: "Ton rythme de travail" },
      { emoji: "✨", label: "Personnalisation", subtitle: "On finit de te connaître" },
    ],
    schoolSystemQuestion: "Dans quel système scolaire es-tu ?",
    schoolSystemLocked: "Verrouillé : ton système ne change plus. La langue de l'interface se règle dans les paramètres.",
    frenchCard: "🇫🇷 Système français",
    americanCard: "🇺🇸 American system",
    firstName: "Prénom",
    firstNamePlaceholder: "ex : Emma",
    lastName: "Nom",
    lastNamePlaceholder: "ex : Dupont",
    levelLabel: "Niveau scolaire",
    learningBest: "🧠 Comment tu apprends le mieux ?",
    sessionLength: "⏱️ Sessions courtes ou longues ?",
    productiveTime: "🕐 Tu es plus productif(ve)…",
    currentAvg: "📈 Moyenne actuelle",
    targetAvg: "🎯 Moyenne visée",
    strongSubjects: "💪 Matières fortes (sélection multiple)",
    weakSubjects: "📚 Matières à améliorer (sélection multiple)",
    examsPreparing: "🎓 Examens que tu prépares",
    weeklyHours: "⏰ Heures d'étude par semaine",
    distractions: "📱 Ce qui te distrait le plus",
    reminders: "🔔 Rappels préférés",
    academicGoals: "🌟 Tes objectifs académiques cette année",
    academicGoalsPlaceholder: "ex : Avoir mention TB au bac, intégrer une classe prépa…",
    motivation: "🔥 Ce qui te motive le plus",
    howHeard: "📣 Comment tu as entendu parler de nous ?",
    errorMissing: "Merci de remplir au moins prénom, nom et niveau 😊",
    errorSystem: "Merci de choisir ton système scolaire 😊",
    errorSave: "Une erreur est survenue, réessaie !",
    back: "Retour",
    next: "Suivant",
    finish: "Terminer !",
    saving: "Sauvegarde…",
    resetProfile: "Réinitialiser le profil",
    resetting: "Réinitialisation…",
    doneTitle: "Parfait,",
    doneBody: (level) => `Ton profil ${level} est prêt. Gorgey est maintenant 100% personnalisé pour toi ! ✨`,
    loadingSpace: "Chargement de ton espace…",
    learningOptions: ["Vidéos", "Lecture / articles", "Exercices interactifs", "Applications", "Flashcards", "Approche mixte"],
    sessionOptions: ["Courtes sessions fréquentes", "Longues sessions deep-work", "Les deux selon le jour"],
    productivityOptions: ["Le matin", "L'après-midi", "Le soir / La nuit"],
    weeklyHoursOptions: ["Moins de 5h", "5 à 10h", "10 à 15h", "15 à 20h", "Plus de 20h"],
    distractionOptions: ["Réseaux sociaux", "Téléphone", "Bruit", "Famille / Amis", "Jeux vidéo", "Fatigue"],
    reminderOptions: ["Notifications push", "Email", "SMS", "Aucun rappel"],
    motivationOptions: ["La réussite scolaire", "Mon futur métier", "Ma famille", "Mes passions", "Les défis", "Progresser chaque jour"],
    howHeardOptions: ["Bouche-à-oreille", "Réseaux sociaux", "Mon école", "Google", "Publicité", "Autre"],
  },
  american: {
    welcomeTitle: "Welcome to",
    welcomeBodyPre: "I'm your personal AI tutor. Answer ",
    welcomeBodyBold: "5 quick questions",
    welcomeBodyPost: " — I'll personalize everything for you: lessons, study plans, tips. ✨",
    letsGo: "Let's go!",
    connectedGoogle: "Connected with Google:",
    steps: [
      { emoji: "👋", label: "Identity", subtitle: "Who are you?" },
      { emoji: "🎯", label: "Learning", subtitle: "How do you learn?" },
      { emoji: "📊", label: "Academic", subtitle: "Your grades & goals" },
      { emoji: "⏱️", label: "Productivity", subtitle: "Your work rhythm" },
      { emoji: "✨", label: "Personalization", subtitle: "Getting to know you" },
    ],
    schoolSystemQuestion: "Which school system are you in?",
    schoolSystemLocked: "Locked: your system no longer changes. The interface language is set in settings.",
    frenchCard: "🇫🇷 Système français",
    americanCard: "🇺🇸 American system",
    firstName: "First name",
    firstNamePlaceholder: "e.g. Emma",
    lastName: "Last name",
    lastNamePlaceholder: "e.g. Smith",
    levelLabel: "Grade level",
    learningBest: "🧠 How do you learn best?",
    sessionLength: "⏱️ Short or long sessions?",
    productiveTime: "🕐 When are you most productive?",
    currentAvg: "📈 Current GPA",
    targetAvg: "🎯 Target GPA",
    strongSubjects: "💪 Strong subjects (select multiple)",
    weakSubjects: "📚 Subjects to improve (select multiple)",
    examsPreparing: "🎓 Exams you're preparing for",
    weeklyHours: "⏰ Study hours per week",
    distractions: "📱 What distracts you most",
    reminders: "🔔 Preferred reminders",
    academicGoals: "🌟 Your academic goals this year",
    academicGoalsPlaceholder: "e.g. Get an A in AP Calculus, get into a good college…",
    motivation: "🔥 What motivates you most",
    howHeard: "📣 How did you hear about us?",
    errorMissing: "Please fill in at least your first name, last name and grade 😊",
    errorSystem: "Please choose your school system 😊",
    errorSave: "Something went wrong, try again!",
    back: "Back",
    next: "Next",
    finish: "Finish!",
    saving: "Saving…",
    resetProfile: "Reset profile",
    resetting: "Resetting…",
    doneTitle: "Perfect,",
    doneBody: (level) => `Your ${level} profile is ready. Gorgey is now 100% personalized for you! ✨`,
    loadingSpace: "Loading your space…",
    learningOptions: ["Videos", "Reading / articles", "Interactive exercises", "Apps", "Flashcards", "Mixed approach"],
    sessionOptions: ["Frequent short sessions", "Long deep-work sessions", "Both depending on the day"],
    productivityOptions: ["In the morning", "In the afternoon", "At night"],
    weeklyHoursOptions: ["Less than 5h", "5 to 10h", "10 to 15h", "15 to 20h", "More than 20h"],
    distractionOptions: ["Social media", "Phone", "Noise", "Family / Friends", "Video games", "Tiredness"],
    reminderOptions: ["Push notifications", "Email", "SMS", "No reminders"],
    motivationOptions: ["Academic success", "My future career", "My family", "My passions", "Challenges", "Improving every day"],
    howHeardOptions: ["Word of mouth", "Social media", "My school", "Google", "Advertising", "Other"],
  },
};

function Chip({ label, active, onClick, color = "violet" }) {
  const colors = {
    violet: active ? "bg-violet-500 border-violet-500 text-white" : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40",
    emerald: active ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40",
    amber:   active ? "bg-amber-500 border-amber-500 text-white"   : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40",
    rose:    active ? "bg-rose-500 border-rose-500 text-white"     : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40",
  };
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${colors[color]}`}>
      {active && <Check className="w-3 h-3 flex-shrink-0" />}
      {label}
    </button>
  );
}

function ChipGroup({ options, value, onChange, multi = false, color = "violet" }) {
  function toggle(opt) {
    if (multi) {
      const arr = Array.isArray(value) ? value : [];
      onChange(arr.includes(opt) ? arr.filter(x => x !== opt) : [...arr, opt]);
    } else {
      onChange(value === opt ? "" : opt);
    }
  }
  const isActive = opt => multi ? (Array.isArray(value) && value.includes(opt)) : value === opt;
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => <Chip key={opt} label={opt} active={isActive(opt)} onClick={() => toggle(opt)} color={color} />)}
    </div>
  );
}

export default function OnboardingModal({ onComplete, existingProfile }) {
  const isEditMode = !!existingProfile;
  const { setLang, setScope } = useLanguage();
  const [uiStep, setUiStep] = useState(isEditMode ? 1 : 0);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    if (!isEditMode) {
      base44.auth.me().then(u => { if (u?.email) setUserEmail(u.email); }).catch(() => {});
    }
  }, [isEditMode]);

  const [form, setForm] = useState({
    school_system: existingProfile?.school_system || "french",
    first_name: existingProfile?.first_name || "",
    last_name: existingProfile?.last_name || "",
    level: existingProfile?.level || "",
    learning_style: existingProfile?.learning_style || "",
    current_average: existingProfile?.current_average || "",
    target_average: existingProfile?.target_average || "",
    strong_subjects: existingProfile?.strong_subjects || [],
    weak_subjects: existingProfile?.weak_subjects || [],
    exams_preparing: existingProfile?.exams_preparing || [],
    productivity_time: existingProfile?.productivity_time || "",
    weekly_study_hours: existingProfile?.weekly_study_hours || "",
    distractions: existingProfile?.distractions || "",
    session_preference: existingProfile?.session_preference || "",
    how_heard: existingProfile?.how_heard || "",
    academic_goals: existingProfile?.academic_goals || "",
    motivation: existingProfile?.motivation || "",
    reminder_preference: existingProfile?.reminder_preference || "",
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  // Système effectif pour l'affichage : français par défaut tant qu'aucun choisi.
  const sys = form.school_system || "french";
  const L = TEXTS[sys];
  const LEVELS = LEVELS_BY_SYSTEM[sys];
  const SUBJECTS = SUBJECTS_BY_SYSTEM[sys];
  const EXAMS = EXAMS_BY_SYSTEM[sys];
  const GRADING = GRADING_BY_SYSTEM[sys];

  const totalSteps = L.steps.length;
  const progress = uiStep >= 1 && uiStep <= totalSteps ? ((uiStep) / totalSteps) * 100 : 0;

  function chooseSchoolSystem(newSystem) {
    if (newSystem === form.school_system) return;
    // Système verrouillé une fois le profil créé : seule la langue de l'interface
    // peut changer ensuite, sans jamais toucher au système ni aux programmes.
    if (isEditMode) return;
    // Met à jour la langue + le périmètre de traduction selon le système.
    if (newSystem === "french") { setLang("fr"); setScope("interface"); }
    else { setLang("en"); setScope("all"); }
    // Remet à zéro les champs qui dépendent du système.
    setForm(f => ({
      ...f,
      school_system: newSystem,
      level: "",
      strong_subjects: [],
      weak_subjects: [],
      exams_preparing: [],
    }));
    setError("");
  }

  async function handleReset() {
    if (!existingProfile?.id) return;
    setResetting(true);
    try { await base44.entities.StudentProfile.delete(existingProfile.id); window.location.reload(); }
    catch { setError(L.errorSave); setResetting(false); }
  }

  async function handleSave() {
    if (!form.school_system) {
      setError(L.errorSystem);
      setUiStep(1); return;
    }
    if (!form.first_name.trim() || !form.last_name.trim() || !form.level) {
      setError(L.errorMissing);
      setUiStep(1); return;
    }
    setError(""); setSaving(true);
    try {
      const payload = { ...form, first_name: form.first_name.trim(), last_name: form.last_name.trim(), onboarding_completed: true };
      if (existingProfile?.id) {
        await base44.entities.StudentProfile.update(existingProfile.id, payload);
      } else {
        const user = await base44.auth.me();
        const existing = await base44.entities.StudentProfile.filter({ created_by_id: user.id });
        if (existing?.length > 0) {
          await base44.entities.StudentProfile.update(existing[0].id, payload);
        } else {
          await base44.entities.StudentProfile.create(payload);
        }
      }
      setUiStep(totalSteps + 1);
      setTimeout(() => onComplete(form), 2500);
    } catch { setError(L.errorSave); }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-violet-900/95 via-indigo-900/95 to-slate-900/95 backdrop-blur-sm overflow-y-auto py-6">
      <AnimatePresence mode="wait">

        {/* WELCOME */}
        {uiStep === 0 && (
          <motion.div key="welcome" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center gap-8 px-6 text-center max-w-md mx-4">
            <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-8xl select-none">🤖</motion.div>
            <div>
              <h1 className="text-3xl font-heading font-bold text-white mb-3">
                {L.welcomeTitle} <span className="text-violet-300">Gorgey</span> !
              </h1>
              <p className="text-slate-300 font-body text-base leading-relaxed">
                {L.welcomeBodyPre}<strong className="text-white">{L.welcomeBodyBold}</strong>{L.welcomeBodyPost}
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {L.steps.map(s => (
                  <span key={s.label} className="text-xs bg-white/10 text-white/70 px-3 py-1 rounded-full font-body">{s.emoji} {s.label}</span>
                ))}
              </div>
            </div>
            {/* Google account badge — confirms OAuth login */}
            {userEmail && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white/80 text-xs font-body"
              >
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                {L.connectedGoogle} <span className="font-bold text-white">{userEmail}</span>
              </motion.div>
            )}

            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={() => setUiStep(1)}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-heading font-bold text-lg shadow-2xl shadow-violet-500/30">
              {L.letsGo} <ChevronRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        )}

        {/* FORM STEPS */}
        {uiStep >= 1 && uiStep <= totalSteps && (
          <motion.div key={`step-${uiStep}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.28 }} className="w-full max-w-lg mx-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">

              {/* Progress */}
              <div className="h-1.5 bg-white/10">
                <motion.div className="h-full bg-gradient-to-r from-violet-400 to-indigo-400 rounded-full"
                  animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
              </div>

              {/* Header */}
              <div className="px-7 pt-6 pb-4 border-b border-white/10 flex items-center gap-3">
                <span className="text-3xl">{L.steps[uiStep - 1].emoji}</span>
                <div>
                  <p className="text-violet-300 font-body text-xs font-semibold uppercase tracking-widest">{uiStep} / {totalSteps}</p>
                  <h2 className="text-xl font-heading font-bold text-white">{L.steps[uiStep - 1].subtitle}</h2>
                </div>
              </div>

              {/* Body */}
              <div className="px-7 py-5 space-y-5 max-h-[58vh] overflow-y-auto">

                {/* Step 1 — Identity */}
                {uiStep === 1 && <>
                  {/* School system choice — bilingual question */}
                  <div>
                    <label className="onb-label">{L.schoolSystemQuestion}</label>
                    {isEditMode && (
                      <p className="flex items-center gap-1.5 text-[11px] font-body text-white/60 mt-1 mb-1">
                        <Lock className="w-3 h-3 shrink-0" />
                        {L.schoolSystemLocked}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3 mt-1">
                      <button
                        onClick={() => chooseSchoolSystem("french")}
                        disabled={isEditMode}
                        className={`py-4 rounded-2xl text-sm font-heading font-bold transition-all border-2 ${form.school_system === "french"
                          ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-transparent shadow-lg scale-105"
                          : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40"} ${isEditMode ? "opacity-70 cursor-not-allowed" : ""}`}
                      >
                        🇫🇷 Système français
                      </button>
                      <button
                        onClick={() => chooseSchoolSystem("american")}
                        disabled={isEditMode}
                        className={`py-4 rounded-2xl text-sm font-heading font-bold transition-all border-2 ${form.school_system === "american"
                          ? "bg-gradient-to-br from-rose-500 to-red-600 text-white border-transparent shadow-lg scale-105"
                          : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40"} ${isEditMode ? "opacity-70 cursor-not-allowed" : ""}`}
                      >
                        🇺🇸 American system
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="onb-label">{L.firstName}</label>
                    <input className="onb-input" value={form.first_name} onChange={e => set("first_name", e.target.value)} placeholder={L.firstNamePlaceholder} autoFocus />
                  </div>
                  <div>
                    <label className="onb-label">{L.lastName}</label>
                    <input className="onb-input" value={form.last_name} onChange={e => set("last_name", e.target.value)} placeholder={L.lastNamePlaceholder} />
                  </div>
                  <div>
                    <label className="onb-label flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {L.levelLabel}</label>
                    <div className="grid grid-cols-4 gap-2 mt-1">
                      {LEVELS.map(lvl => (
                        <button key={lvl} onClick={() => set("level", lvl)}
                          className={`py-2.5 rounded-xl text-xs font-heading font-bold transition-all border-2 ${form.level === lvl
                            ? `bg-gradient-to-br ${LEVEL_COLORS[lvl]} text-white border-transparent shadow-lg scale-105`
                            : "bg-white/5 border-white/20 text-white/70 hover:bg-white/15 hover:border-white/40"}`}>
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </>}

                {/* Step 2 — Learning */}
                {uiStep === 2 && <>
                  <div>
                    <label className="onb-label">{L.learningBest}</label>
                    <ChipGroup options={L.learningOptions}
                      value={form.learning_style} onChange={v => set("learning_style", v)} color="violet" />
                  </div>
                  <div>
                    <label className="onb-label">{L.sessionLength}</label>
                    <ChipGroup options={L.sessionOptions}
                      value={form.session_preference} onChange={v => set("session_preference", v)} color="violet" />
                  </div>
                  <div>
                    <label className="onb-label">{L.productiveTime}</label>
                    <ChipGroup options={L.productivityOptions}
                      value={form.productivity_time} onChange={v => set("productivity_time", v)} color="amber" />
                  </div>
                </>}

                {/* Step 3 — Academic */}
                {uiStep === 3 && <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="onb-label">{L.currentAvg}</label>
                      <input className="onb-input" value={form.current_average} onChange={e => set("current_average", e.target.value)} placeholder={GRADING.currentPlaceholder} />
                    </div>
                    <div>
                      <label className="onb-label">{L.targetAvg}</label>
                      <input className="onb-input" value={form.target_average} onChange={e => set("target_average", e.target.value)} placeholder={GRADING.targetPlaceholder} />
                    </div>
                  </div>
                  <div>
                    <label className="onb-label">{L.strongSubjects}</label>
                    <ChipGroup options={SUBJECTS} value={form.strong_subjects} onChange={v => set("strong_subjects", v)} multi color="emerald" />
                  </div>
                  <div>
                    <label className="onb-label">{L.weakSubjects}</label>
                    <ChipGroup options={SUBJECTS} value={form.weak_subjects} onChange={v => set("weak_subjects", v)} multi color="rose" />
                  </div>
                  <div>
                    <label className="onb-label">{L.examsPreparing}</label>
                    <ChipGroup options={EXAMS} value={form.exams_preparing} onChange={v => set("exams_preparing", v)} multi color="amber" />
                  </div>
                </>}

                {/* Step 4 — Productivity */}
                {uiStep === 4 && <>
                  <div>
                    <label className="onb-label">{L.weeklyHours}</label>
                    <ChipGroup options={L.weeklyHoursOptions}
                      value={form.weekly_study_hours} onChange={v => set("weekly_study_hours", v)} color="violet" />
                  </div>
                  <div>
                    <label className="onb-label">{L.distractions}</label>
                    <ChipGroup options={L.distractionOptions}
                      value={form.distractions} onChange={v => set("distractions", v)} color="rose" />
                  </div>
                  <div>
                    <label className="onb-label">{L.reminders}</label>
                    <ChipGroup options={L.reminderOptions}
                      value={form.reminder_preference} onChange={v => set("reminder_preference", v)} color="amber" />
                  </div>
                </>}

                {/* Step 5 — Personalization */}
                {uiStep === 5 && <>
                  <div>
                    <label className="onb-label">{L.academicGoals}</label>
                    <textarea className="onb-input resize-none" rows={3} value={form.academic_goals}
                      onChange={e => set("academic_goals", e.target.value)}
                      placeholder={L.academicGoalsPlaceholder} />
                  </div>
                  <div>
                    <label className="onb-label">{L.motivation}</label>
                    <ChipGroup options={L.motivationOptions}
                      value={form.motivation} onChange={v => set("motivation", v)} color="violet" />
                  </div>
                  <div>
                    <label className="onb-label">{L.howHeard}</label>
                    <ChipGroup options={L.howHeardOptions}
                      value={form.how_heard} onChange={v => set("how_heard", v)} color="amber" />
                  </div>
                </>}

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-300 text-sm text-center font-body">{error}</motion.p>
                )}
              </div>

              {/* Navigation */}
              <div className="px-7 pb-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <button onClick={() => setUiStep(s => Math.max(isEditMode ? 1 : 0, s - 1))}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-white/20 text-white/70 hover:bg-white/10 text-sm font-body transition">
                  <ChevronLeft className="w-4 h-4" /> {L.back}
                </button>

                {uiStep < totalSteps ? (
                  <button onClick={() => setUiStep(s => s + 1)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-heading font-bold text-sm shadow-lg transition hover:opacity-90">
                    {L.next} <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-heading font-bold text-sm shadow-lg disabled:opacity-60 transition">
                    {saving ? <><span className="animate-spin inline-block">⏳</span> {L.saving}</> : <><Sparkles className="w-4 h-4" /> {L.finish}</>}
                  </button>
                )}
              </div>

              {isEditMode && (
                <div className="px-7 pb-5">
                  <button onClick={handleReset} disabled={resetting}
                    className="w-full py-2 rounded-xl border-2 border-rose-400/30 text-rose-300 font-body text-xs hover:bg-rose-500/10 transition flex items-center justify-center gap-2 disabled:opacity-40">
                    <RefreshCw className="w-3 h-3" />{resetting ? L.resetting : L.resetProfile}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* DONE */}
        {uiStep === totalSteps + 1 && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 text-center px-6">
            <motion.div animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.7 }} className="text-7xl">🎉</motion.div>
            <div>
              <h2 className="text-2xl font-heading font-bold text-white mb-2">
                {L.doneTitle} <span className="text-violet-300">{form.first_name}</span> !
              </h2>
              <p className="text-slate-300 font-body text-sm">
                {L.doneBody(form.level)}
              </p>
            </div>
            <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-xs text-violet-400 font-body">
              {L.loadingSpace}
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

      <style>{`
        .onb-label { display:block; font-size:11px; font-weight:700; color:#C4B5FD; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:8px; font-family:var(--font-body); }
        .onb-input { width:100%; padding:11px 15px; border-radius:14px; background:rgba(255,255,255,0.08); border:2px solid rgba(255,255,255,0.18); color:white; font-size:14px; outline:none; transition:border 0.2s; font-family:var(--font-body); }
        .onb-input::placeholder { color:rgba(255,255,255,0.3); }
        .onb-input:focus { border-color:#A78BFA; }
      `}</style>
    </div>
  );
}