import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, PenLine, Timer, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import GorgeyAvatar from "@/components/tutor/GorgeyAvatar";
import ModeBubble from "@/components/tutor/ModeBubble";
import { useLanguage } from "@/lib/LanguageContext";

// Les trois entrées du tuteur, en pastilles : une icône, un mot, et la
// précision seulement au survol. Rien d'autre à lire sur l'accueil.
const MODES = [
  {
    label: "Comprendre un cours",
    description: "Explication pas à pas, carte mentale et exercices.",
    icon: BookOpen,
    to: "/tutor-session?mode=cours",
    tint: {
      border: "#D6E4FD",
      surface: "linear-gradient(160deg, #FFFFFF 0%, #EFF5FF 100%)",
      icon: "#1D4ED8",
    },
  },
  {
    label: "Corriger ma copie",
    description: "Sujet en PDF, copie en photo : je corrige sur ta copie.",
    icon: PenLine,
    to: "/eval/corriger",
    tint: {
      border: "#E5DCFB",
      surface: "linear-gradient(160deg, #FFFFFF 0%, #F6F1FF 100%)",
      icon: "#7C3AED",
    },
  },
  {
    label: "Évaluation chrono",
    description: "Sujet + chrono, réponses à la voix, en photo, en PDF ou au clavier.",
    icon: Timer,
    to: "/eval/examen",
    tint: {
      border: "#FCE9B8",
      surface: "linear-gradient(160deg, #FFFFFF 0%, #FFF8E7 100%)",
      icon: "#B45309",
    },
  },
];

export default function TutorPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [chapterInfo, setChapterInfo] = useState(null);

  // Pick up auto-injected message from Chatbot (Block 2) or chapter from Library
  useEffect(() => {
    const autoMsg = sessionStorage.getItem("tutor_auto_message");
    if (autoMsg) {
      sessionStorage.removeItem("tutor_auto_message");
      navigate(`/tutor-session?course=${encodeURIComponent(autoMsg)}`);
      return;
    }
    const stored = sessionStorage.getItem("tutor_chapter");
    if (stored) {
      sessionStorage.removeItem("tutor_chapter");
      const info = JSON.parse(stored);
      setChapterInfo(info);

      // Le cours complet part en session : un texte long ne tient pas dans l'URL
      // (le navigateur la tronque), et aucune partie du cours ne doit être perdue.
      const startSession = (courseText) => {
        try {
          sessionStorage.setItem("tutor_course_text", courseText);
        } catch {
          /* stockage indisponible : la séance repartira du chapitre seul */
        }
        const q = new URLSearchParams({ name: info.chapter || "", subject: info.subject || "" });
        navigate(`/tutor-session?${q.toString()}`);
      };

      // If we have sheet context (from GeneratedSheetViewer), use it directly — no PDF extraction needed
      if (info.sheetContext) {
        startSession(info.sheetContext);
        return;
      }

      // Otherwise, extract text from the PDF
      setLoadingChapter(true);
      base44.integrations.Core.InvokeLLM({
        prompt: `Extrais tout le contenu textuel de ce document de cours scolaire (${info.subject} - ${info.level} - ${info.chapter}). Retourne uniquement le texte brut en conservant la structure logique.`,
        file_urls: [info.fileUrl],
      }).then(text => {
        const courseText = text?.trim() || `Cours de ${info.subject} — ${info.chapter} (${info.level})`;
        startSession(courseText);
      }).catch(() => {
        navigate(`/tutor-session`);
      }).finally(() => setLoadingChapter(false));
    }
  }, []);

  if (loadingChapter) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full gap-4 bg-background">
        <Loader2 className="w-12 h-12 text-[#A685E2] animate-spin" />
        <p className="text-[#2A1F45] font-heading font-bold text-lg">{t("page.tutor.loading")}</p>
        {chapterInfo && (
          <p className="text-[#9575E8] text-sm font-body">{chapterInfo.subject} · {chapterInfo.chapter} · {chapterInfo.level}</p>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-primary/5 via-background to-background flex flex-col items-center px-6 py-16">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          style={{ filter: "drop-shadow(0 16px 26px rgba(166,145,232,0.28))" }}
        >
          <GorgeyAvatar size={190} mood="happy" />
        </motion.div>

        <h1 className="font-heading text-3xl lg:text-4xl font-bold text-foreground mt-7 mb-2">
          {t("page.tutor.title")}
        </h1>
        <p className="text-muted-foreground font-body text-base max-w-sm">
          {t("page.tutor.subtitle")}
        </p>

        {/* Trois pastilles, beaucoup d'air autour : on choisit sans réfléchir. */}
        <div className="mt-12 flex flex-wrap items-start justify-center gap-x-8 gap-y-10">
          {MODES.map((mode, i) => (
            <ModeBubble
              key={mode.label}
              icon={mode.icon}
              label={mode.label}
              description={mode.description}
              tint={mode.tint}
              delay={0.15 + i * 0.08}
              onClick={() => navigate(mode.to)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}