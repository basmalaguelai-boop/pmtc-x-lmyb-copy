import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, GraduationCap, PenLine, Timer, BookOpen, Paperclip, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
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
  // Document facultatif : l'élève peut partir de son propre cours dès le début.
  const [docFile, setDocFile] = useState(null);
  const [docBusy, setDocBusy] = useState(false);
  const [docError, setDocError] = useState("");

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

  const canStart = Boolean(subject || chapter.trim() || objective.trim());

  function pick(s) {
    setSubject(s);
    setChapter("");
  }

  async function start() {
    if (!canStart || docBusy) return;
    if (mode === "exam") {
      onOpenEvaluation?.("exam", { subject, chapter: chapter.trim() });
      return;
    }
    // Le document choisi au départ devient le cours de la séance : il est lu une
    // fois ici, puis le tuteur travaille dessus comme sur un cours importé.
    if (mode === "cours" && docFile) {
      setDocBusy(true);
      setDocError("");
      try {
        const uploaded = await base44.integrations.Core.UploadPrivateFile({ file: docFile });
        if (uploaded?.file_uri) {
          const text = await base44.integrations.Core.InvokeLLM({
            prompt: `Extrais tout le contenu textuel de ce document de cours${subject ? ` de ${subject}` : ""}${level ? ` (${level})` : ""}. Retourne uniquement le texte, en conservant la structure logique, sans commentaire.`,
            file_urls: [uploaded.file_uri],
          });
          if (text?.trim()) {
            try { sessionStorage.setItem("tutor_course_text", text.trim()); } catch { /* stockage indisponible */ }
          }
        }
      } catch {
        setDocError("Je n'ai pas pu lire ce document — tu pourras le joindre dans le chat.");
        setDocBusy(false);
        return;
      }
      setDocBusy(false);
    }
    onStart?.({ subject, chapter: chapter.trim(), objective: objective.trim() });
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
            <div>
              <span className="mb-1.5 block text-[11px] font-semibold text-[#8B84A3] font-body">
                Un document à étudier ? (facultatif)
              </span>
              {docFile ? (
                <div className="flex items-center gap-2 rounded-xl border border-[#E6E1F5] bg-[#FCFBFF] px-3 py-2">
                  <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#7251b8]" />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] font-body text-[#2A1F45]">{docFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setDocFile(null)}
                    className="shrink-0 rounded-lg p-1 text-[#8B84A3] hover:bg-white"
                    aria-label="Retirer le document"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E6E1F5] bg-[#FCFBFF] px-3 py-2.5 text-[11.5px] font-bold text-[#7251b8] transition hover:bg-[#F7F4FE]">
                  <Paperclip className="h-3.5 w-3.5" /> Ajouter mon cours (PDF, photo, texte…)
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      setDocError("");
                      setDocFile(e.target.files?.[0] || null);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              {docError && <p className="mt-1 text-[10.5px] font-body text-[#B4234A]">{docError}</p>}
            </div>
          )}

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
              disabled={!canStart || docBusy}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] py-2.5 font-heading text-sm font-semibold text-white transition hover:bg-[#6D28D9] disabled:opacity-40"
            >
              {docBusy ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Je lis ton document…</>
              ) : (
                <>{mode === "exam" ? "Lancer l'examen" : "Démarrer la séance"} <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}