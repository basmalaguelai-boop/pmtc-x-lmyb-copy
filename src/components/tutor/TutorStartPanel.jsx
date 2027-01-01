import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, GraduationCap, PenLine, Timer, BookOpen, Check } from "lucide-react";
import StartSupports from "@/components/tutor/StartSupports";
import * as FR from "@/lib/curriculum";
import * as US from "@/lib/curriculumUS";

const FALLBACK_SUBJECTS = [
  "Mathématiques",
  "Français",
  "Histoire-Géographie",
  "SVT",
  "Physique-Chimie",
  "Philosophie",
  "Anglais",
  "SES",
];

// Trois façons de travailler avec le tuteur, choisies dès l'accueil :
// corriger une évaluation déjà faite, passer une évaluation chronométrée, ou
// comprendre un cours avec des exercices.
const CHOICES = [
  {
    id: "mine",
    Icon: PenLine,
    title: "Corriger mon évaluation",
    detail: "Ton sujet en PDF, ta copie en photo : je corrige directement sur ta copie.",
    tone: "border-[#DCD6F7] bg-[#F8F5FF] text-[#5B21B6]",
  },
  {
    id: "exam",
    Icon: Timer,
    title: "Évaluation en conditions d'examen",
    detail: "Je prépare le sujet et je lance le chrono. Tu réponds à la voix, en photo, en PDF ou au clavier.",
    tone: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
  },
  {
    id: "cours",
    Icon: BookOpen,
    title: "Comprendre un cours + exercices",
    detail: "J'explique pas à pas, avec carte mentale, schémas et exercices corrigés.",
    tone: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]",
  },
];

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-[#8B84A3] font-body">{label}</span>
      {children}
    </label>
  );
}

const FIELD_CLASS =
  "h-10 w-full rounded-xl border border-[#E6E1F5] bg-white px-3 text-sm font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:outline-none";

