import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Timer, Link2, MessageSquare, Map as MapIcon, ScrollText, FlaskConical, Trophy, FileText } from "lucide-react";
import { LANGUAGES } from "@/lib/languageChapters";
import { LEVELS, SUBJECT_INFO, contrastText, getChapters, getGamesForChapter } from "@/lib/gameCatalog";
import ModeIconGrid from "@/components/gaming/ModeIconGrid";
import SpeedMathGame from "@/components/gaming/SpeedMathGame";
import VocabDuelGame from "@/components/gaming/VocabDuelGame";
import HistoryTimelineGame from "@/components/gaming/HistoryTimelineGame";
import GeoMapStickerGame from "@/components/gaming/GeoMapStickerGame";
import FillBlanksGame from "@/components/gaming/FillBlanksGame";
import MatchDefinitionsGame from "@/components/gaming/MatchDefinitionsGame";
import CampaignMap from "@/components/gaming/CampaignMap";
import ArgumentsSection from "@/components/gaming/ArgumentsSection";
import LabRouter from "@/components/lab/LabRouter";
import AnnalesPdfViewer from "@/components/gaming/AnnalesPdfViewer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/lib/LanguageContext";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { toGameLevel } from "@/lib/schoolSystems";

// Référentiel partagé (niveaux, matières, chapitres, activités) : @/lib/gameCatalog

// Parses a `/gaming?subject=…&level=…&chapter=…&game=…` deep link into initial page state.
function readDeepLink(search, fallbackLevel) {
  const sp = new URLSearchParams(search);
  const subject = sp.get("subject");
  const level = sp.get("level") || fallbackLevel;
  if (!subject) return { subject: null, subSubject: null, language: null, level, chapter: null, gameId: null };
  const subSubject = sp.get("subSubject") || ((subject === "physique" || subject === "spc") ? "physique" : null);
  const language = sp.get("language") || (subject === "langues" ? "english" : null);
  const chapterId = sp.get("chapter");
  const chapterTitle = sp.get("chapterTitle");
  const chapter = chapterId
    ? (chapterTitle ? getChapters(subject, language, subSubject, level).find(c => c.title === chapterTitle) : null) ||
      getChapters(subject, language, subSubject, level).find(c => String(c.id) === String(chapterId)) ||
      null
    : null;
  return { subject, subSubject, language, level, chapter, gameId: chapter ? sp.get("game") : null };
}

function BreadcrumbBar({ crumbs, color }) {
  return (
    <div className="flex items-center gap-1 px-4 py-2 backdrop-blur text-xs flex-shrink-0" style={{ background: "#C4B5FD", borderBottom: "1px solid #C4B5FD88" }}>
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-1 min-w-0">
          {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground/50 shrink-0" />}
          <button onClick={c.onClick} className="font-bold hover:underline truncate" style={{ color: i === crumbs.length - 1 ? color : undefined }}>
            {c.label}
          </button>
        </span>
      ))}
    </div>
  );
}

