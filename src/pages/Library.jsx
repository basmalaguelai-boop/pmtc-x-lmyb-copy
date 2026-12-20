import { useState, useMemo, useEffect } from "react";
import { BookOpen, Plus, ChevronDown, FileText, X, ExternalLink, Bot, PenLine, Layers, Search, Loader2, Sparkles, Check } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import UploadDocumentForm from "@/components/library/UploadDocumentForm";
import { useCurriculum } from "@/hooks/useCurriculum";
import { getChapterFile, getChapterFiles } from "@/lib/chapterFiles";
import PdfAnnotator from "@/components/library/PdfAnnotator";
import NoSheetPanel from "@/components/library/NoSheetPanel";
import ModeleFicheViewer from "@/components/library/ModeleFicheViewer";
import { getSubjectModel } from "@/lib/subjectModels";
import SheetViewer from "@/components/library/SheetViewer";
import FlashcardsViewer from "@/components/library/FlashcardsViewer";
import GeneratedSheetViewer from "@/components/library/GeneratedSheetViewer";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useSheetGeneration, startGeneration, startBatchGeneration, clearSheetState, getSavedSheet, consumePendingOpen } from "@/lib/sheetGeneration";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useLanguage } from "@/lib/LanguageContext";

function getAllChapterCards(CHAPTERS) {
  const cards = [];
  Object.entries(CHAPTERS).forEach(([subject, levelMap]) => {
    Object.entries(levelMap).forEach(([level, chapters]) => {
      chapters.forEach((chapter) => cards.push({ subject, level, chapter }));
    });
  });
  return cards;
}

