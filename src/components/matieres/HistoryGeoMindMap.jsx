import { useState, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { ArrowLeft, Volume2, VolumeX, X, Loader2, Plus, Move, ChevronDown, Maximize2, Minimize2, Expand, Brain } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildSharedKey, sharedOrGenerate } from "@/lib/sharedContent";
import AddNotionForm from "./AddNotionForm";

const DISCIPLINE_BRANCHES = {
  histoire: [
    { key: "timeline", label: "Frise Chronologique", emoji: "📅", color: "#F59E0B", area: "top", align: "center" },
    { key: "themes", label: "Grandes thématiques", emoji: "🎯", color: "#3B82F6", area: "left", align: "start" },
    { key: "characters", label: "Personnages clés", emoji: "👤", color: "#EC4899", area: "right", align: "end" },
    { key: "vocabulary", label: "Vocabulaire / Définitions", emoji: "📚", color: "#10B981", area: "bl", align: "start" },
  ],
  geographie: [
    { key: "map", label: "Croquis / Carte", emoji: "🗺️", color: "#14B8A6", area: "top", align: "center" },
    { key: "actors", label: "Acteurs et Enjeux", emoji: "👥", color: "#F59E0B", area: "left", align: "start" },
    { key: "vocabulary", label: "Vocabulaire / Notions", emoji: "📚", color: "#3B82F6", area: "right", align: "end" },
    { key: "casestudies", label: "Études de cas", emoji: "🔍", color: "#8B5CF6", area: "bl", align: "start" },
  ],
  emc: [
    { key: "values", label: "Valeurs et Principes", emoji: "⚖️", color: "#EC4899", area: "top", align: "center" },
    { key: "law", label: "Textes de loi / Repères", emoji: "📜", color: "#3B82F6", area: "left", align: "start" },
    { key: "debates", label: "Débats / Sujets de société", emoji: "💬", color: "#F59E0B", area: "right", align: "end" },
  ],
};

const DISCIPLINE_LABELS = { histoire: "Histoire", geographie: "Géographie", emc: "EMC" };
const GOLDEN_HALO = "0 0 0 4px rgba(255, 215, 0, 0.35), 0 0 24px rgba(255, 200, 0, 0.45)";