export default function GamingPage() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  // Retour cohérent : le répertoire unifié, plus la roue foraine.
  const goHub = () => navigate("/jeu-et-quiz");
  const { profile } = useStudentProfile();
  // Le niveau de départ est celui du profil de l'élève (Terminale, 2nde…) :
  // les jeux ne doivent pas s'ouvrir sur un niveau figé.
  const profileLevel = toGameLevel(profile?.level);
  // Deep link (from the planner) is read synchronously on first render so the
  // initial state already holds subject / level / chapter / game — no effect can wipe it.
  const initRef = useRef(null);
  if (initRef.current === null) {
    const fallback = profileLevel || localStorage.getItem("pmtc_level") || "3e";
    initRef.current = readDeepLink(window.location.search, fallback);
  }
  const init = initRef.current;
  const [subject, setSubject] = useState(init.subject);
  const [subSubject, setSubSubject] = useState(init.subSubject);
  const [language, setLanguage] = useState(init.language);
  const [level, setLevel] = useState(init.level);
  const [chapter, setChapter] = useState(init.chapter);
  const [gameId, setGameId] = useState(init.gameId);
  const levelTouchedRef = useRef(false);

  useEffect(() => { if (level) localStorage.setItem("pmtc_level", level); }, [level]);

  // Le profil arrive après le premier rendu (ou vient d'être modifié dans les
  // réglages) : le niveau des jeux le suit tant que l'élève n'a pas choisi
  // lui-même un autre niveau et qu'il n'est pas déjà entré dans un chapitre.
  useEffect(() => {
    if (!profileLevel || levelTouchedRef.current) return;
    if (chapter || gameId) return;
    if (new URLSearchParams(window.location.search).get("level")) return;
    setLevel(profileLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLevel]);

  // Re-apply a new deep link if the page is already open when another planner link is followed.
  const lastSearchRef = useRef(location.search);
  useEffect(() => {
    if (location.search === lastSearchRef.current) return;
    lastSearchRef.current = location.search;
    const d = readDeepLink(location.search, level);
    if (!d.subject) return;
    setSubject(d.subject); setSubSubject(d.subSubject); setLanguage(d.language);
    setLevel(d.level); setChapter(d.chapter); setGameId(d.gameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  function handleLevelChange(v) {
    if (v === level) return;
    levelTouchedRef.current = true;
    setLevel(v);
    setChapter(null);
    setGameId(null);
  }

  function resetTo(step) {
    if (step === "subject") { setSubject(null); setSubSubject(null); setLanguage(null); setChapter(null); setGameId(null); }
    if (step === "subsubject") { setSubSubject(null); setChapter(null); setGameId(null); }
    if (step === "language") { setLanguage(null); setChapter(null); setGameId(null); }
    if (step === "chapter") { setChapter(null); setGameId(null); }
    if (step === "game") { setGameId(null); }
  }

  // ── GAME VIEW (with breadcrumb nav) ──
  if (subject && level && chapter && gameId) {
    const onBack = () => resetTo("game");
    const info = SUBJECT_INFO[subject];
    const gameLabel = getGamesForChapter(subject, chapter, level).find(g => g.id === gameId)?.title || "Jeu";
    const crumbs = [
      { label: "Jeu et Quiz", onClick: goHub },
      { label: info.label, onClick: () => resetTo("chapter") },
      { label: chapter.title, onClick: onBack },
      { label: gameLabel, onClick: onBack },
    ];
    const breadcrumb = <BreadcrumbBar crumbs={crumbs} color={info.color} />;

    if (gameId === "campaign") {
      const campaignSubject = subject === "spc" ? "physique" : subject;
      return <div className="h-full flex flex-col">{breadcrumb}<div className="flex-1 min-h-0 overflow-hidden"><CampaignMap subject={campaignSubject} chapter={chapter} onBack={onBack} gradeLevel={level} subSubject={subSubject} language={language} /></div></div>;
    }
    if (gameId === "lab3d") {
      return <div className="h-full flex flex-col">{breadcrumb}<div className="flex-1 min-h-0 overflow-hidden"><LabRouter onBack={onBack} chapter={chapter?.title} subject={subject} subSubject={subSubject} /></div></div>;
    }
    if (gameId === "annales") {
      return <div className="h-full flex flex-col">{breadcrumb}<div className="flex-1 min-h-0 overflow-auto"><AnnalesPdfViewer level={level} subject={subject} chapter={chapter} onBack={onBack} /></div></div>;
    }

    return (
      <div className="h-full flex flex-col">
        {breadcrumb}
        <div className="flex-1 min-h-0 overflow-auto" style={{ background: "#FCE7F3" }}>
          <div className="p-2 sm:p-4">
            <div className="max-w-2xl mx-auto">
              {gameId === "speed" && <SpeedMathGame onBack={onBack} level={level} chapter={chapter} />}
              {gameId === "vocab" && <VocabDuelGame onBack={onBack} chapter={chapter} language={language} level={level} />}
              {gameId === "arguments" && chapter && <ArgumentsSection chapter={chapter} subject={subject} level={level} onBack={onBack} />}
              {gameId === "history" && chapter && <HistoryTimelineGame chapter={chapter} gameType={1} onBack={onBack} />}
              {gameId === "geo" && chapter && <GeoMapStickerGame chapter={chapter} level={level} onBack={onBack} />}
              {gameId === "match" && chapter && <MatchDefinitionsGame chapter={chapter} onBack={onBack} />}
              {gameId === "fillblanks" && chapter && <FillBlanksGame chapter={chapter} level={level} onBack={onBack} />}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── SINGLE PAGE: subject + level + chapters + modes ──
  if (subject) {
    const info = SUBJECT_INFO[subject];

    // Sub-subject (Physique-Chimie split)
    if ((subject === "physique" || subject === "spc") && !subSubject) {
      return (
        <div className="p-6 lg:p-10 min-h-full bg-background">
          <div className="max-w-2xl mx-auto">
            <button onClick={goHub} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-5 bg-card border-2 border-border hover:border-primary/40 text-foreground transition hover:scale-105">
              <ArrowLeft className="w-4 h-4" /> Jeu et Quiz
            </button>
            <div className="text-center mb-6">
              <span className="text-4xl block mb-2">⚗️</span>
              <h2 className="font-heading font-bold text-2xl text-foreground">Physique-Chimie</h2>
              <p className="text-xs text-muted-foreground font-body mt-1">{t("page.gaming.chooseDiscipline")}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <motion.button whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.97 }} onClick={() => setSubSubject("physique")}
                className="rounded-2xl p-6 shadow-lg text-center" style={{ background: "linear-gradient(135deg, #FFE169, #F9C74F)", color: contrastText("#FFE169") }}>
                <span className="text-5xl block mb-3">⚡</span>
                <p className="font-heading font-bold text-lg">{t("page.gaming.physics")}</p>
              </motion.button>
              <motion.button whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.97 }} onClick={() => setSubSubject("chimie")}
                className="rounded-2xl p-6 shadow-lg text-center" style={{ background: "linear-gradient(135deg, #A685E2, #9575E8)", color: contrastText("#A685E2") }}>
                <span className="text-5xl block mb-3">🧪</span>
                <p className="font-heading font-bold text-lg">{t("page.gaming.chemistry")}</p>
              </motion.button>
            </div>
          </div>
        </div>
      );
    }

    // Language picker
    if (subject === "langues" && !language) {
      return (
        <div className="p-6 lg:p-10 min-h-full bg-background">
          <div className="max-w-2xl mx-auto">
            <button onClick={goHub} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-5 bg-card border-2 border-border hover:border-primary/40 text-foreground transition hover:scale-105">
              <ArrowLeft className="w-4 h-4" /> Jeu et Quiz
            </button>
            <div className="text-center mb-6">
              <span className="text-4xl block mb-2">🌐</span>
              <h2 className="font-heading font-bold text-2xl text-foreground">{t("page.gaming.languages")}</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {LANGUAGES.map((lang, i) => (
                <motion.button key={lang.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }} whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setLanguage(lang.id)}
                  className="rounded-2xl p-5 shadow-lg text-center" style={{ background: `linear-gradient(135deg, ${lang.color}, ${lang.color}cc)`, color: contrastText(lang.color) }}>
                  <span className="text-4xl block mb-2">{lang.emoji}</span>
                  <p className="font-heading font-bold text-base">{lang.label}</p>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const chapters = getChapters(subject, language, subSubject, level);
    const games = chapter ? getGamesForChapter(subject, chapter, level) : [];

    return (
      <div className="p-4 lg:p-6 min-h-full" style={{ background: "#FCE7F3" }}>
        <div className="max-w-5xl mx-auto">
          {/* Top bar — back + subject + level dropdown */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <button onClick={goHub} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-card border-2 border-border hover:border-primary/40 text-foreground transition hover:scale-105">
              <ArrowLeft className="w-4 h-4" /> Jeu et Quiz
            </button>
            <span className="text-2xl">{info.emoji}</span>
            <h2 className="font-heading font-bold text-lg text-foreground">
              {info.label}{subSubject ? ` — ${subSubject === "physique" ? "Physique" : "Chimie"}` : ""}{language ? ` — ${LANGUAGES.find(l => l.id === language)?.label}` : ""}
            </h2>
            <div className="ml-auto w-36">
              <Select value={level} onValueChange={handleLevelChange}>
                <SelectTrigger className="text-xs font-bold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Master-detail: chapters | modes */}
          <div className="grid lg:grid-cols-3 gap-4">
            {/* Chapters list */}
            <div className="lg:col-span-1">
              <p className="text-xs font-bold text-muted-foreground mb-2 px-1">{t("page.gaming.chapters")}</p>
              <div key={level} className="space-y-1.5 max-h-[65vh] overflow-y-auto merci-scroll pr-1">
                {chapters.length === 0 && <p className="text-xs text-muted-foreground italic font-body p-2">{t("page.gaming.noChapters")}</p>}
                {chapters.map((ch, i) => (
                  <motion.button key={ch.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                    onClick={() => setChapter(ch)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition text-left`} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.05)", background: chapter?.id === ch.id ? "#C4B5FD" : "#BEE3F8" }}>
                    <span className="text-base shrink-0">{ch.emoji || "📌"}</span>
                    <span className="flex-1 font-heading font-bold text-sm text-foreground leading-tight">{ch.title}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Modes for selected chapter */}
            <div className="lg:col-span-2">
              {chapter ? (
                <>
                  <ModeIconGrid modes={games} onSelect={setGameId} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                  <span className="text-3xl mb-2">👈</span>
                  <p className="text-sm font-body">{t("page.gaming.chooseChapter")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LANDING : renvoi vers le répertoire unifié. La roue foraine n'est plus
  // une étape de navigation (le composant reste dans le code, réversible). ──
  return <Navigate to="/jeu-et-quiz" replace />;
}