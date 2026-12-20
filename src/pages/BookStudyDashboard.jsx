import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, Loader2, BookOpen, Clock, Users, Quote, Info, X, Sparkles, HelpCircle, Award, RefreshCw, AlertCircle, Layers, ScrollText, FileText, MoreHorizontal, Check } from "lucide-react";
import { getOeuvreById, GENRE_STYLES } from "@/lib/oeuvresData";
import { useBookContent } from "@/hooks/useBookContent";
import AdvancedTimeline from "@/components/oeuvres/AdvancedTimeline";
import RevisionQuestions from "@/components/oeuvres/RevisionQuestions";
import ThemesAnalysis from "@/components/oeuvres/ThemesAnalysis";
import PdfPageCover from "@/components/oeuvres/PdfPageCover";
import QuizGame from "@/components/quiz/QuizGame";
import CharacterGrid from "@/components/oeuvres/CharacterGrid";
import EssayTopicsSection from "@/components/oeuvres/EssayTopicsSection";
import BookFocusTimer from "@/components/oeuvres/BookFocusTimer";
import BookPdfReader from "@/components/oeuvres/BookPdfReader";
import BDSummary from "@/components/oeuvres/BDSummary";
import CarnetLectureStudio from "@/components/oeuvres/CarnetLectureStudio";
import OeuvreTutorLauncher from "@/components/oeuvres/tutor/OeuvreTutorLauncher";

const isLycee = (level) => ["2nde", "1ère"].includes(level);

function formatYear(year) {
  if (year < 0) {
    const century = Math.ceil(Math.abs(year) / 100);
    return `${century}e s. av. J.-C.`;
  }
  if (year < 1000) return `${year} ap. J.-C.`;
  return String(year);
}

// Onglets principaux — toujours visibles
const PRIMARY_SECTIONS = [
  { id: "generalite", label: "Généralités", icon: Info },
  { id: "sommaire", label: "Sommaire", icon: BookOpen },
  { id: "citations", label: "Citations", icon: Quote },
  { id: "themes", label: "Analyse", icon: Layers },
];

// Options secondaires — regroupées dans le menu déroulant « Plus »
const MORE_SECTIONS = (level) => {
  const more = [
    { id: "frise", label: "Frise chronologique", icon: Clock },
    { id: "personnages", label: "Personnages", icon: Users },
    { id: "quiz", label: "Quiz & Tests de lecture", icon: Award },
    { id: "questions", label: "Révisions", icon: HelpCircle },
  ];
  if (isLycee(level)) {
    more.push({ id: "sujets", label: "Sujets Bac", icon: ScrollText });
  }
  more.push({ id: "lecture", label: "Lecture & Annotations", icon: FileText });
  more.push({ id: "bd", label: "BD / Adaptations visuelles", icon: BookOpen });
  more.push({ id: "carnet", label: "Carnet Dynamique", icon: BookOpen });
  return more;
};

