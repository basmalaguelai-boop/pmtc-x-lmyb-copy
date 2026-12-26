// OnboardingExpress — parcours de profil guidé par la mascotte.
// Ordre : système scolaire (1re fois) → accueil → niveau → spécialités
// (Première / Terminale uniquement) → matières → méthode → objectifs
// → révisions → thème. Réutilisé pour « Modifier mon profil » dans Réglages.

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useCelebration } from "@/lib/CelebrationContext";
import { useLanguage } from "@/lib/LanguageContext";
import BrainMascot from "@/components/brain/BrainMascot";
import StepLevel from "./StepLevel";
import StepSpecialties from "./StepSpecialties";
import StepSubjects from "./StepSubjects";
import StepLearningMethod from "./StepLearningMethod";
import StepGoals from "./StepGoals";
import StepRevisionAttitude from "./StepRevisionAttitude";
import StepTheme from "./StepTheme";
import { getProfileChoices, getGoalOptions, normalizeSpecialties } from "@/lib/profileChoices";
import { toAmericanLevel, toFrenchLevel } from "@/lib/schoolSystems";
import { ChevronRight, ChevronLeft, Sparkles, Check, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import LegalModal from "@/components/layout/LegalModal";

// Une étape = une clé ; l'étape « spécialités » n'existe que si le niveau en propose.
const STEP_META = {
  level:       { emoji: "🎓", fr: "Niveau",     en: "Level" },
  specialties: { emoji: "🧩", fr: "Spécialités", en: "AP courses" },
  subjects:    { emoji: "📚", fr: "Matières",   en: "Subjects" },
  method:      { emoji: "🧠", fr: "Méthode",    en: "Method" },
  goals:       { emoji: "🎯", fr: "Objectifs",  en: "Goals" },
  revision:    { emoji: "📖", fr: "Révisions",  en: "Study" },
  theme:       { emoji: "🎨", fr: "Thème",      en: "Theme" },
};

const TEXTS = {
  french: {
    schoolSystemQuestion: "Dans quel système scolaire es-tu ?",
    welcomeTitle: (name) => `Bienvenue${name ? `, ${name}` : ""} ! 👋`,
    welcomeBodyPre: "Je suis ton tuteur IA. En ",
    welcomeBodyBold: "quelques étapes rapides",
    welcomeBodyPost: ", je personnalise ton espace. Moins d'une minute ! ✨",
    letsGo: "C'est parti !",
    back: "Retour",
    next: "Suivant",
    finish: "Terminer !",
    saving: "Sauvegarde…",
    doneTitle: "Ton espace est prêt ! 🎉",
    doneBody: "Redirection vers ton tableau de bord…",
    loading: "Chargement…",
    error: "Une erreur est survenue, réessaie !",
    consent: "J'accepte les",
    terms: "Conditions Générales d'Utilisation (CGU)",
    and: "et la",
    privacy: "Politique de Confidentialité",
    learningLabels: { visuel: "Visuel", schemas: "Schémas", exercices: "Exercices pratiques", explications: "Explications simples" },
    revisionLabels: { oui: "À l'aise avec mes méthodes", moyen: "Méthodes perfectibles", aide: "Besoin d'aide pour s'organiser" },
  },
  american: {
    schoolSystemQuestion: "Which school system are you in?",
    welcomeTitle: (name) => `Welcome${name ? `, ${name}` : ""}! 👋`,
    welcomeBodyPre: "I'm your AI tutor. In ",
    welcomeBodyBold: "a few quick steps",
    welcomeBodyPost: ", I'll personalize your space. Less than a minute! ✨",
    letsGo: "Let's go!",
    back: "Back",
    next: "Next",
    finish: "Finish!",
    saving: "Saving…",
    doneTitle: "Your space is ready! 🎉",
    doneBody: "Redirecting to your dashboard…",
    loading: "Loading…",
    error: "Something went wrong, try again!",
    consent: "I accept the",
    terms: "Terms of Use",
    and: "and the",
    privacy: "Privacy Policy",
    learningLabels: { visuel: "Visual", schemas: "Diagrams", exercices: "Hands-on practice", explications: "Simple explanations" },
    revisionLabels: { oui: "Comfortable with my methods", moyen: "Methods could improve", aide: "Need help getting organized" },
  },
};

export default function OnboardingExpress({ onComplete, existingProfile }) {
  const { celebrate } = useCelebration();
  const { setLang, setScope } = useLanguage();
  const isEdit = !!existingProfile;
  const initialSystem = existingProfile?.school_system || "french";

  const [schoolSystem, setSchoolSystem] = useState(existingProfile?.school_system || "");
  // Première inscription uniquement : un système déjà enregistré n'est pas redemandé.
  // En modification du profil, la question reste posée et modifiable.
  const [lockedSystem, setLockedSystem] = useState(isEdit ? null : (existingProfile?.school_system || null));
  // Le système scolaire fait partie du questionnaire, y compris pour « Modifier mon profil ».
  const [phase, setPhase] = useState("schoolSystem");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState("");
  const [level, setLevel] = useState(existingProfile?.level || "");
  const [specialties, setSpecialties] = useState(() => normalizeSpecialties(existingProfile?.specialties || []));
  const [subjects, setSubjects] = useState(() => {
    const init = {};
    (existingProfile?.strong_subjects || []).forEach((s) => { init[s] = "strong"; });
    (existingProfile?.weak_subjects || []).forEach((s) => { init[s] = "weak"; });
    return init;
  });
  const [learningMethods, setLearningMethods] = useState(() => {
    const labels = TEXTS[initialSystem].learningLabels;
    return (existingProfile?.learning_style || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label) => Object.keys(labels).find((k) => labels[k] === label))
      .filter(Boolean);
  });
  const [goals, setGoals] = useState(() => {
    const allowed = getGoalOptions(initialSystem, existingProfile?.level);
    return (existingProfile?.academic_goals || "")
      .split(",")
      .map((s) => s.trim())
      .filter((g) => allowed.includes(g));
  });
  const [revisionAttitude, setRevisionAttitude] = useState(
    () => Object.keys(TEXTS[initialSystem].revisionLabels).find(
      (k) => TEXTS[initialSystem].revisionLabels[k] === existingProfile?.session_preference
    ) || ""
  );
  const [theme, setTheme] = useState(() => localStorage.getItem("visual_theme") || "default");
  const [legalConsent, setLegalConsent] = useState(false);
  const [legalModal, setLegalModal] = useState(null);

  useEffect(() => {
    if (isEdit) return;
    (async () => {
      try {
        const u = await base44.auth.me();
        if (u?.full_name) setFirstName(u.full_name.trim().split(" ")[0]);
        if (!u?.email) return;
        const rows = await base44.entities.StudentProfile.filter({ created_by_id: u.id });
        const savedSystem = rows?.[0]?.school_system;
        if (savedSystem) {
          // Profil existant : le système est verrouillé, on reprend directement
          // le parcours à l'étape suivante sans reposer la question.
          setLockedSystem(savedSystem);
          setSchoolSystem(savedSystem);
          setPhase("welcome");
        }
      } catch {}
    })();
  }, []);

  const sys = schoolSystem || "french";
  const L = TEXTS[sys];
  const baseChoices = getProfileChoices(sys, level);
  const choices = getProfileChoices(sys, level, specialties);
  const goalOptions = getGoalOptions(sys, level);

  // L'étape spécialités n'apparaît que pour les niveaux qui en ont.
  const stepKeys = [
    "level",
    ...(baseChoices.specialties.length ? ["specialties"] : []),
    "subjects",
    "method",
    "goals",
    "revision",
    "theme",
  ];
  const stepIndex = stepKeys.indexOf(phase);
  const progress = phase === "done" ? 100 : stepIndex >= 0 ? ((stepIndex + 1) / stepKeys.length) * 100 : 0;

  function pruneSubjects(allowed) {
    setSubjects((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => allowed.includes(k))));
  }

  // Le niveau change les spécialités possibles et donc les matières proposées.
  function chooseLevel(nextLevel) {
    setLevel(nextLevel);
    const nextBase = getProfileChoices(sys, nextLevel);
    const keptSpecialties = normalizeSpecialties(specialties)
      .filter((s) => nextBase.specialties.includes(s))
      .slice(0, nextBase.maxSpecialties || undefined);
    setSpecialties(keptSpecialties);
    pruneSubjects(getProfileChoices(sys, nextLevel, keptSpecialties).subjects);
  }

  // Les spécialités choisies filtrent les matières proposées.
  function chooseSpecialties(nextList) {
    setSpecialties(nextList);
    pruneSubjects(getProfileChoices(sys, level, nextList).subjects);
  }

  function canProceed() {
    if (phase === "schoolSystem") return !!schoolSystem;
    if (phase === "level") return !!level;
    if (phase === "specialties") return specialties.length > 0;
    if (phase === "subjects") return Object.keys(subjects).length > 0;
    if (phase === "method") return learningMethods.length > 0;
    if (phase === "goals") return goals.length > 0;
    if (phase === "revision") return !!revisionAttitude;
    if (phase === "theme") return !!theme && (isEdit || legalConsent);
    return true;
  }

  function next() {
    // En modification, le système mène directement au niveau (pas d'écran de bienvenue).
    if (phase === "schoolSystem") { setPhase(isEdit ? stepKeys[0] : "welcome"); return; }
    if (phase === "welcome") { setPhase(stepKeys[0]); return; }
    const i = stepKeys.indexOf(phase);
    if (i >= 0 && i < stepKeys.length - 1) setPhase(stepKeys[i + 1]);
    else if (i === stepKeys.length - 1) handleSave();
  }

  function back() {
    if (phase === "welcome") { if (!lockedSystem) setPhase("schoolSystem"); return; }
    const i = stepKeys.indexOf(phase);
    if (i > 0) setPhase(stepKeys[i - 1]);
    else if (i === 0) setPhase(isEdit ? "schoolSystem" : "welcome");
  }

  function chooseSchoolSystem(newSystem) {
    if (newSystem === schoolSystem) return;
    if (lockedSystem) return;
    setSchoolSystem(newSystem);
    if (!isEdit) {
      if (newSystem === "french") { setLang("fr"); setScope("interface"); }
      else { setLang("en"); setScope("all"); }
    }
    if (isEdit) {
      // Le niveau est converti (6ème ↔ Grade 6) et les choix absents du nouveau
      // système ou niveau ne sont pas conservés.
      const nextLevel = newSystem === "american" ? toAmericanLevel(level) : toFrenchLevel(level);
      const allowed = getProfileChoices(newSystem, nextLevel, specialties);
      setLevel(nextLevel);
      setSpecialties((specialties || []).filter((s) => allowed.specialties.includes(s)));
      setSubjects((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => allowed.subjects.includes(k))));
      setGoals((prev) => prev.filter((g) => getGoalOptions(newSystem, nextLevel).includes(g)));
    } else {
      setLevel("");
      setSubjects({});
      setSpecialties([]);
    }
    setError("");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const user = await base44.auth.me();
      const parts = (user?.full_name || "").trim().split(" ");
      const first_name = isEdit
        ? (existingProfile?.first_name || parts[0] || (sys === "french" ? "Élève" : "Student"))
        : (parts[0] || (sys === "french" ? "Élève" : "Student"));
      const last_name = isEdit ? (existingProfile?.last_name || "") : (parts.slice(1).join(" ") || "");
      const strong_subjects = Object.entries(subjects).filter(([, v]) => v === "strong").map(([k]) => k);
      const weak_subjects = Object.entries(subjects).filter(([, v]) => v === "weak").map(([k]) => k);
      const payload = {
        school_system: schoolSystem || "french",
        first_name, last_name, level, strong_subjects, weak_subjects,
        specialties,
        learning_style: learningMethods.map((id) => L.learningLabels[id]).filter(Boolean).join(", "),
        academic_goals: goals.join(", "),
        session_preference: L.revisionLabels[revisionAttitude] || revisionAttitude,
        onboarding_completed: true,
      };

      if (isEdit && existingProfile?.id) {
        await base44.entities.StudentProfile.update(existingProfile.id, payload);
      } else {
        const existing = await base44.entities.StudentProfile.filter({ created_by_id: user.id });
        if (existing?.length > 0) await base44.entities.StudentProfile.update(existing[0].id, payload);
        else await base44.entities.StudentProfile.create(payload);
      }

      const root = document.documentElement;
      if (theme === "dark") root.classList.add("dark");
      else root.classList.remove("dark");
      root.setAttribute("data-theme", theme);
      localStorage.setItem("visual_theme", theme);

      celebrate("big");
      setPhase("done");
      setTimeout(() => onComplete(), 2200);
    } catch {
      setError(L.error);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background overflow-y-auto py-6 px-4">
      <div className="w-full max-w-lg">
        {isEdit && (
          <button onClick={() => onComplete()} aria-label="Fermer"
            className="ml-auto mb-2 w-10 h-10 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center text-muted-foreground hover:scale-105 transition">
            <X className="w-4 h-4" strokeWidth={2.5} />
          </button>
        )}
        {/* Stepper — visible pendant les étapes */}
        {stepIndex >= 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2 px-1 gap-1">
              {stepKeys.map((key, i) => (
                <div key={key} className="flex items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition ${
                    i <= stepIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {i < stepIndex ? <Check className="w-3 h-3" strokeWidth={3} /> : i + 1}
                  </div>
                  <span className={`text-[11px] font-bold hidden lg:block ${i === stepIndex ? "text-foreground" : "text-muted-foreground"}`}>
                    {STEP_META[key][sys === "french" ? "fr" : "en"]}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* School system — VERY FIRST screen */}
          {phase === "schoolSystem" && !lockedSystem && (
            <motion.div key="schoolSystem" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-8 text-center">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mb-5">
                <BrainMascot mood="content" size={120} />
              </motion.div>
              <h1 className="font-heading text-xl font-bold text-foreground mb-6">{L.schoolSystemQuestion}</h1>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => chooseSchoolSystem("french")}
                  className={`py-6 rounded-2xl text-sm font-heading font-bold transition-all border-2 ${schoolSystem === "french"
                    ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-transparent shadow-lg scale-105"
                    : "bg-background border-border text-foreground hover:border-primary/40"}`}
                >
                  🇫🇷 Système français
                </button>
                <button
                  onClick={() => chooseSchoolSystem("american")}
                  className={`py-6 rounded-2xl text-sm font-heading font-bold transition-all border-2 ${schoolSystem === "american"
                    ? "bg-gradient-to-br from-rose-500 to-red-600 text-white border-transparent shadow-lg scale-105"
                    : "bg-background border-border text-foreground hover:border-primary/40"}`}
                >
                  🇺🇸 American system
                </button>
              </div>
            </motion.div>
          )}

          {phase === "welcome" && (
            <motion.div key="welcome" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-8 text-center">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mb-4">
                <BrainMascot mood="content" size={140} />
              </motion.div>
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">{L.welcomeTitle(firstName)}</h1>
              <p className="text-sm text-muted-foreground font-body mb-6">
                {L.welcomeBodyPre}<strong className="text-foreground">{L.welcomeBodyBold}</strong>{L.welcomeBodyPost}
              </p>
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {stepKeys.map((key) => (
                  <span key={key} className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full font-bold">
                    {STEP_META[key].emoji} {STEP_META[key][sys === "french" ? "fr" : "en"]}
                  </span>
                ))}
              </div>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={next}
                className="flex items-center gap-2 mx-auto px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground font-heading font-bold text-base shadow-lg">
                {L.letsGo} <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}

          {phase === "level" && (
            <motion.div key="level" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepLevel value={level} onChange={chooseLevel} system={sys} />
            </motion.div>
          )}

          {phase === "specialties" && (
            <motion.div key="specialties" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepSpecialties
                options={baseChoices.specialties}
                value={specialties}
                onChange={chooseSpecialties}
                system={sys}
                max={baseChoices.maxSpecialties}
              />
            </motion.div>
          )}

          {phase === "subjects" && (
            <motion.div key="subjects" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepSubjects value={subjects} onChange={setSubjects} system={sys} subjects={choices.subjects} />
            </motion.div>
          )}

          {phase === "method" && (
            <motion.div key="method" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepLearningMethod value={learningMethods} onChange={setLearningMethods} system={sys} />
            </motion.div>
          )}

          {phase === "goals" && (
            <motion.div key="goals" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepGoals options={goalOptions} value={goals} onChange={setGoals} system={sys} />
            </motion.div>
          )}

          {phase === "revision" && (
            <motion.div key="revision" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepRevisionAttitude value={revisionAttitude} onChange={setRevisionAttitude} system={sys} />
            </motion.div>
          )}

          {phase === "theme" && (
            <motion.div key="theme" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepTheme value={theme} onChange={setTheme} system={sys} />
              <div className={isEdit ? "hidden" : "mt-5 pt-4 border-t border-border"}>
                <label className="flex items-start gap-3 cursor-pointer">
                  <Checkbox
                    checked={legalConsent}
                    onCheckedChange={(v) => setLegalConsent(v === true)}
                    className="mt-0.5"
                  />
                  <span className="text-xs text-muted-foreground font-body leading-relaxed">
                    {L.consent}{" "}
                    <button type="button" onClick={() => setLegalModal("terms")} className="text-primary font-bold underline underline-offset-2">{L.terms}</button>
                    {" "}{L.and}{" "}
                    <button type="button" onClick={() => setLegalModal("privacy")} className="text-primary font-bold underline underline-offset-2">{L.privacy}</button>
                  </span>
                </label>
              </div>
            </motion.div>
          )}

          {phase === "done" && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-8 text-center">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }}>
                <BrainMascot mood="victoire" size={140} />
              </motion.div>
              <h2 className="font-heading text-2xl font-bold text-foreground mt-4 mb-2">{L.doneTitle}</h2>
              <p className="text-sm text-muted-foreground font-body">{L.doneBody}</p>
              <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-xs text-primary font-body mt-3">{L.loading}</motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        {stepIndex >= 0 && phase !== "done" && (
          <div className="flex items-center justify-between gap-3 mt-4">
            <button onClick={back} className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border-2 border-border text-muted-foreground hover:bg-muted text-sm font-bold transition">
              <ChevronLeft className="w-4 h-4" /> {L.back}
            </button>
            {phase === "theme" ? (
              <button onClick={next} disabled={saving || !canProceed()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm shadow-lg disabled:opacity-50 transition">
                {saving ? L.saving : <><Sparkles className="w-4 h-4" /> {L.finish}</>}
              </button>
            ) : (
              <button onClick={next} disabled={!canProceed()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm shadow-lg disabled:opacity-50 transition">
                {L.next} <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* School system screen — single Next button */}
        {phase === "schoolSystem" && (
          <div className="flex justify-end mt-4">
            <button onClick={next} disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-heading font-bold text-sm shadow-lg disabled:opacity-50 transition">
              {L.next} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {error && <p className="text-destructive text-sm text-center mt-3 font-body">{error}</p>}
        <LegalModal section={legalModal} onClose={() => setLegalModal(null)} />
      </div>
    </div>
  );
}