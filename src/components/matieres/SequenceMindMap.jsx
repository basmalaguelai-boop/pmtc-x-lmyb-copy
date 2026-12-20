import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { ArrowLeft, Volume2, VolumeX, BookMarked, X, Loader2, Plus, Move, ChevronDown, Lightbulb, Scroll, Wrench, BookOpen, DoorOpen, ZoomIn, ZoomOut, Brain, Expand, Minimize2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildSharedKey, readShared, writeShared } from "@/lib/sharedContent";
import { getMindMapData } from "@/lib/frenchMindMapData";
import AddNotionForm from "./AddNotionForm";
import RoughNotation from "@/components/library/fiche/RoughNotation";
import { WashiTape, DoodleUnderline } from "@/components/library/fiche/FicheDecor";

export const BRANCHES = [
  { key: "definition", label: "Définition conceptuelle", emoji: "💡", Icon: Lightbulb, color: "#8B5CF6", area: "top", align: "center" },
  { key: "context", label: "Contexte littéraire & historique", emoji: "📜", Icon: Scroll, color: "#EC4899", area: "left", align: "start" },
  { key: "tools", label: "Boîte à outils stylistiques", emoji: "🛠️", Icon: Wrench, color: "#F59E0B", area: "right", align: "end" },
  { key: "vocabulary", label: "Banque de vocabulaire", emoji: "📚", Icon: BookOpen, color: "#3B82F6", area: "bl", align: "start" },
  { key: "works", label: "Passerelle vers les œuvres", emoji: "📖", Icon: DoorOpen, color: "#10B981", area: "br", align: "end" },
];