// Choix de conduite de séance : une seule case à la fois (elles s'excluent).
function StyleOption({ checked, onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className={`w-full rounded-xl border-2 px-3 py-2.5 text-left transition ${
        checked ? "border-[#A685E2] bg-[#F5F0FF]" : "border-[#E6E1F5] bg-white hover:bg-[#FCFBFF]"
      }`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
            checked ? "border-[#7C3AED] bg-[#7C3AED]" : "border-[#C9C0E4]"
          }`}
        >
          {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
        </span>
        <span className="font-heading text-[12.5px] font-bold text-[#2A1F45]">{title}</span>
      </span>
      <span className="mt-1 block pl-6 text-[11px] leading-snug text-[#6B6480] font-body">{children}</span>
    </button>
  );
}

export default function TutorStartPanel({ profile, onStart, onOpenEvaluation, initialMode = null }) {
  const data = profile?.school_system === "american" ? US : FR;
  const level = profile?.level || "";
  const directMode = initialMode === "cours" || initialMode === "exam" ? initialMode : null;
  const [mode, setMode] = useState(directMode);
  // Arrivée depuis une carte de l'accueil : l'élève a déjà choisi son espace,
  // on ne lui remontre pas les trois choix.
  const [focused, setFocused] = useState(Boolean(directMode));
  const active = CHOICES.find((c) => c.id === mode);
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [objective, setObjective] = useState("");
  // Supports facultatifs rassemblés avant la séance : plusieurs fichiers, du
  // texte collé et des liens, envoyés au tuteur au démarrage.
  const [supports, setSupports] = useState([]);
  // Séance d'écoute : le tuteur explique d'un bout à l'autre, sans interroger.
  const [listenOnly, setListenOnly] = useState(false);
  // Explication « comme si j'avais 5 ans » : simple, illustrée par une animation.
  const [eli5, setEli5] = useState(false);

  const subjects = useMemo(() => {
    const list = level ? data.getSubjectsForLevel(level) : [];
    return list?.length ? list : FALLBACK_SUBJECTS;
  }, [data, level]);

  const chapters = useMemo(() => {
    if (!subject) return [];
    return data.getChaptersForSubject(subject, level) || [];
  }, [data, subject, level]);

  const profileLine = [
    level,
    profile?.track,
    profile?.specialties?.length ? `Spé : ${profile.specialties.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const canStart = Boolean(subject || chapter.trim() || objective.trim() || supports.length);

  function pick(s) {
    setSubject(s);
    setChapter("");
  }

  function start() {
    if (!canStart) return;
    if (mode === "exam") {
      onOpenEvaluation?.("exam", { subject, chapter: chapter.trim() });
      return;
    }
    // Les supports partent avec la séance : le tuteur les lit au démarrage et
    // travaille à partir de l'ensemble.
    // Les deux options se cumulent : « comme si j'avais 5 ans » + « sans
    // questions » donnent une histoire suivie, racontée sans interroger.
    const pedagoMode = [eli5 && "eli5", listenOnly && "ecoute"].filter(Boolean).join("+");
    onStart?.({ subject, chapter: chapter.trim(), objective: objective.trim(), supports, pedagoMode });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-md rounded-3xl border border-[#EDE9F7] bg-white p-6 shadow-[0_28px_70px_-46px_rgba(42,31,69,0.55)]"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F5F0FF]">
          {active ? <active.Icon className="h-5 w-5 text-[#7251b8]" /> : <GraduationCap className="h-5 w-5 text-[#7251b8]" />}
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-bold text-[#2A1F45]">
            {active
              ? active.title
              : profile?.first_name
                ? `Salut ${profile.first_name}, on fait quoi ?`
                : "On fait quoi aujourd'hui ?"}
          </h2>
          <p className="mt-0.5 text-[13px] leading-snug text-[#6B6480] font-body">
            {active ? active.detail : "Choisis une option — tu pourras toujours écrire ta question dans le chat."}
          </p>
          {profileLine && <p className="mt-1 text-[11px] text-[#8B84A3] font-body">{profileLine}</p>}
        </div>
      </div>

      {!focused && (
        <div className="mt-5 space-y-2">
          {CHOICES.map((c) => {
            const selected = mode === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  if (c.id === "mine") onOpenEvaluation?.("mine");
                  else setMode(selected ? null : c.id);
                }}
                className={`w-full rounded-2xl border-2 px-3 py-2.5 text-left transition ${c.tone} ${
                  selected ? "ring-2 ring-[#A685E2]" : "hover:brightness-[0.99]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/80">
                    <c.Icon className="h-4 w-4" />
                  </span>
                  <span className="font-heading text-sm font-bold text-[#2A1F45]">{c.title}</span>
                </span>
                {selected && (
                  <span className="mt-1.5 block pl-[42px] text-[11px] leading-snug text-[#4B3F63] font-body">
                    {c.detail}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {(mode === "cours" || mode === "exam") && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 space-y-3">
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold text-[#8B84A3] font-body">
              {mode === "exam" ? "Matière de l'examen" : "Matière"}
            </span>
            <div className="grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto merci-scroll rounded-xl border border-[#E6E1F5] bg-[#FCFBFF] p-1.5">
              {subjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => pick(s)}
                  className={`rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold font-body transition ${
                    subject === s ? "bg-[#7C3AED] text-white" : "bg-white text-[#2A1F45] hover:bg-[#F1ECFD]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {subject && (
            <Field label="Chapitre (facultatif)">
              <input
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") start(); }}
                list="tutor-chapter-options"
                placeholder="Choisis dans la liste ou écris-le…"
                className={FIELD_CLASS}
              />
              {chapters.length > 0 && (
                <datalist id="tutor-chapter-options">
                  {chapters.map((c) => <option key={c} value={c} />)}
                </datalist>
              )}
            </Field>
          )}

          {mode === "cours" && (
            <Field label="Ton objectif (facultatif)">
              <input
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") start(); }}
                placeholder="Ex. préparer un contrôle sur les dérivées"
                className={FIELD_CLASS}
              />
            </Field>
          )}

          {mode === "cours" && (
            <div className="space-y-2">
              <StyleOption
                checked={listenOnly}
                onClick={() => setListenOnly((v) => !v)}
                title="Sans questions — juste écouter"
              >
                Georgie explique d'un bout à l'autre sans t'interroger. Tu dis « continue » quand tu veux la suite.
              </StyleOption>
              <StyleOption
                checked={eli5}
                onClick={() => setEli5((v) => !v)}
                title="Comme si j'avais 5 ans"
              >
                Une explication ultra simple, avec une petite animation qui suit ce que dit le tuteur. Avec « sans questions », elle devient une histoire suivie.
              </StyleOption>
            </div>
          )}

          {mode === "cours" && <StartSupports items={supports} onChange={setSupports} />}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMode(null);
                setFocused(false);
              }}
              className="flex items-center gap-1 rounded-xl border border-[#E6E1F5] bg-white px-3 py-2.5 text-xs font-bold text-[#7251b8] hover:bg-[#F7F4FE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> {focused ? "Changer" : "Retour"}
            </button>
            <button
              type="button"
              onClick={start}
              disabled={!canStart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] py-2.5 font-heading text-sm font-semibold text-white transition hover:bg-[#6D28D9] disabled:opacity-40"
            >
              {mode === "exam" ? "Lancer l'examen" : "Démarrer la séance"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}