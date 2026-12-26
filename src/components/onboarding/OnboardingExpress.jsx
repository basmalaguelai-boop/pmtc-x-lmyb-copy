// OnboardingExpress — fast onboarding guided by the mascot.
// Phase 0 (schoolSystem): choice of school system — VERY FIRST screen, before welcome.
// Then: welcome → Level → Subjects → Method → Revisions → Theme → done.

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useCelebration } from "@/lib/CelebrationContext";
import { useLanguage } from "@/lib/LanguageContext";
import BrainMascot from "@/components/brain/BrainMascot";
import StepLevel from "./StepLevel";
import StepSubjects from "./StepSubjects";
import StepLearningMethod from "./StepLearningMethod";
import StepRevisionAttitude from "./StepRevisionAttitude";
import StepSpecialties from "./StepSpecialties";
import StepTheme from "./StepTheme";
import { getProfileChoices } from "@/lib/profileChoices";
import { ChevronRight, ChevronLeft, Sparkles, Check, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import LegalModal from "@/components/layout/LegalModal";

const STEPS_BY_SYSTEM = {
  french: [
    { emoji: "🎓", label: "Niveau" },
    { emoji: "📚", label: "Matières" },
    { emoji: "🧠", label: "Méthode" },
    { emoji: "📖", label: "Révisions" },
    { emoji: "🎨", label: "Thème" },
  ],
  american: [
    { emoji: "🎓", label: "Level" },
    { emoji: "📚", label: "Subjects" },
    { emoji: "🧠", label: "Method" },
    { emoji: "📖", label: "Study" },
    { emoji: "🎨", label: "Theme" },
  ],
};

const TEXTS = {
  french: {
    schoolSystemQuestion: "Dans quel système scolaire es-tu ?",
    welcomeTitle: (name) => `Bienvenue${name ? `, ${name}` : ""} ! 👋`,
    welcomeBodyPre: "Je suis ton tuteur IA. En ",
    welcomeBodyBold: "3 étapes rapides",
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
    welcomeBodyBold: "3 quick steps",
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
  // Système déjà enregistré dans le profil → verrouillé (jamais redemandé, jamais modifié).
  const [lockedSystem, setLockedSystem] = useState(existingProfile?.school_system || null);
  const [phase, setPhase] = useState(isEdit ? "step1" : "schoolSystem");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState("");
  const [level, setLevel] = useState(existingProfile?.level || "");
  const [subjects, setSubjects] = useState(() => {
    const init = {};
    (existingProfile?.strong_subjects || []).forEach((s) => { init[s] = "strong"; });
    (existingProfile?.weak_subjects || []).forEach((s) => { init[s] = "weak"; });
    return init;
  });
  const [specialties, setSpecialties] = useState(existingProfile?.specialties || []);
  const [learningMethod, setLearningMethod] = useState(
    () => Object.keys(TEXTS[initialSystem].learningLabels).find(
      (k) => TEXTS[initialSystem].learningLabels[k] === existingProfile?.learning_style
    ) || ""
  );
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
  const STEPS = STEPS_BY_SYSTEM[sys];
  const choices = getProfileChoices(sys, level);

  // Les matières et spécialités proposées dépendent du niveau : on retire celles
  // qui ne correspondent plus dès que l'élève change de classe.
  function chooseLevel(nextLevel) {
    setLevel(nextLevel);
    const next = getProfileChoices(sys, nextLevel);
    setSubjects((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => next.subjects.includes(k))));
    setSpecialties((prev) => prev.filter((s) => next.specialties.includes(s)));
  }

  const stepIndex = phase === "step1" ? 0 : phase === "step2" ? 1 : phase === "step3" ? 2 : phase === "step4" ? 3 : phase === "step5" ? 4 : -1;
  const progress = phase === "done" ? 100 : stepIndex >= 0 ? ((stepIndex + 1) / 5) * 100 : 0;

  function chooseSchoolSystem(newSystem) {
    if (newSystem === schoolSystem) return;
    if (lockedSystem) return;
    if (newSystem === "french") { setLang("fr"); setScope("interface"); }
    else { setLang("en"); setScope("all"); }
    setSchoolSystem(newSystem);
    // Reset system-dependent fields.
    setLevel("");
    setSubjects({});
    setError("");
  }

  function canProceed() {
    if (phase === "schoolSystem") return !!schoolSystem;
    if (phase === "step1") return !!level;
    if (phase === "step2") return Object.keys(subjects).length > 0;
    if (phase === "step3") return !!learningMethod;
    if (phase === "step4") return !!revisionAttitude;
    if (phase === "step5") return !!theme && (isEdit || legalConsent);
    return true;
  }

  function next() {
    if (phase === "schoolSystem") setPhase("welcome");
    else if (phase === "welcome") setPhase("step1");
    else if (phase === "step1") setPhase("step2");
    else if (phase === "step2") setPhase("step3");
    else if (phase === "step3") setPhase("step4");
    else if (phase === "step4") setPhase("step5");
    else if (phase === "step5") handleSave();
  }

  function back() {
    if (phase === "welcome") { if (!lockedSystem) setPhase("schoolSystem"); }
    else if (phase === "step1") setPhase("welcome");
    else if (phase === "step2") setPhase("step1");
    else if (phase === "step3") setPhase("step2");
    else if (phase === "step4") setPhase("step3");
    else if (phase === "step5") setPhase("step4");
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
        school_system: lockedSystem || schoolSystem || "french",
        first_name, last_name, level, strong_subjects, weak_subjects,
        specialties,
        learning_style: L.learningLabels[learningMethod] || learningMethod,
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
        {/* Stepper — visible during steps */}
        {stepIndex >= 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2 px-1">
              {STEPS.map((s, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                    i <= stepIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {i < stepIndex ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : i + 1}
                  </div>
                  <span className={`text-xs font-bold hidden sm:block ${i === stepIndex ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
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
              <div className="flex justify-center gap-2 mb-6">
                {STEPS.map(s => (
                  <span key={s.label} className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full font-bold">{s.emoji} {s.label}</span>
                ))}
              </div>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={next}
                className="flex items-center gap-2 mx-auto px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground font-heading font-bold text-base shadow-lg">
                {L.letsGo} <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}

          {phase === "step1" && (
            <motion.div key="step1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepLevel value={level} onChange={chooseLevel} system={sys} />
            </motion.div>
          )}

          {phase === "step2" && (
            <motion.div key="step2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepSubjects value={subjects} onChange={setSubjects} system={sys} subjects={choices.subjects} level={level} />
              {choices.specialties.length > 0 && (
                <div className="mt-6">
                  <StepSpecialties options={choices.specialties} value={specialties} onChange={setSpecialties} system={sys} />
                </div>
              )}
            </motion.div>
          )}

          {phase === "step3" && (
            <motion.div key="step3" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepLearningMethod value={learningMethod} onChange={setLearningMethod} system={sys} />
            </motion.div>
          )}

          {phase === "step4" && (
            <motion.div key="step4" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-card rounded-3xl shadow-2xl border border-border p-6">
              <StepRevisionAttitude value={revisionAttitude} onChange={setRevisionAttitude} system={sys} />
            </motion.div>
          )}

          {phase === "step5" && (
            <motion.div key="step5" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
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
            {!(isEdit && phase === "step1") ? (
              <button onClick={back} className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border-2 border-border text-muted-foreground hover:bg-muted text-sm font-bold transition">
                <ChevronLeft className="w-4 h-4" /> {L.back}
              </button>
            ) : <span />}
            {phase === "step5" ? (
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