export default function HistoryGeoMindMap({ chapterTitle, discipline, level, onBack }) {
  const branches = DISCIPLINE_BRANCHES[discipline] || [];
  const discLabel = DISCIPLINE_LABELS[discipline] || discipline;
  const [expandedKeys, setExpandedKeys] = useState(new Set());
  const [branchData, setBranchData] = useState({});
  const [branchLoading, setBranchLoading] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailContent, setDetailContent] = useState("");
  const [muted, setMuted] = useState(false);
  const [personalNotions, setPersonalNotions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [allExpanded, setAllExpanded] = useState(false);
  const [zoom, setZoom] = useState(() => typeof window !== "undefined" && window.innerWidth < 768 ? 0.6 : 1);
  const canvasRef = useRef(null);
  const popupDragControls = useDragControls();
  const speechTimerRef = useRef(null);

  function speak(text) {
    if (muted || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    clearTimeout(speechTimerRef.current);
    speechTimerRef.current = setTimeout(() => {
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "fr-FR"; utt.rate = 0.9;
      const voices = window.speechSynthesis.getVoices();
      const fr = voices.find((v) => v.lang.startsWith("fr"));
      if (fr) utt.voice = fr;
      window.speechSynthesis.speak(utt);
    }, 200);
  }

  async function loadBranch(branch) {
    if (branchData[branch.key]) return;
    setBranchLoading(branch.key);
    const isTimeline = branch.key === "timeline";
    try {
      // Contenu commun : préparé une seule fois, puis affiché instantanément.
      const data = await sharedOrGenerate({
        key: buildSharedKey(["hg_branch", discipline, level, chapterTitle, branch.key]),
        kind: "mindmap_branch",
        meta: { subject: discLabel, level, topic: chapterTitle },
        generate: async () => {
          const schema = isTimeline
            ? { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { date: { type: "string" }, event: { type: "string" } } } } } }
            : { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { title: { type: "string" }, subtitle: { type: "string" } } } } } };
          const result = await base44.integrations.Core.InvokeLLM({
            prompt: `Tu es un professeur de ${discLabel}. Pour le chapitre "${chapterTitle}" (niveau ${level}), génère 4-6 sous-éléments pour la branche "${branch.label}". ${isTimeline ? "Pour chaque élément, donne une date et un événement historique." : "Pour chaque élément, donne un titre court (2-4 mots) et un sous-titre descriptif."} Réponds en JSON.`,
            response_json_schema: schema,
          });
          return { items: result.items || [] };
        },
      });
      setBranchData((prev) => ({ ...prev, [branch.key]: data?.items || [] }));
    } catch {
      setBranchData((prev) => ({ ...prev, [branch.key]: [] }));
    }
    setBranchLoading(null);
  }

  async function toggleBranch(branch) {
    const next = new Set(expandedKeys);
    if (next.has(branch.key)) {
      next.delete(branch.key);
      window.speechSynthesis?.cancel();
    } else {
      next.add(branch.key);
      await loadBranch(branch);
    }
    setExpandedKeys(next);
  }

  async function expandAll() {
    if (allExpanded) {
      setExpandedKeys(new Set());
      setAllExpanded(false);
      window.speechSynthesis?.cancel();
      return;
    }
    setAllExpanded(true);
    for (const b of branches) {
      await loadBranch(b);
    }
    setExpandedKeys(new Set(branches.map(b => b.key)));
  }

  async function handleItemClick(branch, item) {
    const itemLabel = branch.key === "timeline" ? `${item.date} : ${item.event}` : item.title;
    setDetail({ branch, item: itemLabel });
    setDetailLoading(true);
    setDetailContent("");
    window.speechSynthesis?.cancel();
    try {
      // Explication identique pour tous : préparée une fois, puis servie directement.
      const data = await sharedOrGenerate({
        key: buildSharedKey(["hg_detail", discipline, level, chapterTitle, branch.key, itemLabel]),
        kind: "mindmap_detail",
        meta: { subject: discLabel, level, topic: chapterTitle },
        generate: async () => {
          const text = await base44.integrations.Core.InvokeLLM({
            prompt: `Tu es un professeur de ${discLabel}. L'élève étudie le chapitre "${chapterTitle}" (niveau ${level}) et a cliqué sur "${itemLabel}" dans la catégorie "${branch.label}". Génère une explication pédagogique détaillée (3-4 phrases). Réponds en français, sans markdown.`,
          });
          return { text: String(text || "") };
        },
      });
      const text = data?.text || "Une erreur est survenue. Réessaie !";
      setDetailContent(text);
      speak(text);
    } catch {
      setDetailContent("Une erreur est survenue. Réessaie !");
    }
    setDetailLoading(false);
  }

  function closeDetail() { setDetail(null); setDetailContent(""); window.speechSynthesis?.cancel(); }
  function cleanup() { window.speechSynthesis?.cancel(); clearTimeout(speechTimerRef.current); }

  function addNotion({ title, color }) {
    if (!title.trim()) return;
    setPersonalNotions((prev) => [...prev, { id: `n-${Date.now()}`, title: title.trim(), color: color || "#0D9488", x: 30 + Math.random() * 80, y: 250 + Math.random() * 100 }]);
  }

  const hasBottom = branches.some((b) => b.area === "bl" || b.area === "br");
  const gridAreas = hasBottom ? '". top ." "left center right" "bl . br"' : '". top ." "left center right"';
  const gridRows = hasBottom ? "auto 1fr auto" : "auto 1fr";

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "#f8faff" }}>
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => { cleanup(); onBack(); }} className="flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-amber-500 transition shrink-0">
            <ArrowLeft className="w-4 h-4" /> Chapitres
          </button>
          <div className="hidden sm:block w-px h-8 bg-slate-200" />
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-base text-slate-800 truncate">🧠 {discLabel} — {chapterTitle}</h1>
            <p className="text-xs text-slate-400 font-body truncate">{level} · Clique sur une branche pour la déployer 🔊</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full">{expandedKeys.size}/{branches.length} déployées</span>
          <button onClick={expandAll} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${allExpanded ? "bg-amber-500 text-white" : "bg-slate-50 text-slate-500 hover:bg-slate-100"}`}>
            {allExpanded ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />} {allExpanded ? "Réduire" : "Tout déplier"}
          </button>
          <button onClick={() => { setMuted(!muted); if (!muted) cleanup(); }} className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition" title={muted ? "Activer le son" : "Couper le son"}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ── Mind Map Canvas (whiteboard style) ── */}
      <div className="flex-1 relative overflow-hidden" style={{ background: "#F8FAFC", backgroundImage: "radial-gradient(circle, #CBD5E1 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
        {/* Floating sidebar menu */}
        <div className="absolute top-4 left-4 z-40 bg-white rounded-2xl shadow-lg border border-slate-100 p-2 w-56">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 px-2 py-1.5">Branches</p>
          {branches.map((branch) => {
            const isExpanded = expandedKeys.has(branch.key);
            const items = branchData[branch.key];
            const childCount = items?.length || 0;
            return (
              <button
                key={branch.key}
                onClick={() => toggleBranch(branch)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-50 transition group"
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${branch.color}15` }}>
                  <span className="text-sm">{branch.emoji}</span>
                </div>
                <span className="flex-1 text-left text-xs font-body text-slate-600 leading-tight">{branch.label}</span>
                <span className="text-[10px] font-bold text-slate-300">{childCount}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} style={{ color: branch.color }} />
              </button>
            );
          })}
        </div>

        {/* Canvas grid */}
        <div
          ref={canvasRef}
          className="absolute inset-0 flex items-center justify-center"
          style={{ transform: `scale(${zoom})`, transition: "transform 0.3s ease" }}
        >
          <div
            className="relative grid"
            style={{
              gridTemplateAreas: gridAreas,
              gridTemplateColumns: "180px 200px 180px",
              gridTemplateRows: gridRows,
              gap: "50px",
              width: "max-content",
            }}
          >
            {/* CENTER NODE */}
            <div style={{ gridArea: "center" }} className="flex items-center justify-center">
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                whileHover={{ filter: "brightness(1.1)", scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setExpandedKeys(new Set()); setAllExpanded(false); window.speechSynthesis?.cancel(); }}
                className="rounded-2xl px-5 py-4 shadow-xl text-center max-w-[200px] relative"
                style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)", color: "#fff", cursor: "pointer" }}
              >
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-2">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] font-bold opacity-70 block mb-0.5 uppercase tracking-wide">{level}</span>
                <span className="font-heading font-bold text-sm leading-tight block">{chapterTitle}</span>
              </motion.button>
            </div>

            {/* BRANCH NODES */}
            {branches.map((branch, i) => {
              const isExpanded = expandedKeys.has(branch.key);
              const items = branchData[branch.key];
              const isLoading = branchLoading === branch.key;
              const alignClass = branch.align === "center" ? "items-center" : branch.align === "end" ? "items-end" : "items-start";
              return (
                <div key={branch.key} style={{ gridArea: branch.area }} className={`flex flex-col ${alignClass} gap-3`}>
                  {/* Branch Node */}
                  <motion.button
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1, type: "spring", stiffness: 200, damping: 15 }}
                    whileHover={{ scale: 1.08, transition: { type: "spring", stiffness: 400, damping: 12 } }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => toggleBranch(branch)}
                    className="rounded-xl px-3 py-2.5 shadow-md transition text-center max-w-[170px] relative flex items-center gap-2"
                    style={{
                      background: isExpanded ? branch.color : `${branch.color}15`,
                      color: isExpanded ? "#fff" : branch.color,
                      border: `2px solid ${branch.color}`,
                      boxShadow: isExpanded ? GOLDEN_HALO : "0 2px 8px rgba(0,0,0,0.08)",
                      cursor: "pointer",
                    }}
                  >
                    <span className="text-base">{branch.emoji}</span>
                    <span className="text-[10px] font-heading font-bold leading-tight text-left">{branch.label}</span>
                    <Volume2 className="w-3 h-3 shrink-0 opacity-50" />
                  </motion.button>

                  {/* Children */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-2 overflow-hidden"
                        style={{ maxWidth: 240 }}
                      >
                        {isLoading ? (
                          <div className="flex items-center gap-2 py-2">
                            <Loader2 className="w-4 h-4 animate-spin" style={{ color: branch.color }} />
                            <span className="text-xs text-slate-500 font-body">Chargement…</span>
                          </div>
                        ) : !items || items.length === 0 ? (
                          <p className="text-xs text-slate-400 font-body italic px-2">Aucun élément.</p>
                        ) : branch.key === "timeline" ? (
                          items.map((item, ci) => (
                            <motion.button
                              key={ci}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: ci * 0.06 }}
                              whileHover={{ scale: 1.04, filter: "brightness(1.1)" }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleItemClick(branch, item)}
                              className="w-full text-left px-3 py-2.5 rounded-lg transition"
                              style={{ background: `${branch.color}08`, border: `1px solid ${branch.color}22`, cursor: "pointer" }}
                            >
                              <span className="text-xs font-bold block" style={{ color: branch.color }}>{item.date}</span>
                              <span className="text-[10px] text-slate-600 block mt-0.5">{item.event}</span>
                            </motion.button>
                          ))
                        ) : (
                          items.map((item, ci) => (
                            <motion.button
                              key={ci}
                              initial={{ opacity: 0, x: branch.align === "end" ? 20 : -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: ci * 0.06 }}
                              whileHover={{ scale: 1.04, filter: "brightness(1.1)" }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleItemClick(branch, item)}
                              className="w-full text-left px-3 py-2.5 rounded-lg transition"
                              style={{ background: `${branch.color}08`, border: `1px solid ${branch.color}22`, cursor: "pointer" }}
                            >
                              <span className="font-bold text-xs block" style={{ color: branch.color }}>{item.title}</span>
                              {item.subtitle && <span className="text-[10px] text-slate-500 block mt-0.5 line-clamp-2">{item.subtitle}</span>}
                              <span className="text-[9px] opacity-40 block mt-0.5" style={{ color: branch.color }}>Cliquer →</span>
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
              <motion.div
                key={notion.id}
                drag
                dragMomentum={false}
                dragConstraints={canvasRef}
                style={{ position: "absolute", x: notion.x, y: notion.y, left: 0, top: 0, zIndex: 30, background: notion.color, color: "#fff" }}
                onDragEnd={(e, info) => {
                  setPersonalNotions((prev) => prev.map((n) =>
                    n.id === notion.id ? { ...n, x: n.x + info.offset.x, y: n.y + info.offset.y } : n
                  ));
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97, cursor: "grabbing" }}
                className="px-3 py-2 rounded-xl text-xs font-body shadow-lg cursor-grab"
              >
                📝 {notion.title}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Instruction speech bubble */}
        <div className="absolute bottom-24 right-6 z-30 max-w-[200px]">
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-3 relative">
            <p className="text-[11px] text-slate-500 font-body leading-tight">Clique une branche pour la déployer — une feuille pour l'écouter 🔊</p>
            <div className="absolute -top-2 right-8 w-3 h-3 bg-white border-l border-t border-slate-100 transform rotate-45" />
          </div>
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-1 bg-white rounded-xl shadow-md border border-slate-100 p-1">
          <button onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition text-sm font-bold">+</button>
          <div className="h-px bg-slate-100" />
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition text-sm font-bold">−</button>
        </div>

        {/* "Ajouter ma notion" button */}
        <motion.button
          onClick={() => setShowAddForm(true)}
          className="absolute bottom-6 left-6 z-30 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl"
          style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)" }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-5 h-5 text-white" />
          <span className="text-white font-heading font-bold text-sm hidden sm:inline">Ajouter ma notion</span>
        </motion.button>
      </div>

      {/* Draggable Detail Popup */}
      <AnimatePresence>
        {detail && (
          <motion.div
            drag
            dragControls={popupDragControls}
            dragListener={false}
            dragMomentum={false}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-5 left-5 z-[70] max-w-sm w-[calc(100vw-2.5rem)] sm:w-96 bg-white rounded-2xl shadow-2xl border-4 overflow-hidden"
            style={{ borderColor: detail.branch.color }}
          >
            <div
              onPointerDown={(e) => popupDragControls.start(e)}
              className="cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center gap-2 border-b"
              style={{ background: `${detail.branch.color}12` }}
            >
              <Move className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: detail.branch.color }}>
                {detail.branch.label}
              </span>
              <button onClick={closeDetail} className="ml-auto p-1 rounded-full hover:bg-slate-100 text-slate-400 transition">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 max-h-[50vh] overflow-y-auto">
              <p className="font-heading font-bold text-sm text-slate-800 mb-3">{detail.item}</p>
              {detailLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Loader2 className="w-4 h-4 animate-spin" style={{ color: detail.branch.color }} />
                  <span className="text-xs text-slate-500 font-body">Explication en cours…</span>
                </div>
              ) : (
                <div className="dyslexia-text text-slate-700 whitespace-pre-line">{detailContent}</div>
              )}
              {!detailLoading && detailContent && (
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
                  <button
                    onClick={() => speak(detailContent)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105"
                    style={{ background: `${detail.branch.color}15`, color: detail.branch.color }}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Réécouter
                  </button>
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