function renderSummaryWithNotions(summary, keyNotions, onNotionClick) {
  if (!keyNotions?.length) return [summary];
  const sorted = [...keyNotions].sort((a, b) => b.term.length - a.term.length);
  let parts = [{ text: summary, isNotion: false }];
  for (const notion of sorted) {
    const newParts = [];
    for (const part of parts) {
      if (part.isNotion) { newParts.push(part); continue; }
      const regex = new RegExp(`(${notion.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
      const splits = part.text.split(regex);
      for (let i = 0; i < splits.length; i++) {
        if (i % 2 === 0) {
          if (splits[i]) newParts.push({ text: splits[i], isNotion: false });
        } else {
          newParts.push({ text: splits[i], isNotion: true, notion });
        }
      }
    }
    parts = newParts;
  }
  return parts.map((part, i) => {
    if (part.isNotion) {
      return (
        <button key={i} onClick={() => onNotionClick(part.notion)}
          className="inline font-bold rounded px-1 hover:opacity-80 transition"
          style={{ color: "#1E3A8A", background: "linear-gradient(180deg, transparent 55%, #FDE68A 55%)" }}>
          {part.text}
        </button>
      );
    }
    return <span key={i}>{part.text}</span>;
  });
}

function LoadingSpinner({ accent, label }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      <p className="text-sm font-body" style={{ color: "#5B6470" }}>{label}</p>
    </div>
  );
}

function ErrorBlock({ accent, onRegenerate }) {
  return (
    <div className="rounded-2xl p-6 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
      <AlertCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
      <p className="text-sm text-red-700 mb-3">Contenu indisponible pour le moment.</p>
      <button onClick={onRegenerate} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 transition hover:scale-105 mx-auto">
        <RefreshCw className="w-3.5 h-3.5" /> Régénérer
      </button>
    </div>
  );
}

export default function BookStudyDashboard() {
  const { bookId } = useParams();
  const book = getOeuvreById(bookId);
  const [simplified, setSimplified] = useState(false);
  const [activeNotion, setActiveNotion] = useState(null);
  const [activeSection, setActiveSection] = useState("sommaire");
  const [moreOpen, setMoreOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { content, loadingBatch1, loadingBatch2, error, regenerate } = useBookContent(book);
  const primarySections = PRIMARY_SECTIONS;
  const moreSections = MORE_SECTIONS(book?.level);
  const allSections = [...primarySections, ...moreSections];

  if (!book) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <span className="text-5xl">📚</span>
        <p className="text-slate-500 font-body">Œuvre introuvable.</p>
        <Link to="/oeuvres-au-programme" className="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm font-bold">
          Retour à la bibliothèque
        </Link>
      </div>
    );
  }

  const style = GENRE_STYLES[book.genre] || GENRE_STYLES["roman réaliste"];

  // Merge static + generated data (static data takes priority for Antigone)
  const merged = {
    enrichedSummary: content?.enrichedSummary || book.summary,
    simplifiedSummary: content?.simplifiedSummary || book.simplifiedSummary,
    context: content?.context || "",
    plotParts: content?.plotParts || [],
    characters: book.characters || content?.characters || [],
    timeline: book.timeline || content?.timeline || [],
    citations: book.citations || content?.citations || [],
    keyNotions: book.keyNotions || content?.keyNotions || [],
    themes: content?.themes || [],
    quiz: book.quiz || content?.quiz || null,
    essayTopics: content?.essayTopics || [],
  };

  const batch2Loading = loadingBatch2 && !merged.timeline.length && !merged.citations.length && !merged.themes.length;

  async function handleExportPDF() {
    setExporting(true);
    try {
      const html = buildExportHTML(book, merged);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${book.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_fiche_complete.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Export error", e);
    }
    setExporting(false);
  }

  return (
    <div className="min-h-screen" style={{ background: style.bg, color: style.text }}>
      {/* Top bar */}
      <div className="sticky top-0 z-40 px-4 py-3 flex items-center justify-between backdrop-blur-md"
        style={{ background: style.panel + "E6", borderBottom: `2px solid ${style.accent}33` }}>
        <Link to="/oeuvres-au-programme"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition hover:scale-105"
          style={{ background: style.accent + "22", color: style.text }}>
          <ArrowLeft className="w-4 h-4" /> Bibliothèque
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={regenerate} disabled={loadingBatch1}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs transition hover:scale-105 disabled:opacity-60"
            style={{ background: style.accent + "15", color: style.accent }}>
            <RefreshCw className={`w-3.5 h-3.5 ${loadingBatch1 ? "animate-spin" : ""}`} /> Actualiser
          </button>
          <button onClick={handleExportPDF} disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs shadow-lg transition hover:scale-105 disabled:opacity-60"
            style={{ background: style.accent, color: style.bg }}>
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Récap HTML
          </button>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Left column: Cover (sticky on desktop) — masquée pour le carnet qui gère sa propre colonne */}
          <div className={activeSection === "carnet" ? "hidden" : "hidden lg:block w-44 flex-shrink-0"}>
            <div className="sticky top-24">
              {book.coverImage ? (
                <img src={book.coverImage} alt={book.title}
                  className="w-full rounded-xl shadow-2xl border-2 mb-3 object-cover"
                  style={{ borderColor: style.accent, aspectRatio: "2/3" }} />
              ) : book.pdfPage ? (
                <PdfPageCover pageNumber={book.pdfPage}
                  className="w-full rounded-xl shadow-2xl border-2 mb-3"
                  style={{ borderColor: style.accent, aspectRatio: "2/3" }} />
              ) : (
                <div style={{ background: book.coverColors.bg, color: book.coverColors.text, borderColor: book.coverColors.accent }}
                  className="w-full rounded-xl shadow-2xl border-2 flex flex-col items-center justify-center text-center p-3 mb-3"
                  style={{ aspectRatio: "2/3" }}>
                  <span className="text-3xl mb-2">📖</span>
                  <span className="font-heading font-bold text-sm leading-tight">{book.title}</span>
                  <span className="text-[10px] mt-2 opacity-70">{book.author}</span>
                </div>
              )}
              <div className="flex gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: style.accent + "22", color: style.accent }}>
                  {book.genre}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: style.accent + "11", color: style.subtext }}>
                  {book.level}
                </span>
              </div>
              {book.objetEtude && (
                <p className="text-[10px] mt-2 font-body" style={{ color: style.subtext }}>📐 {book.objetEtude}</p>
              )}
            </div>
          </div>

          {/* Right column: Title + Tabs + Content */}
          <div className="flex-1 min-w-0">
            {/* Mobile cover */}
            <div className="lg:hidden flex gap-4 mb-4">
              <div className="flex-shrink-0">
                {book.coverImage ? (
                  <img src={book.coverImage} alt={book.title}
                    className="w-24 h-36 rounded-xl shadow-2xl border-2 object-cover"
                    style={{ borderColor: style.accent }} />
                ) : book.pdfPage ? (
                  <PdfPageCover pageNumber={book.pdfPage}
                    className="w-24 h-36 rounded-xl shadow-2xl border-2"
                    style={{ borderColor: style.accent }} />
                ) : (
                  <div style={{ background: book.coverColors.bg, color: book.coverColors.text, borderColor: book.coverColors.accent }}
                    className="w-24 h-36 rounded-xl shadow-2xl border-2 flex flex-col items-center justify-center text-center p-2">
                    <span className="text-2xl mb-1">📖</span>
                    <span className="font-heading font-bold text-[10px] leading-tight">{book.title}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="font-heading text-lg font-bold leading-tight" style={{ color: style.text }}>{book.title}</h1>
                <p className="text-xs mt-0.5" style={{ color: style.subtext }}>{book.author} · {formatYear(book.year)}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: style.accent + "22", color: style.accent }}>{book.genre}</span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: style.accent + "11", color: style.subtext }}>{book.level}</span>
                </div>
              </div>
            </div>

            {/* Desktop title */}
            <div className="hidden lg:block mb-4">
              <h1 className="font-heading text-2xl font-bold leading-tight" style={{ color: style.text }}>{book.title}</h1>
              <p className="text-sm mt-0.5" style={{ color: style.subtext }}>{book.author} · {formatYear(book.year)}</p>
            </div>

            {/* Tab navigation — onglets principaux + menu « Plus » */}
            <div className="sticky top-[60px] z-20 mb-4">
              <div className="flex items-center gap-2 py-2.5 px-3 rounded-2xl shadow-md backdrop-blur-md"
                style={{ background: style.panel, border: `1px solid ${style.accent}33` }}>
                {primarySections.map(s => {
                  const Icon = s.icon;
                  const isActive = activeSection === s.id;
                  return (
                    <button key={s.id} onClick={() => setActiveSection(s.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition hover:scale-105 whitespace-nowrap"
                      style={{
                        background: isActive ? style.accent : style.accent + "12",
                        color: isActive ? style.bg : style.accent,
                        border: `1px solid ${style.accent}33`,
                      }}>
                      <Icon className="w-3.5 h-3.5 shrink-0" /> {s.label}
                    </button>
                  );
                })}

                {/* Menu « Plus » — options secondaires */}
                <div className="relative ml-auto">
                  <button
                    onClick={() => setMoreOpen(o => !o)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition hover:scale-105 whitespace-nowrap"
                    style={{
                      background: moreSections.some(s => s.id === activeSection) ? style.accent : style.accent + "12",
                      color: moreSections.some(s => s.id === activeSection) ? style.bg : style.accent,
                      border: `1px solid ${style.accent}33`,
                    }}>
                    <MoreHorizontal className="w-3.5 h-3.5 shrink-0" />
                    {moreSections.find(s => s.id === activeSection)?.label || "Plus"}
                  </button>
                  <AnimatePresence>
                    {moreOpen && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setMoreOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.97 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 z-40 min-w-[220px] rounded-2xl shadow-2xl py-1.5"
                          style={{ background: style.panel, border: `1px solid ${style.accent}33` }}>
                          {moreSections.map(s => {
                            const Icon = s.icon;
                            const isActive = activeSection === s.id;
                            return (
                              <button
                                key={s.id}
                                onClick={() => { setActiveSection(s.id); setMoreOpen(false); }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-bold transition hover:scale-[1.02]"
                                style={{
                                  background: isActive ? style.accent + "18" : "transparent",
                                  color: isActive ? style.accent : style.text,
                                }}>
                                <Icon className="w-4 h-4 shrink-0" style={{ color: style.accent }} />
                                <span className="flex-1">{s.label}</span>
                                {isActive && <Check className="w-3.5 h-3.5" style={{ color: style.accent }} />}
                              </button>
                            );
                          })}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Content area */}
            <div className="pb-12">
              {/* ── SOMMAIRE ── */}
              {activeSection === "sommaire" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="flex items-center gap-2 font-heading font-bold text-lg" style={{ color: style.text }}>
                      <BookOpen className="w-5 h-5" style={{ color: style.accent }} /> Sommaire
                    </h2>
                    {(merged.simplifiedSummary || loadingBatch1) && (
                      <button onClick={() => setSimplified(!simplified)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105"
                        style={{ background: simplified ? style.accent : style.accent + "22", color: simplified ? style.bg : style.accent }}>
                        <Sparkles className="w-3.5 h-3.5" />
                        {simplified ? "Version standard" : "🇫🇷 Français simplifié"}
                      </button>
                    )}
                  </div>

                  {loadingBatch1 && !content ? (
                    <LoadingSpinner accent={style.accent} label="Génération du résumé enrichi…" />
                  ) : error ? (
                    <ErrorBlock accent={style.accent} onRegenerate={regenerate} />
                  ) : (
                    <>
                      {/* Avertissement si le lot 1 a échoué */}
                      {content?.batch1Done === false && (
                        <div className="rounded-2xl p-3 mb-4 flex items-center gap-2" style={{ background: "#FEF3C7", border: "1px solid #FCD34D" }}>
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                          <p className="text-xs text-amber-700 font-body">Le résumé enrichi n'a pas pu être généré — affichage du résumé de base. Clique sur « Actualiser » pour réessayer.</p>
                        </div>
                      )}
                      {/* Enriched summary */}
                      <p className="text-sm lg:text-base leading-relaxed font-body mb-4" style={{ color: style.text }}>
                        {simplified && merged.simplifiedSummary
                          ? merged.simplifiedSummary
                          : renderSummaryWithNotions(merged.enrichedSummary, merged.keyNotions, setActiveNotion)}
                      </p>

                      {/* Context */}
                      {merged.context && !simplified && (
                        <div className="rounded-2xl p-4 mb-4" style={{ background: style.accent + "0A", borderLeft: `3px solid ${style.accent}` }}>
                          <p className="text-[11px] font-bold uppercase tracking-wide mb-1.5" style={{ color: style.accent }}>Contexte historique & littéraire</p>
                          <p className="text-sm font-body leading-relaxed" style={{ color: style.subtext }}>{merged.context}</p>
                        </div>
                      )}

                      {/* Plot parts */}
                      {!simplified && merged.plotParts.length > 0 && (
                        <div className="mb-4">
                          <p className="text-[11px] font-bold uppercase tracking-wide mb-2" style={{ color: style.subtext }}>Grandes parties de l'œuvre</p>
                          <div className="space-y-2">
                            {merged.plotParts.map((part, i) => (
                              <div key={i} className="rounded-xl p-3" style={{ background: style.accent + "08" }}>
                                <p className="font-heading font-bold text-sm mb-1 inline-block rounded px-1" style={{ color: style.text, background: "linear-gradient(180deg, transparent 55%, #FDE68A 55%)", textDecoration: "underline", textDecorationColor: style.accent + "66", textUnderlineOffset: "3px" }}>{i + 1}. {part.title}</p>
                                <p className="text-xs font-body leading-relaxed" style={{ color: style.subtext }}>{part.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Key notions */}
                      {merged.keyNotions.length > 0 && (
                        <div className="pt-3" style={{ borderTop: `1px solid ${style.accent}22` }}>
                          <p className="text-xs font-bold mb-2" style={{ color: style.subtext }}>Notions clés :</p>
                          <div className="flex gap-2 flex-wrap">
                            {merged.keyNotions.map((n, i) => (
                              <button key={i} onClick={() => setActiveNotion(n)}
                                className="text-xs px-3 py-1.5 rounded-lg font-semibold transition hover:scale-105"
                                style={{ background: style.accent + "22", color: style.accent, border: `1px solid ${style.accent}44` }}>
                                {n.term}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CTA — Lire le résumé en BD (accès depuis le sommaire) */}
                      <div className="pt-4 mt-2" style={{ borderTop: `1px solid ${style.accent}22` }}>
                        <button
                          onClick={() => setActiveSection("bd")}
                          className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl font-bold text-sm shadow-lg transition hover:scale-[1.02]"
                          style={{ background: `linear-gradient(135deg, ${style.accent}, ${style.accent}cc)`, color: style.bg }}
                        >
                          <span className="text-lg">📖</span>
                          Lire le résumé en BD
                        </button>
                        <p className="text-[11px] text-center mt-2 font-body" style={{ color: style.subtext }}>
                          Une version illustrée en bande dessinée pour réviser visuellement l'œuvre
                        </p>
                      </div>
                    </>
                  )}
                </motion.section>
              )}

              {/* ── GÉNÉRALITÉ ── */}
              {activeSection === "generalite" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg space-y-4"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg" style={{ color: style.text }}>
                    <Info className="w-5 h-5" style={{ color: style.accent }} /> Généralité
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl p-4" style={{ background: style.accent + "11" }}>
                      <p className="text-xs font-bold mb-1" style={{ color: style.subtext }}>Auteur</p>
                      <p className="text-sm font-heading font-bold" style={{ color: style.text }}>{book.author}</p>
                    </div>
                    <div className="rounded-2xl p-4" style={{ background: style.accent + "11" }}>
                      <p className="text-xs font-bold mb-1" style={{ color: style.subtext }}>Année</p>
                      <p className="text-sm font-heading font-bold" style={{ color: style.text }}>{book.year}</p>
                    </div>
                    <div className="rounded-2xl p-4" style={{ background: style.accent + "11" }}>
                      <p className="text-xs font-bold mb-1" style={{ color: style.subtext }}>Genre</p>
                      <p className="text-sm font-heading font-bold" style={{ color: style.text }}>{book.genre}</p>
                    </div>
                    <div className="rounded-2xl p-4" style={{ background: style.accent + "11" }}>
                      <p className="text-xs font-bold mb-1" style={{ color: style.subtext }}>Niveau</p>
                      <p className="text-sm font-heading font-bold" style={{ color: style.text }}>{book.level} · {book.examLevel}</p>
                    </div>
                  </div>
                  {book.objetEtude && (
                    <div className="rounded-2xl p-4" style={{ background: style.accent + "11" }}>
                      <p className="text-xs font-bold mb-1" style={{ color: style.subtext }}>Objet d'étude</p>
                      <p className="text-sm font-body" style={{ color: style.text }}>{book.objetEtude}</p>
                    </div>
                  )}
                  {book.keyThemes?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold mb-2" style={{ color: style.subtext }}>Thèmes clés</p>
                      <div className="flex gap-1.5 flex-wrap">
                        {book.keyThemes.map((theme, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-lg font-body" style={{ background: style.accent + "11", color: style.subtext }}># {theme}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.section>
              )}

              {/* ── FRISE CHRONOLOGIQUE ── */}
              {activeSection === "frise" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-2" style={{ color: style.text }}>
                    <Clock className="w-5 h-5" style={{ color: style.accent }} /> Frise chronologique
                  </h2>
                  <p className="text-xs mb-4 font-body italic" style={{ color: style.subtext }}>
                    Clique sur chaque événement pour voir le détail
                  </p>
                  {merged.timeline.length > 0 ? (
                    <AdvancedTimeline events={merged.timeline} />
                  ) : (
                    <LoadingSpinner accent={style.accent} label="Préparation de la frise chronologique…" />
                  )}
                </motion.section>
              )}

              {/* ── PERSONNAGES ── */}
              {activeSection === "personnages" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    <Users className="w-5 h-5" style={{ color: style.accent }} /> Personnages
                  </h2>
                  <CharacterGrid
                    characters={merged.characters}
                    accent={style.accent}
                    style={style}
                    loading={loadingBatch1 && !merged.characters.length}
                    onRegenerate={regenerate}
                  />
                </motion.section>
              )}

              {/* ── CITATIONS ── */}
              {activeSection === "citations" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    <Quote className="w-5 h-5" style={{ color: style.accent }} /> Citations
                  </h2>
                  {batch2Loading ? (
                    <LoadingSpinner accent={style.accent} label="Sélection des citations emblématiques…" />
                  ) : merged.citations.length > 0 ? (
                    <div className="space-y-3">
                      {merged.citations.map((c, i) => (
                        <div key={i} className="rounded-2xl p-4 border-l-4" style={{ background: style.accent + "11", borderColor: style.accent }}>
                          <p className="text-sm italic font-body leading-relaxed" style={{ color: style.text }}>« {c.text} »</p>
                          <p className="text-xs mt-2 font-bold" style={{ color: style.accent }}>— {c.character} · {c.source}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ErrorBlock accent={style.accent} onRegenerate={regenerate} />
                  )}
                </motion.section>
              )}

              {/* ── THÈMES ── */}
              {activeSection === "themes" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    <Layers className="w-5 h-5" style={{ color: style.accent }} /> Analyse des thèmes
                  </h2>
                  <ThemesAnalysis themes={merged.themes} accent={style.accent} loading={batch2Loading} onRegenerate={regenerate} />
                </motion.section>
              )}

              {/* ── QUIZ ── */}
              {activeSection === "quiz" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    <Award className="w-5 h-5" style={{ color: style.accent }} /> Quiz
                  </h2>
                  {batch2Loading && !merged.quiz ? (
                    <LoadingSpinner accent={style.accent} label="Création du quiz…" />
                  ) : merged.quiz?.questions?.length ? (
                    <QuizGame quiz={merged.quiz} onBack={() => setActiveSection("sommaire")} />
                  ) : (
                    <ErrorBlock accent={style.accent} onRegenerate={regenerate} />
                  )}
                </motion.section>
              )}

              {/* ── QUESTIONS DE RÉVISION ── */}
              {activeSection === "questions" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <RevisionQuestions book={book} accent={style.accent} />
                </motion.section>
              )}

              {/* ── SUJETS DE DISSERTATION (Lycée only) ── */}
              {activeSection === "sujets" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <EssayTopicsSection
                    essayTopics={merged.essayTopics}
                    book={book}
                    accent={style.accent}
                    style={style}
                    loading={loadingBatch2 && !merged.essayTopics.length}
                  />
                </motion.section>
              )}

              {/* ── RÉSUMÉ BD ── */}
              {activeSection === "bd" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <BDSummary book={book} accent={style.accent} style={style} timeline={merged.timeline} />
                </motion.section>
              )}

              {/* ── CARNET DE LECTURE ── */}
              {activeSection === "carnet" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg scroll-mt-[140px]"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    📓 Mon Carnet de Lecture
                  </h2>
                  <CarnetLectureStudio book={{ ...book, ...merged }} accent={style.accent} style={style} />
                </motion.section>
              )}

              {/* ── LECTURE PDF ── */}
              {activeSection === "lecture" && (
                <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl p-5 lg:p-6 shadow-lg"
                  style={{ background: style.panel, border: `1px solid ${style.accent}22` }}>
                  <h2 className="flex items-center gap-2 font-heading font-bold text-lg mb-4" style={{ color: style.text }}>
                    <FileText className="w-5 h-5" style={{ color: style.accent }} /> Lecteur & Annotations
                  </h2>
                  <BookPdfReader book={book} accent={style.accent} style={style} />
                </motion.section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notion bubble popup */}
      <AnimatePresence>
        {activeNotion && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40" onClick={() => setActiveNotion(null)}>
            <motion.div initial={{ scale: 0.7, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.7, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="relative bg-white rounded-3xl shadow-2xl p-5 max-w-md w-full border-2" style={{ borderColor: style.accent + "55" }}
              onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setActiveNotion(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full transition hover:opacity-70" style={{ background: style.accent + "15", color: style.accent }}>
                <X className="w-4 h-4" />
              </button>
              <h4 className="font-heading font-bold text-base mb-2" style={{ color: style.text }}>{activeNotion.term}</h4>
              <p className="text-sm font-body leading-relaxed" style={{ color: style.subtext }}>{activeNotion.definition}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus timer — floating companion, stays inside the book page */}
      <BookFocusTimer accent={style.accent} style={style} />

      {/* Tuteur IA — contexte verrouillé sur cette œuvre */}
      <OeuvreTutorLauncher book={book} position="bottom-5 right-20" />
    </div>
  );
}

// ── Export HTML ──
function buildExportHTML(book, merged) {
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  const charactersHTML = (merged.characters || []).map(c =>
    `<div style="background:#F8F5F0;border-left:4px solid #1E3A8A;border-radius:8px;padding:12px 16px;margin-bottom:10px;">
      <div style="font-weight:700;color:#1A2332;font-size:14px;">${c.emoji || "👤"} ${c.name} — <span style="color:#1E3A8A;font-size:12px;">${c.role}</span></div>
      <div style="color:#334155;font-size:13px;margin-top:4px;">${c.description}</div>
    </div>`
  ).join("");

  const timelineHTML = (merged.timeline || []).map((ev, i) =>
    `<div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:14px;">
      <div style="background:#1E3A8A;color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0;">${i + 1}</div>
      <div style="background:#F8F5F0;border-left:4px solid #1E3A8A;border-radius:8px;padding:8px 12px;flex:1;">
        <div style="font-weight:700;color:#1A2332;font-size:14px;">${ev.emoji} ${ev.label} <span style="color:#1E3A8A;font-size:11px;font-weight:400;">[${ev.chapter}]</span></div>
        <div style="color:#1E3A8A;font-size:11px;font-style:italic;margin-top:2px;">${ev.character} → ${ev.action}</div>
        <div style="color:#334155;font-size:12px;margin-top:3px;">${ev.description}</div>
      </div>
    </div>`
  ).join("");

  const notionsHTML = (merged.keyNotions || []).map(n =>
    `<div style="background:#FAFBFC;border-left:4px solid #0F766E;border-radius:8px;padding:10px 14px;margin-bottom:8px;">
      <div style="font-weight:700;color:#0F766E;font-size:13px;">${n.term}</div>
      <div style="color:#334155;font-size:12px;margin-top:3px;">${n.definition}</div>
    </div>`
  ).join("");

  const citationsHTML = (merged.citations || []).map(c =>
    `<div style="background:#FAFBFC;border-left:4px solid #9F1239;border-radius:8px;padding:10px 14px;margin-bottom:8px;">
      <div style="font-style:italic;color:#1A2332;font-size:13px;">« ${c.text} »</div>
      <div style="font-weight:700;color:#9F1239;font-size:11px;margin-top:4px;">— ${c.character} · ${c.source}</div>
    </div>`
  ).join("");

  const themesHTML = (merged.themes || []).map(t =>
    `<div style="background:#FAFBFC;border-left:4px solid #7C3AED;border-radius:8px;padding:10px 14px;margin-bottom:8px;">
      <div style="font-weight:700;color:#7C3AED;font-size:13px;">${t.title}</div>
      <div style="color:#334155;font-size:12px;margin-top:3px;">${t.analysis}</div>
    </div>`
  ).join("");

  const plotPartsHTML = (merged.plotParts || []).map((p, i) =>
    `<div style="background:#F8F5F0;border-radius:8px;padding:10px 14px;margin-bottom:8px;">
      <div style="font-weight:700;color:#1E3A8A;font-size:13px;">${i + 1}. ${p.title}</div>
      <div style="color:#334155;font-size:12px;margin-top:3px;">${p.content}</div>
    </div>`
  ).join("");

  const themesTagsHTML = (book.keyThemes || []).map(t =>
    `<span style="display:inline-block;background:#1E3A8A15;color:#1E3A8A;padding:3px 10px;border-radius:20px;font-size:11px;margin-right:4px;margin-bottom:4px;"># ${t}</span>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${book.title} — Fiche complète</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:'Georgia','Segoe UI',Arial,sans-serif; background:#F8F5F0; color:#1A2332; }
.header { background:linear-gradient(135deg,#1E3A8A,#0F766E); padding:36px; color:white; }
.header h1 { font-size:26px; font-weight:800; }
.header .meta { font-size:13px; opacity:0.85; margin-top:4px; }
.badge { display:inline-block; background:rgba(255,255,255,0.2); padding:3px 10px; border-radius:20px; font-size:11px; font-weight:600; margin-right:6px; margin-bottom:4px; }
.container { max-width:800px; margin:0 auto; padding:24px; }
.section { background:white; border-radius:14px; padding:20px; margin-bottom:18px; box-shadow:0 2px 10px rgba(30,58,138,0.07); }
.section-title { font-size:16px; font-weight:800; color:#1A2332; margin-bottom:12px; border-bottom:2px solid #E2E8F0; padding-bottom:8px; }
.summary { font-size:14px; color:#334155; line-height:1.7; }
.footer { text-align:center; padding:20px; font-size:11px; color:#9CA3AF; }
@media print { body { background:white; } .section { box-shadow:none; border:1px solid #E5E7EB; } }
</style>
</head>
<body>
<div class="header">
  <div class="badge">Œuvre au programme</div>
  <div class="badge">${book.level} · ${book.examLevel}</div>
  <div class="badge">${book.genre}</div>
  <h1>${book.title}</h1>
  <p class="meta">${book.author} · ${book.year} · ${today}</p>
</div>
<div class="container">
  <div class="section"><div class="section-title">Sommaire</div><p class="summary">${merged.enrichedSummary || book.summary}</p><div style="margin-top:12px;">${themesTagsHTML}</div></div>
  ${merged.context ? `<div class="section"><div class="section-title">Contexte</div><p class="summary">${merged.context}</p></div>` : ""}
  ${plotPartsHTML ? `<div class="section"><div class="section-title">Parties de l'œuvre</div>${plotPartsHTML}</div>` : ""}
  <div class="section"><div class="section-title">Notions clés</div>${notionsHTML}</div>
  <div class="section"><div class="section-title">Frise chronologique</div>${timelineHTML}</div>
  <div class="section"><div class="section-title">Personnages principaux</div>${charactersHTML}</div>
  <div class="section"><div class="section-title">Citations</div>${citationsHTML}</div>
  ${themesHTML ? `<div class="section"><div class="section-title">Analyse des thèmes</div>${themesHTML}</div>` : ""}
</div>
<div class="footer">Fiche complète générée par Prête-moi ton Cerveau — Œuvres au Programme</div>
</body>
</html>`;
}