export default function Library() {
  const { t } = useLanguage();
  const { LEVELS, CHAPTERS, SUBJECT_SOLID, LEVEL_COLORS, getSubjectsForLevel } = useCurriculum();
  const ALL_CARDS = useMemo(() => getAllChapterCards(CHAPTERS), [CHAPTERS]);
  const ALL_SUBJECTS = useMemo(() => [...new Set(Object.keys(CHAPTERS))], [CHAPTERS]);
  const location = useLocation();
  const [selectedSubject, setSelectedSubject] = useState(location.state?.subject || "");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [openFile, setOpenFile] = useState(null);
  const [annotatingFile, setAnnotatingFile] = useState(null);
  const [flashcardsData, setFlashcardsData] = useState(null);
  const [generatingFlashcards, setGeneratingFlashcards] = useState(null);
  const [noSheetCard, setNoSheetCard] = useState(null);
  const [modeleCard, setModeleCard] = useState(null);
  const [sheetViewerData, setSheetViewerData] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchMatches, setSearchMatches] = useState(null);
  const [showGeneratedSheet, setShowGeneratedSheet] = useState(false);
  const [viewerData, setViewerData] = useState(null);
  const [sheetTab, setSheetTab] = useState("fiche");
  const [savedVersion, setSavedVersion] = useState(0);
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedCards, setSelectedCards] = useState(new Set());
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [dbDocs, setDbDocs] = useState({});
  const navigate = useNavigate();

  // ── Fetch ALL approved Documents from DB ──
  // Ensures uploaded fiches/modèles are visible even if not in the static CHAPTER_FILES map.
  // No restrictive filter: any approved doc with a file_url is shown.
  useEffect(() => {
    let cancelled = false;
    base44.entities.Document.list(200)
      .then((docs) => {
        if (cancelled) return;
        const map = {};
        (docs || []).forEach((d) => {
          // Affiche TOUT document ayant un fichier, approved ou pending (pour transparence)
          if (d.file_url && d.subject && d.level && d.chapter) {
            const key = `${d.subject}|${d.level}|${d.chapter}`.toLowerCase().trim();
            // Garde le document approved en priorité, sinon le premier trouvé
            if (!map[key] || (d.status === "approved" && map[key].status !== "approved")) {
              map[key] = d;
            }
          }
        });
        setDbDocs(map);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Résout l'URL du fichier pour une carte: DB d'abord, puis map statique
  function resolveFileUrl(card) {
    const key = `${card.subject}|${card.level}|${card.chapter}`.toLowerCase().trim();
    const dbDoc = dbDocs[key];
    if (dbDoc?.file_url) return dbDoc.file_url;
    return getChapterFile(card.subject, card.level, card.chapter);
  }

  // Background sheet generation state (survives navigation — module-level singleton)
  const sheetGen = useSheetGeneration();

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchMatches(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const chapterList = ALL_CARDS.map((c, i) => `${i}|${c.subject}|${c.level}|${c.chapter}`);
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `Voici la liste des chapitres (numero|matiere|niveau|chapitre):\n${chapterList.join("\n")}\n\nL'eleve cherche: "${searchQuery}"\nRetourne les numeros des chapitres correspondant semantiquement (synonymes, fautes d'orthographe, approximations acceptees). Tableau vide si aucun ne correspond.`,
          response_json_schema: { type: "object", properties: { matches: { type: "array", items: { type: "number" } } } },
        });
        setSearchMatches(result?.matches || []);
      } catch {
        setSearchMatches([]);
      }
      setSearchLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auto-open generated sheet viewer when generation completes.
  // Capture data in LOCAL state so the viewer stays open even if the
  // module-level singleton state is cleared later (no more 0.2s disappearance).
  useEffect(() => {
    const pending = consumePendingOpen();
    if (pending) {
      setViewerData({ card: pending.card, data: pending.data });
      setShowGeneratedSheet(true);
    }
  }, [sheetGen]);

  // Fill the open viewer with generated content as soon as the background
  // generation for its card completes (turns the loading state into the full sheet).
  useEffect(() => {
    if (!showGeneratedSheet || !viewerData || viewerData.data) return;
    const done = sheetGen.find(q =>
      q.card.subject === viewerData.card.subject &&
      q.card.level === viewerData.card.level &&
      q.card.chapter === viewerData.card.chapter &&
      q.status === "done"
    );
    if (done) setViewerData({ card: viewerData.card, data: done.data });
  }, [sheetGen, showGeneratedSheet, viewerData]);

  // Check which chapters have saved sheets (for badge display)
  const savedChapters = useMemo(() => {
    const set = new Set();
    ALL_CARDS.forEach((card) => {
      if (getSavedSheet(card)) set.add(`${card.subject}|${card.level}|${card.chapter}`);
    });
    return set;
  }, [savedVersion]);

  async function generateFlashcards(card, fileUrl, e) {
    e.stopPropagation();
    const key = `${card.subject}_${card.level}_${card.chapter}`;
    setGeneratingFlashcards(key);

    const cached = localStorage.getItem(`flashcards_${key}`);
    if (cached) {
      setFlashcardsData({ cards: JSON.parse(cached), title: card.chapter });
      setGeneratingFlashcards(null);
      return;
    }

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un expert pédagogique. Crée 12 flashcards interactives pour réviser ce chapitre : "${card.chapter}" (${card.subject} - ${card.level}).
${fileUrl ? "Le document de cours est disponible mais concentre-toi sur les concepts clés du chapitre." : ""}

Règles :
- Mix de définitions, formules, questions conceptuelles et applications pratiques
- Face avant (question) : courte et précise
- Face arrière (réponse) : concise, mémorable
- Catégorie : "Définition", "Formule", "Application", "Concept"

Réponds UNIQUEMENT en JSON :`,
      response_json_schema: {
        type: "object",
        properties: {
          cards: {
            type: "array",
            items: {
              type: "object",
              properties: {
                front: { type: "string" },
                back: { type: "string" },
                category: { type: "string" },
              },
            },
          },
        },
      },
      ...(fileUrl ? { file_urls: [fileUrl] } : {}),
    });

    const cards = result?.cards || [];
    if (cards.length) localStorage.setItem(`flashcards_${key}`, JSON.stringify(cards));
    setFlashcardsData({ cards, title: card.chapter });
    setGeneratingFlashcards(null);
  }

  async function regenerateFlashcards(card, fileUrl) {
    const key = `${card.subject}_${card.level}_${card.chapter}`;
    localStorage.removeItem(`flashcards_${key}`);
    setGeneratingFlashcards(key);
    await generateFlashcards(card, fileUrl, { stopPropagation: () => {} });
  }

  // Cascade : les matières proposées dépendent du niveau choisi.
  // Sans niveau → toutes les matières ; avec niveau → uniquement celles enseignées.
  const availableSubjects = selectedLevel ? getSubjectsForLevel(selectedLevel) : ALL_SUBJECTS;

  const filtered = useMemo(() => {
    if (searchMatches !== null) {
      return ALL_CARDS.filter((_, i) => searchMatches.includes(i));
    }
    return ALL_CARDS.filter((c) => {
      const matchSubject = !selectedSubject || c.subject === selectedSubject;
      const matchLevel = !selectedLevel || c.level === selectedLevel;
      return matchSubject && matchLevel;
    });
  }, [selectedSubject, selectedLevel, searchMatches]);

  function openWithTutor(card, fileUrl) {
    sessionStorage.setItem("tutor_chapter", JSON.stringify({
      subject: card.subject,
      level: card.level,
      chapter: card.chapter,
      fileUrl,
    }));
    navigate("/tutor");
  }

  function handleCardClick(card, fileUrl) {
    if (fileUrl) {
      // Un chapitre peut avoir plusieurs documents : on les passe tous au lecteur
      const list = getChapterFiles(card.subject, card.level, card.chapter);
      const files = list.includes(fileUrl) ? list : [fileUrl];
      setSheetViewerData({ url: files[0], files, title: card.chapter, card });
    } else {
      // Open the choice viewer with both options available:
      //   • Le Modèle (template officiel)   • La Fiche Rédigée (générée par IA)
      // Default to the generated sheet; the user can switch via the top tabs.
      const saved = getSavedSheet(card);
      setViewerData({ card, data: saved || null });
      setSheetTab("fiche");
      setShowGeneratedSheet(true);
      if (!saved) startGeneration(card);
    }
  }

  // Non-blocking generation: close NoSheetPanel, fire background generation
  function handleGenerateInBackground(card) {
    startGeneration(card);
  }

  function handleCloseGeneratedSheet() {
    setShowGeneratedSheet(false);
    setViewerData(null);
    setSheetTab("fiche");
  }

  const grouped = useMemo(() => {
    const map = {};
    LEVELS.forEach((lvl) => {
      map[lvl] = [];
    });
    filtered.forEach((c) => {
      if (map[c.level]) map[c.level].push(c);
    });
    return Object.entries(map).filter(([, cards]) => cards.length > 0);
  }, [filtered]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-heading text-3xl font-bold text-gray-900">{t("page.library.title")}</h1>
              <p className="text-gray-500 text-sm mt-0.5">{t("page.library.subtitle")}</p>
            </div>
          </div>
          <Dialog open={showUpload} onOpenChange={setShowUpload}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 rounded-xl px-5">
                <Plus className="w-4 h-4" /> {t("page.library.addDoc")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{t("page.library.addDoc")}</DialogTitle>
              </DialogHeader>
              <UploadDocumentForm onSuccess={() => setShowUpload(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* AI Semantic Search bar */}
        <div className="mb-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("page.library.searchPlaceholder")}
            className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 border-gray-100 bg-white text-sm font-medium focus:outline-none focus:border-violet-400 transition shadow-sm"
          />
          {searchLoading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-violet-400 animate-spin" />}
          {searchQuery && !searchLoading && (
            <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
              <X className="w-4 h-4" />
            </button>
          )}
          {searchMatches !== null && !searchLoading && (
            <p className="text-xs text-violet-600 mt-2 font-medium">
              {searchMatches.length} {t("page.library.results")}{searchMatches.length === 0 && ` ${t("page.library.noResults")}`}
            </p>
          )}
        </div>

        {/* Filters — Niveau d'abord, puis Matière (cascade : le niveau filtre les matières) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-10 flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">{t("page.library.level")}</label>
            <div className="relative">
              <select
                value={selectedLevel}
                onChange={(e) => {
                  const newLevel = e.target.value;
                  setSelectedLevel(newLevel);
                  // Cascade : réinitialise la matière si elle n'est plus enseignée au nouveau niveau
                  const valid = newLevel ? getSubjectsForLevel(newLevel) : ALL_SUBJECTS;
                  if (selectedSubject && !valid.includes(selectedSubject)) {
                    setSelectedSubject("");
                  }
                }}
                className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl border-2 border-gray-100 bg-gray-50 text-sm font-semibold text-gray-700 focus:outline-none focus:border-indigo-400 cursor-pointer transition-colors hover:border-gray-200"
              >
                <option value="">{t("page.library.allLevels")}</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">{t("page.library.subject")}</label>
            <div className="relative">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl border-2 border-gray-100 bg-gray-50 text-sm font-semibold text-gray-700 focus:outline-none focus:border-indigo-400 cursor-pointer transition-colors hover:border-gray-200"
              >
                <option value="">{t("page.library.allSubjects")}</option>
                {availableSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {(selectedSubject || selectedLevel) && (
            <button
              onClick={() => {
                setSelectedSubject("");
                setSelectedLevel("");
              }}
              className="self-end mb-0.5 px-5 py-3 rounded-xl border-2 border-gray-100 bg-gray-50 text-sm text-gray-500 hover:text-gray-700 hover:border-gray-200 transition font-semibold"
            >
              {t("page.library.reset")}
            </button>
          )}

          <button
            onClick={() => { setMultiSelect(!multiSelect); setSelectedCards(new Set()); }}
            className={`self-end mb-0.5 px-4 py-3 rounded-xl text-sm font-semibold transition border-2 ${multiSelect ? "bg-violet-600 text-white border-violet-600" : "border-gray-100 bg-gray-50 text-gray-500 hover:text-gray-700 hover:border-gray-200"}`}
          >
            {multiSelect ? t("page.library.multiSelectActive") : t("page.library.multiSelect")}
          </button>

          <span className="self-end mb-1 ml-auto text-sm text-gray-400 font-medium whitespace-nowrap">
            {filtered.length} chapitre{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Grouped chapters */}
        {grouped.length === 0 ? (
          <div className="text-center py-28">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-medium text-lg">{t("page.library.noChapters")}</p>
          </div>
        ) : (
          <div className="space-y-12">
            {grouped.map(([level, cards]) => {
              const lvl = LEVEL_COLORS[level] || { dot: "bg-gray-300", label: "bg-gray-100 text-gray-600 border-gray-200" };
              return (
                <div key={level}>
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border font-bold text-sm ${lvl.label}`}>
                      <span className={`w-2 h-2 rounded-full ${lvl.dot}`} />
                      {level}
                    </div>
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-xs text-gray-400 font-medium">{cards.length} chapitre{cards.length > 1 ? "s" : ""}</span>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {cards.map((card, i) => {
                       const subj = SUBJECT_SOLID[card.subject] || { bg: "bg-gray-400", light: "bg-gray-50", border: "border-gray-200", text: "text-gray-700", emoji: "📄" };
                       const fileUrl = resolveFileUrl(card);
                       const hasModel = !!getSubjectModel(card.subject);
                       return (
                        <div
                          key={i}
                          onClick={() => {
                            if (multiSelect) {
                              const key = `${card.subject}|${card.level}|${card.chapter}`;
                              setSelectedCards(prev => {
                                const n = new Set(prev);
                                if (n.has(key)) n.delete(key); else n.add(key);
                                return n;
                              });
                            } else {
                              handleCardClick(card, fileUrl);
                            }
                          }}
                          className={`bg-white rounded-2xl border-2 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer relative ${multiSelect && selectedCards.has(`${card.subject}|${card.level}|${card.chapter}`) ? "border-violet-500 ring-2 ring-violet-200" : "border-gray-100"}`}
                        >
                          {multiSelect && (
                            <div className="absolute top-3 right-3 z-10">
                              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition ${selectedCards.has(`${card.subject}|${card.level}|${card.chapter}`) ? "bg-violet-600 border-violet-600 text-white" : "bg-white border-gray-300"}`}>
                                {selectedCards.has(`${card.subject}|${card.level}|${card.chapter}`) && <Check className="w-4 h-4" />}
                              </div>
                            </div>
                          )}
                          <div className={`${subj.light} border-b ${subj.border} px-5 py-3.5 flex items-center justify-between gap-3`}>
                            <div className="flex items-center gap-3">
                              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0 overflow-hidden ${subj.icon ? "bg-white border-2 " + subj.border : subj.bg}`}>
                                {subj.icon ? (
                                  <img src={subj.icon} alt={card.subject} className="w-full h-full object-contain p-1" draggable={false} />
                                ) : (
                                  <span>{subj.emoji}</span>
                                )}
                              </div>
                              <span className={`text-xs font-bold ${subj.text} uppercase tracking-wide`}>{card.subject}</span>
                            </div>
                            <div className="flex items-center gap-1 flex-wrap justify-end">
                              {hasModel && (
                                <span className="text-xs font-semibold text-violet-600 bg-violet-100 border border-violet-200 px-2 py-0.5 rounded-full shrink-0">{t("page.library.model")}</span>
                              )}
                              {fileUrl ? (
                                <span className="text-xs font-semibold text-amber-600 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">{t("page.library.sheet")}</span>
                              ) : savedChapters.has(`${card.subject}|${card.level}|${card.chapter}`) ? (
                                <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">{t("page.library.saved")}</span>
                              ) : (
                                <span className="text-xs font-semibold text-gray-400 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full shrink-0">{t("page.library.toCreate")}</span>
                              )}
                            </div>
                          </div>

                          <div className="p-6">
                            <p className="text-base font-bold text-gray-800 leading-snug">{card.chapter}</p>
                            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" />
                              {fileUrl ? t("page.library.clickToOpen") : savedChapters.has(`${card.subject}|${card.level}|${card.chapter}`) ? t("page.library.clickToView") : t("page.library.clickToDiscover")}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Flashcards Modal */}
      {flashcardsData && (
        <FlashcardsViewer
          cards={flashcardsData.cards}
          title={flashcardsData.title}
          onClose={() => setFlashcardsData(null)}
          onRegenerate={() => {
            const card = ALL_CARDS.find((c) => c.chapter === flashcardsData.title);
            if (card) {
              const fileUrl = resolveFileUrl(card);
              regenerateFlashcards(card, fileUrl);
            }
          }}
          generating={!!generatingFlashcards}
        />
      )}

      {/* PDF Annotator Modal */}
      {annotatingFile && (
        <PdfAnnotator fileUrl={annotatingFile.url} title={annotatingFile.title} chapterKey={annotatingFile.key} onClose={() => setAnnotatingFile(null)} />
      )}

      {/* Sheet Viewer (fiche disponible) */}
      {sheetViewerData && (
        <SheetViewer
          file={sheetViewerData}
          onClose={() => setSheetViewerData(null)}
          onAnnotate={(card, fileUrl) => {
            setSheetViewerData(null);
            setAnnotatingFile({
              url: fileUrl,
              title: card.chapter,
              key: `${card.subject}_${card.level}_${card.chapter}`.replace(/\s/g, "_"),
            });
          }}
          onFlashcards={(card, fileUrl) => {
            setSheetViewerData(null);
            toast.info("Génération des flashcards en cours… 🃏");
            generateFlashcards(card, fileUrl, { stopPropagation: () => {} });
          }}
        />
      )}

      {/* Modèle de fiche officiel (teacher-provided) */}
      {modeleCard && (
        <ModeleFicheViewer card={modeleCard} onClose={() => setModeleCard(null)} />
      )}

      {/* No Sheet Panel (pas de fiche, pas de modèle) */}
      {noSheetCard && (
        <NoSheetPanel
          card={noSheetCard}
          onClose={() => setNoSheetCard(null)}
          onTutor={(card) => {
            setNoSheetCard(null);
            openWithTutor(card, null);
          }}
          onGenerate={handleGenerateInBackground}
        />
      )}

      {/* Choice viewer — onglets pour basculer entre Modèle (template) et Fiche Rédigée (IA) */}
      {showGeneratedSheet && viewerData && (
        sheetTab === "modele" && getSubjectModel(viewerData.card.subject) ? (
          <ModeleFicheViewer
            card={viewerData.card}
            activeTab="modele"
            onTabChange={setSheetTab}
            hasModel
            onClose={handleCloseGeneratedSheet}
          />
        ) : (
          <GeneratedSheetViewer
            card={viewerData.card}
            data={viewerData.data}
            loading={!viewerData.data}
            activeTab="fiche"
            onTabChange={setSheetTab}
            hasModel={!!getSubjectModel(viewerData.card.subject)}
            onClose={handleCloseGeneratedSheet}
            onSaved={() => setSavedVersion((v) => v + 1)}
          />
        )
      )}

      {/* Batch generation floating bar */}
      {multiSelect && selectedCards.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border-2 border-violet-200 shadow-2xl">
          <span className="text-sm font-bold text-violet-700">{selectedCards.size} chapitre{selectedCards.size > 1 ? "s" : ""} sélectionné{selectedCards.size > 1 ? "s" : ""}</span>
          <button
            onClick={() => {
              const cards = ALL_CARDS.filter(c => selectedCards.has(`${c.subject}|${c.level}|${c.chapter}`));
              startBatchGeneration(cards);
              setMultiSelect(false);
              setSelectedCards(new Set());
              toast.info(`Génération de ${cards.length} fiche${cards.length > 1 ? "s" : ""} en arrière-plan… 🚀`);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:scale-105 transition"
          >
            {t("page.library.generateSheets")}
          </button>
          <button
            onClick={() => setShowClearConfirm(true)}
            className="px-3 py-2 rounded-xl bg-gray-100 text-gray-500 text-sm font-semibold hover:bg-gray-200 transition"
          >
            {t("page.library.clear")}
          </button>
        </div>
      )}

      {/* Confirmation — vider la sélection de chapitres */}
      <ConfirmDialog
        open={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={() => {
          setSelectedCards(new Set());
          setShowClearConfirm(false);
          toast.info("Sélection vidée.");
        }}
        title={t("page.library.clearConfirmTitle")}
        message={`Tu vas désélectionner les ${selectedCards.size} chapitre${selectedCards.size > 1 ? "s" : ""} actuellement cochés. Tu devras les re-sélectionner pour relancer une génération par lot.`}
        confirmLabel={t("page.library.clearConfirmBtn")}
        cancelLabel={t("page.library.keep")}
        variant="destructive"
      />

    </div>
  );
}