export default function SequenceMindMap({ sequenceName, level, onBack, onBackToMatieres }) {
  const [expanded, setExpanded] = useState(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailContent, setDetailContent] = useState("");
  const [personalNotions, setPersonalNotions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedSubCat, setExpandedSubCat] = useState(null);
  const [zoom, setZoom] = useState(() => typeof window !== "undefined" && window.innerWidth < 768 ? 0.6 : 1);
  const [explanationCache, setExplanationCache] = useState({});
  const navigate = useNavigate();
  const data = getMindMapData(sequenceName);
  const speechTimerRef = useRef(null);
  const canvasRef = useRef(null);
  const popupDragControls = useDragControls();

  const deployedCount = allExpanded ? BRANCHES.length : expanded ? 1 : 0;

  function speak(text) {
    if (muted || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    clearTimeout(speechTimerRef.current);
    speechTimerRef.current = setTimeout(() => {
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "fr-FR";
      utt.rate = 0.9;
      const voices = window.speechSynthesis.getVoices();
      const fr = voices.find((v) => v.lang.startsWith("fr"));
      if (fr) utt.voice = fr;
      window.speechSynthesis.speak(utt);
    }, 200);
  }

  function toggleBranch(branch) {
    if (allExpanded) { setAllExpanded(false); }
    if (expanded?.key === branch.key) {
      setExpanded(null);
      setExpandedSubCat(null);
      window.speechSynthesis?.cancel();
    } else {
      setExpanded(branch);
      setExpandedSubCat(null);
      speak(data[branch.key]?.audio || "");
    }
  }

  function toggleExpandAll() {
    if (allExpanded) {
      setAllExpanded(false);
      setExpanded(null);
      setExpandedSubCat(null);
      window.speechSynthesis?.cancel();
    } else {
      setAllExpanded(true);
      setExpanded(null);
      setExpandedSubCat(null);
    }
  }

  async function handleChildClick(branch, item, forceRegenerate = false) {
    const cacheKey = `${branch.key}_${item}`;
    if (!forceRegenerate && explanationCache[cacheKey]) {
      setDetailItem({ branch, item, isLLM: true });
      setDetailLoading(false);
      setDetailContent(explanationCache[cacheKey]);
      speak(explanationCache[cacheKey]);
      return;
    }
    setDetailItem({ branch, item, isLLM: true });
    setDetailLoading(true);
    setDetailContent("");
    window.speechSynthesis?.cancel();

    const toneMap = {
      definition: "conceptuel, théorique et rigoureux — définis les termes avec précision",
      context: "historique, factuel et contextualisé — ancre dans l'époque et le mouvement littéraire",
      tools: "pratique, analytique et technique — montre COMMENT l'outil fonctionne avec un mini-exemple",
      vocabulary: "linguistique et mémoriel — explique le sens précis et l'usage du mot en contexte",
      works: "littéraire et illustratif — relie concrètement à une œuvre ou un passage",
    };
    const tone = toneMap[branch.key] || "pédagogique";

    const sharedKey = buildSharedKey(["fr_detail", level, sequenceName, branch.key, item]);
    try {
      // Explication identique pour tous les élèves : on sert la version préparée.
      if (!forceRegenerate) {
        const prepared = await readShared(sharedKey);
        if (prepared?.text) {
          setDetailContent(prepared.text);
          setExplanationCache((prev) => ({ ...prev, [cacheKey]: prepared.text }));
          speak(prepared.text);
          setDetailLoading(false);
          return;
        }
      }
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un tuteur littéraire français STRICTEMENT spécialisé dans la branche « ${branch.label} ».

L'élève étudie la séquence « ${sequenceName} » et a sélectionné : « ${item} » dans la catégorie « ${branch.label} ».

RÈGLES DE CONTENU UNIQUE (interdiction de dupliquer entre branches) :
- Ton explicatif : ${tone}.
- Le contenu doit être SPÉCIFIQUE à « ${item} » dans le cadre de « ${branch.label} ».
- Interdiction absolue de réutiliser des phrases, structures ou concepts génériques communs à d'autres branches.
- Adapte vocabulaire, exemples et angle d'approche à cette branche uniquement.
- 3-4 phrases, français, sans markdown.`,
      });
      setDetailContent(result);
      setExplanationCache((prev) => ({ ...prev, [cacheKey]: result }));
      speak(result);
      // Enregistré une seule fois pour tous les élèves.
      if (result) await writeShared(sharedKey, "mindmap_detail", { text: String(result) }, {
        subject: "Français",
        level,
        topic: sequenceName,
      });
    } catch {
      setDetailContent("Une erreur est survenue. Réessaie !");
    }
    setDetailLoading(false);
  }

  function handleRegenerate() {
    if (!detailItem) return;
    handleChildClick(detailItem.branch, detailItem.item, true);
  }

  function handleToolClick(branch, item) {
    setDetailItem({ branch, item: item.name, isLLM: false });
    setDetailLoading(false);
    const content = `📖 Exemple :\n${item.example}\n\n📊 Analyse :\n${item.analysis}`;
    setDetailContent(content);
    speak(content);
  }

  function handleMethodClick(branch) {
    const branchData = data[branch.key];
    setDetailItem({ branch, item: branchData.method?.title || "💡 Méthode d'analyse", isLLM: false });
    setDetailLoading(false);
    const steps = branchData.method?.steps || [];
    const content = steps.map((s, i) => `Étape ${i + 1} : ${s}`).join("\n\n");
    setDetailContent(content);
    speak(content);
  }

  function closeDetail() {
    setDetailItem(null);
    setDetailContent("");
    window.speechSynthesis?.cancel();
  }

  function handleWorkClick(work) {
    window.speechSynthesis?.cancel();
    if (work.bookId) navigate(`/oeuvres/${work.bookId}`);
  }

  function cleanup() {
    window.speechSynthesis?.cancel();
    clearTimeout(speechTimerRef.current);
  }

  function addNotion({ title, color }) {
    if (!title.trim()) return;
    setPersonalNotions((prev) => [...prev, {
      id: `notion-${Date.now()}`,
      title: title.trim(),
      color: color || "#0D9488",
      x: 30 + Math.random() * 80,
      y: 250 + Math.random() * 100,
    }]);
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "#faf8f5", backgroundImage: "radial-gradient(circle, #e7e0d4 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
      {/* ── Mind Map Canvas — fills entire screen, NO top block ── */}
      <div className="flex-1 relative overflow-hidden">
        {/* Floating top-left: back + title */}
        <div className="absolute top-4 left-4 z-40 flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-slate-100 px-3 py-2">
          <button onClick={() => { cleanup(); onBack(); }} className="flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-indigo-500 transition shrink-0">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Séquences</span>
          </button>
          <div className="hidden sm:block w-px h-6 bg-slate-200" />
          <div className="min-w-0 hidden sm:block">
            <h1 className="font-patrick text-base text-slate-800 truncate leading-tight">{sequenceName}</h1>
            <p className="text-[10px] text-slate-400 font-body truncate">{level} · Objet d'étude</p>
          </div>
        </div>

        {/* Floating top-right: controls */}
        <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 bg-white/80 backdrop-blur-sm px-3 py-2 rounded-xl shadow-md border border-slate-100">{deployedCount}/5</span>
          <button onClick={toggleExpandAll} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-md border ${allExpanded ? "bg-indigo-500 text-white border-indigo-500" : "bg-white/80 backdrop-blur-sm text-slate-500 hover:bg-slate-50 border-slate-100"}`}>
            {allExpanded ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />} <span className="hidden sm:inline">{allExpanded ? "Réduire" : "Tout déplier"}</span>
          </button>
          <button onClick={() => { setMuted(!muted); if (!muted) cleanup(); }} className="p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-slate-50 text-slate-500 transition shadow-md border border-slate-100" title={muted ? "Activer le son" : "Couper le son"}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Floating sidebar menu (left, below back button) */}
        <div className="absolute top-20 left-4 z-40 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-100 p-2 w-56">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 px-2 py-1.5 font-patrick">Branches</p>
          {BRANCHES.map((branch) => {
            const isExpanded = expanded?.key === branch.key;
            const branchData = data[branch.key];
            if (!branchData) return null;
            const childCount = branch.key === "tools" ? (branchData.subCategories?.length || 0) : branch.key === "vocabulary" ? Object.keys(branchData.lists || {}).length : branch.key === "works" ? branchData.length : branchData.items?.length || 0;
            return (
              <button key={branch.key} onClick={() => toggleBranch(branch)} className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-50 transition group">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${branch.color}15` }}>
                  <branch.Icon className="w-3.5 h-3.5" style={{ color: branch.color }} />
                </div>
                <span className="flex-1 text-left text-xs font-body text-slate-600 leading-tight">{branch.label}</span>
                <span className="text-[10px] font-bold text-slate-300">{childCount}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} style={{ color: branch.color }} />
              </button>
            );
          })}
        </div>

        {/* Canvas grid */}
        <div ref={canvasRef} className="absolute top-0 right-0 bottom-0 flex items-center justify-center" style={{ left: "min(270px, 32vw)", transform: `scale(${zoom})`, transition: "transform 0.3s ease" }}>
          <div className="relative grid" style={{ gridTemplateAreas: '". top ." "left center right" "bl . br"', gridTemplateColumns: "200px 220px 200px", gridTemplateRows: "auto auto auto", gap: "50px", width: "max-content" }}>
            {/* CENTER NODE — hand-drawn style with washi tape (pink for Français) */}
            <div style={{ gridArea: "center" }} className="flex items-center justify-center">
              <motion.button
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
                whileHover={{ filter: "brightness(1.1)", scale: 1.05 }} whileTap={{ scale: 0.97 }}
                onClick={() => { setExpanded(null); setExpandedSubCat(null); window.speechSynthesis?.cancel(); }}
                className="relative rounded-2xl px-5 py-4 shadow-xl text-center max-w-[220px]"
                style={{ background: "linear-gradient(135deg, #fdf2f8, #fce7f3)", color: "#9d174d", border: "2.5px solid #EC4899", transform: "rotate(-1deg)" }}
              >
                <WashiTape color="#C7D2FE" rotate={-8} width={70} />
                <div className="w-8 h-8 rounded-xl bg-pink-200/50 flex items-center justify-center mx-auto mb-2">
                  <Brain className="w-4 h-4 text-pink-600" />
                </div>
                <span className="text-[10px] font-bold opacity-60 block mb-0.5 uppercase tracking-wide font-body">Séquence</span>
                <RoughNotation type="underline" color="#FCD34D" strokeWidth={2.5} show={true}>
                  <span className="font-patrick text-base leading-tight block">{sequenceName}</span>
                </RoughNotation>
              </motion.button>
            </div>

            {/* BRANCH NODES */}
            {BRANCHES.map((branch, i) => {
              const branchData = data[branch.key];
              if (!branchData) return null;
              const isExpanded = allExpanded || expanded?.key === branch.key;
              const alignClass = branch.align === "center" ? "items-center" : branch.align === "end" ? "items-end" : "items-start";
              const rotateDeg = branch.align === "end" ? 1.5 : branch.align === "start" ? -1.5 : 0;

              return (
                <div key={branch.key} style={{ gridArea: branch.area }} className={`flex flex-col ${alignClass} gap-3`}>
                  <motion.button
                    initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1, type: "spring", stiffness: 200, damping: 15 }}
                    whileHover={{ scale: 1.08, rotate: 0 }} whileTap={{ scale: 0.97 }}
                    onClick={() => toggleBranch(branch)}
                    className="relative rounded-xl px-3 py-2.5 shadow-md transition text-center max-w-[200px] flex items-center gap-2"
                    style={{
                      background: isExpanded ? branch.color : `${branch.color}18`,
                      color: isExpanded ? "#fff" : branch.color,
                      border: `2px solid ${branch.color}`,
                      transform: `rotate(${rotateDeg}deg)`,
                      boxShadow: isExpanded ? `0 0 0 3px ${branch.color}30, 0 4px 12px ${branch.color}20` : "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    <branch.Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-patrick font-bold leading-tight text-left">{branch.label}</span>
                    <Volume2 className="w-3 h-3 shrink-0 opacity-50" />
                  </motion.button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }} className="space-y-2 overflow-hidden" style={{ maxWidth: 260 }}
                      >
                        {/* TOOLS — sub-categories */}
                        {branch.key === "tools" && branchData.subCategories ? (
                          <div className="space-y-2">
                            {branchData.subCategories.map((subCat, si) => (
                              <div key={si}>
                                <button
                                  onClick={() => setExpandedSubCat(expandedSubCat === si ? null : si)}
                                  className="w-full flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition"
                                  style={{ background: `${branch.color}12`, color: branch.color, border: `1px solid ${branch.color}33` }}
                                >
                                  <span>{subCat.emoji}</span>
                                  <span className="flex-1 text-left font-patrick">{subCat.label}</span>
                                  <ChevronDown className={`w-3 h-3 transition-transform ${expandedSubCat === si ? "rotate-180" : ""}`} />
                                </button>
                                <AnimatePresence>
                                  {expandedSubCat === si && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden space-y-1.5 mt-1.5">
                                      {subCat.items.map((item, ii) => (
                                        <motion.button
                                          key={ii} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ii * 0.05 }}
                                          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                          onClick={() => handleToolClick(branch, item)}
                                          className="w-full text-left px-3 py-2 rounded-lg text-xs transition"
                                          style={{ background: `${branch.color}08`, border: `1px solid ${branch.color}22` }}
                                        >
                                          <span className="font-bold block font-body" style={{ color: branch.color }}>{item.name}</span>
                                          <span className="text-[10px] text-slate-500 italic block mt-0.5 line-clamp-2">{item.example}</span>
                                        </motion.button>
                                      ))}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            ))}
                            {branchData.method && (
                              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleMethodClick(branch)}
                                className="w-full flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition font-patrick"
                                style={{ background: `${branch.color}15`, color: branch.color, border: `1px solid ${branch.color}44` }}>
                                {branchData.method.title}
                              </motion.button>
                            )}
                          </div>
                        ) : branch.key === "vocabulary" && branchData.lists ? (
                          <div className="space-y-2">
                            {[{ key: "verbs", label: "Verbes", emoji: "⚡" }, { key: "adjectives", label: "Adjectifs", emoji: "🎨" }, { key: "nouns", label: "Noms communs", emoji: "📌" }].map(({ key, label, emoji }) => (
                              <div key={key} className="rounded-lg overflow-hidden" style={{ background: `${branch.color}08`, border: `1px solid ${branch.color}22` }}>
                                <p className="text-[10px] font-bold px-3 py-1.5 font-patrick" style={{ color: branch.color }}>{emoji} {label} ({branchData.lists[key]?.length || 0})</p>
                                <div className="max-h-28 overflow-y-auto merci-scroll px-3 pb-2">
                                  {branchData.lists[key]?.map((word, wi) => (<span key={wi} className="text-[10px] text-slate-600 block leading-relaxed">• {word}</span>))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : branch.key === "works" ? (
                          branchData.length === 0 ? (<p className="text-xs text-slate-400 font-body italic px-2">Aucune œuvre associée.</p>) : (
                            branchData.map((work, wi) => (
                              <motion.button key={wi} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: wi * 0.06 }}
                                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => handleWorkClick(work)}
                                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                                style={{ background: `${branch.color}12`, color: branch.color, border: `1.5px solid ${branch.color}30` }}>
                                <BookMarked className="w-3.5 h-3.5" />
                                <span className="flex-1 text-left font-patrick text-sm">{work.title}</span>
                                <span className="opacity-50">→</span>
                              </motion.button>
                            ))
                          )
                        ) : (
                          branchData.items?.map((item, ci) => (
                            <motion.button key={ci} initial={{ opacity: 0, x: branch.align === "end" ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ci * 0.06 }}
                              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => handleChildClick(branch, item)}
                              className="w-full text-left text-xs font-body text-slate-600 px-3 py-2.5 rounded-lg transition"
                              style={{ background: `${branch.color}08`, border: `1px solid ${branch.color}22` }}>
                              <span className="block">{item}</span>
                              <span className="text-[9px] opacity-40 block mt-0.5" style={{ color: branch.color }}>Cliquer pour approfondir →</span>
                            </motion.button>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Personal notions */}
            {personalNotions.map((notion) => (
              <motion.div key={notion.id} drag dragMomentum={false} dragConstraints={canvasRef}
                style={{ position: "absolute", x: notion.x, y: notion.y, left: 0, top: 0, zIndex: 30, background: notion.color, color: "#fff" }}
                onDragEnd={(e, info) => { setPersonalNotions((prev) => prev.map((n) => n.id === notion.id ? { ...n, x: n.x + info.offset.x, y: n.y + info.offset.y } : n)); }}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97, cursor: "grabbing" }}
                className="px-3 py-2 rounded-xl text-xs font-body shadow-lg cursor-grab font-patrick">
                📝 {notion.title}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Instruction speech bubble */}
        <div className="absolute bottom-24 right-6 z-30 max-w-[200px]">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-slate-100 p-3 relative">
            <p className="text-[11px] text-slate-500 font-body leading-tight">Clique une branche pour la déployer — une feuille pour l'écouter 🔊</p>
            <div className="absolute -top-2 right-8 w-3 h-3 bg-white border-l border-t border-slate-100 transform rotate-45" />
          </div>
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-1 bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-slate-100 p-1">
          <button onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition"><ZoomIn className="w-4 h-4" /></button>
          <div className="h-px bg-slate-100" />
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition"><ZoomOut className="w-4 h-4" /></button>
        </div>

        {/* "Ajouter ma notion" button */}
        <motion.button onClick={() => setShowAddForm(true)} className="absolute bottom-6 left-6 z-30 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl"
          style={{ background: "linear-gradient(135deg, #EC4899, #DB2777)" }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
          <Plus className="w-5 h-5 text-white" />
          <span className="text-white font-patrick font-bold text-sm hidden sm:inline">Ajouter ma notion</span>
        </motion.button>
      </div>

      {/* Draggable Detail Popup — harmonized hand-drawn style */}
      <AnimatePresence>
        {detailItem && (
          <motion.div
            drag dragControls={popupDragControls} dragListener={false} dragMomentum={false}
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-5 left-5 z-[70] max-w-sm w-[calc(100vw-2.5rem)] sm:w-96 bg-white rounded-2xl shadow-2xl border-2 overflow-hidden"
            style={{ borderColor: detailItem.branch.color }}
          >
            <div onPointerDown={(e) => popupDragControls.start(e)} className="cursor-grab active:cursor-grabbing px-4 py-3 flex items-center gap-2 border-b" style={{ background: `${detailItem.branch.color}12` }}>
              <Move className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wide font-body" style={{ color: detailItem.branch.color }}>{detailItem.branch.label}</span>
              <button onClick={closeDetail} className="ml-auto p-1 rounded-full hover:bg-slate-100 text-slate-400 transition shrink-0"><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="p-4 max-h-[55vh] overflow-y-auto merci-scroll">
              <RoughNotation type="underline" color={detailItem.branch.color} strokeWidth={2.5} show={true}>
                <p className="font-patrick text-lg text-slate-800 mb-3 break-words leading-tight">{detailItem.item}</p>
              </RoughNotation>
              <DoodleUnderline color={`${detailItem.branch.color}40`} className="mb-3" />
              {detailLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Loader2 className="w-4 h-4 animate-spin" style={{ color: detailItem.branch.color }} />
                  <span className="text-xs text-slate-500 font-body">Georgie approfondit ce point…</span>
                </div>
              ) : (
                <div className="dyslexia-text text-slate-700 text-sm leading-relaxed whitespace-pre-line break-words">{detailContent}</div>
              )}
              {!detailLoading && detailContent && (
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
                  <button onClick={() => speak(detailContent)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105" style={{ background: `${detailItem.branch.color}15`, color: detailItem.branch.color }}>
                    <Volume2 className="w-3.5 h-3.5" /> Réécouter
                  </button>
                  {detailItem.isLLM && (
                    <button onClick={handleRegenerate} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 bg-slate-50 text-slate-500 hover:bg-slate-100">
                      🔄 Régénérer
                    </button>
                  )}
                  <span className="text-[10px] text-slate-400 font-body w-full mt-1">🔊 Audio + texte synchronisés · Glisse-moi ↗</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add notion form */}
      <AnimatePresence>
        {showAddForm && <AddNotionForm onClose={() => setShowAddForm(false)} onAdd={addNotion} />}
      </AnimatePresence>
    </div>
  );
}