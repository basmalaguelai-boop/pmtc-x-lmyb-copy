import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Volume2, VolumeX, BookOpen, HelpCircle, Users, Lightbulb, Link2,
  X, Loader2, ChevronDown, ZoomIn, ZoomOut, Brain, Expand, Minimize2, Sparkles,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getRelatedNotions, getBridgeExplanation } from "@/lib/philoNotionsData";
import RoughNotation from "@/components/library/fiche/RoughNotation";
import { WashiTape } from "@/components/library/fiche/FicheDecor";
import PhiloChildCard from "./PhiloChildCard";
import PhiloDetailDrawer from "./PhiloDetailDrawer";
import { usePhilosopherPortraits, getInitials } from "@/hooks/usePhilosopherPortraits";

// ── 5 branches de la Mind Map Philo ──
const PHILO_BRANCHES = [
  { key: "etymologie_def", label: "Étymologie, Définitions & Distinctions", emoji: "📚", Icon: BookOpen, color: "#8B5CF6", area: "top", align: "center" },
  { key: "problematique", label: "Problématique Centrale", emoji: "❓", Icon: HelpCircle, color: "#EC4899", area: "left", align: "start" },
  { key: "auteurs", label: "Auteurs & Citations", emoji: "🏛️", Icon: Users, color: "#F59E0B", area: "right", align: "end" },
  { key: "concepts", label: "Concepts Clés", emoji: "💡", Icon: Lightbulb, color: "#3B82F6", area: "bl", align: "start" },
  { key: "intertwine", label: "Notions Interconnectées", emoji: "🔗", Icon: Link2, color: "#10B981", area: "br", align: "end" },
];

export default function PhiloNotionMindMap({ notionLabel, level, onBack }) {
  const navigate = useNavigate();
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [zoom, setZoom] = useState(() => typeof window !== "undefined" && window.innerWidth < 768 ? 0.6 : 1);
  const [hoveredNotion, setHoveredNotion] = useState(null);
  const [popupPos, setPopupPos] = useState(null);
  const speechTimerRef = useRef(null);
  const gridWrapperRef = useRef(null);
  const centerNodeRef = useRef(null);
  const notionButtonRefs = useRef(new Map());
  const scrollRef = useRef(null);
  const fitTimerRef = useRef(null);
  const [contentSize, setContentSize] = useState({ w: 0, h: 0 });

  // ── fitView : ajuste le zoom pour que tout le contenu tienne à l'écran (padding 20%) ──
  const fitView = useCallback(() => {
    const c = scrollRef.current;
    const el = gridWrapperRef.current;
    if (!c || !el || !el.offsetWidth || !el.offsetHeight) return;
    const fit = Math.min(c.clientWidth / (el.offsetWidth * 1.2), c.clientHeight / (el.offsetHeight * 1.2));
    setZoom(Math.max(0.6, Math.min(1, fit)));
    setTimeout(() => {
      c.scrollTo({ left: (c.scrollWidth - c.clientWidth) / 2, top: 0, behavior: "smooth" });
    }, 320);
  }, []);

  // ── Load data via backend function (with DB cache) ──
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setAiData(null);
    setExpanded(null);
    setAllExpanded(false);
    setDetailItem(null);

    base44.functions.invoke("getPhiloMindMap", { notion: notionLabel, level: level || "Terminale" })
      .then((res) => {
        if (cancelled || !res?.data) return;
        const data = res.data.data || res.data;
        const aiRelated = data.relatedNotions || [];
        const staticRelated = getRelatedNotions(notionLabel);
        const aiNotionNames = aiRelated.map((r) => r.notion || r);
        const missing = staticRelated.filter((n) => !aiNotionNames.includes(n));
        const _seen = new Set();
        data.relatedNotions = [
          ...aiRelated,
          ...missing.map((n) => ({ notion: n, bridgeExplanation: getBridgeExplanation(notionLabel, n) })),
        ].filter((rn) => {
          const name = rn.notion || rn;
          if (_seen.has(name)) return false;
          _seen.add(name);
          return true;
        });
        setAiData(data);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Impossible de générer la carte mentale. Réessaie.");
          setLoading(false);
        }
      });

    return () => { cancelled = true; window.speechSynthesis?.cancel(); };
  }, [notionLabel, level]);

  const relatedNotions = aiData?.relatedNotions || [];
  const authorNames = (aiData?.auteurs || []).map((a) => a.nom);
  const portraits = usePhilosopherPortraits(authorNames);

  const speak = useCallback((text) => {
    if (muted || !window.speechSynthesis || !text) return;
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
  }, [muted]);

  function toggleBranch(branch) {
    if (allExpanded) setAllExpanded(false);
    if (expanded?.key === branch.key) {
      setExpanded(null);
      window.speechSynthesis?.cancel();
    } else {
      setExpanded(branch);
    }
  }

  function toggleExpandAll() {
    if (allExpanded) {
      setAllExpanded(false);
      setExpanded(null);
      window.speechSynthesis?.cancel();
    } else {
      setAllExpanded(true);
      setExpanded(null);
    }
  }

  function handleNotionClick(relatedNotion, bridgeExplanation) {
    const branch = PHILO_BRANCHES.find((b) => b.key === "intertwine");
    const explanation = bridgeExplanation || getBridgeExplanation(notionLabel, relatedNotion);
    setDetailItem({
      branch,
      title: `${notionLabel} ↔ ${relatedNotion}`,
      detail: explanation,
      isBridge: true,
      targetNotion: relatedNotion,
    });
    speak(explanation);
  }

  function navigateToNotion(notionName) {
    window.speechSynthesis?.cancel();
    setDetailItem(null);
    navigate("/philo-notion", { state: { notion: notionName, level: level || "Terminale" } });
  }

  function closeDetail() {
    setDetailItem(null);
    window.speechSynthesis?.cancel();
  }

  function cleanup() {
    window.speechSynthesis?.cancel();
    clearTimeout(speechTimerRef.current);
  }

  const isIntertwineExpanded = allExpanded || expanded?.key === "intertwine";

  // ── Mesure du contenu + recentrage auto après chaque dépliage (debounce fin d'animation) ──
  useEffect(() => {
    const el = gridWrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setContentSize({ w: el.offsetWidth, h: el.offsetHeight });
      clearTimeout(fitTimerRef.current);
      fitTimerRef.current = setTimeout(fitView, 150);
    });
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(fitTimerRef.current); };
  }, [aiData, loading, fitView]);

  // ── Single popup on hover: position next to the hovered notion button ──
  function handleNotionHover(notionName, isEnter) {
    if (!isEnter) {
      setHoveredNotion(null);
      setPopupPos(null);
      return;
    }
    const btn = notionButtonRefs.current.get(notionName);
    if (!btn || !gridWrapperRef.current) return;
    const btnRect = btn.getBoundingClientRect();
    const wrapperRect = gridWrapperRef.current.getBoundingClientRect();
    // Convert from scaled viewport coords to unscaled local coords
    const z = zoom || 1;
    setPopupPos({
      left: (btnRect.left - wrapperRect.left) / z - 182,
      top: (btnRect.top - wrapperRect.top) / z + (btnRect.height / z) / 2 - 42,
    });
    setHoveredNotion(notionName);
  }

  // ── Loading state ──
  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center" style={{ background: "#faf8f5", backgroundImage: "radial-gradient(circle, #e7e0d4 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="mb-4">
          <Brain className="w-12 h-12 text-violet-500" />
        </motion.div>
        <p className="font-patrick text-xl text-slate-700 mb-1">Préparation de la carte mentale…</p>
        <p className="text-sm text-slate-400 font-body">« {notionLabel} » · Philosophie · {level || "Terminale"}</p>
        <Loader2 className="w-5 h-5 text-violet-400 animate-spin mt-4" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center" style={{ background: "#faf8f5" }}>
        <p className="text-4xl mb-4">😵</p>
        <p className="font-patrick text-lg text-slate-700 mb-4">{error}</p>
        <button onClick={onBack} className="px-4 py-2 rounded-xl bg-violet-500 text-white font-bold text-sm">Retour</button>
      </div>
    );
  }

  if (!aiData) return null;

  const deployedCount = allExpanded ? PHILO_BRANCHES.length : expanded ? 1 : 0;

  const etymoItems = (aiData.etymologie || []).map((e) => ({ title: e.terme, detail: e.origine }));
  const defItems = (aiData.definitions_cles || []).map((d) => ({ title: d.notion, detail: d.sens_philosophique || d.sens_commun }));
  const distItems = (aiData.exemples_couples || []).map((e) => ({ title: e.nom, detail: `${e.partie1}\n\n↔\n\n${e.partie2}` }));
  const auteurs = aiData.auteurs || [];
  const concepts = aiData.concepts_cles || [];

  function showDetail(branch, item) {
    setDetailItem({ branch, ...item });
    speak(item.detail || item.title);
  }

  function showAuteur(auteur) {
    const branch = PHILO_BRANCHES.find((b) => b.key === "auteurs");
    const content = [
      auteur.these ? `📌 Thèse\n${auteur.these}` : "",
      auteur.argument ? `💡 Explication\n${auteur.argument}` : "",
      auteur.citation ? `« ${auteur.citation} »` : "",
      auteur.oeuvre ? `— ${auteur.oeuvre}` : "",
    ].filter(Boolean).join("\n\n");
    setDetailItem({ branch, title: auteur.nom, detail: content });
    speak(content);
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "#faf8f5", backgroundImage: "radial-gradient(circle, #e7e0d4 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
      {/* ── Mind Map Canvas — fills entire screen, NO top block ── */}
      <div className="flex-1 relative overflow-hidden">
        {/* Floating top-left: back + title */}
        <div className="absolute top-4 left-4 z-40 flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-slate-100 px-3 py-2">
          <button onClick={() => { cleanup(); onBack(); }} className="flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-violet-500 transition shrink-0">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Notions</span>
          </button>
          <div className="hidden sm:block w-px h-6 bg-slate-200" />
          <div className="min-w-0 hidden sm:block">
            <h1 className="font-patrick text-base text-slate-800 truncate leading-tight">{notionLabel}</h1>
            <p className="text-[10px] text-slate-400 font-body truncate">{level || "Terminale"} · Philosophie</p>
          </div>
        </div>

        {/* Floating top-right: controls */}
        <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 bg-white/80 backdrop-blur-sm px-3 py-2 rounded-xl shadow-md border border-slate-100">{deployedCount}/5</span>
          <button onClick={toggleExpandAll} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-md border ${allExpanded ? "bg-violet-500 text-white border-violet-500" : "bg-white/80 backdrop-blur-sm text-slate-500 hover:bg-slate-50 border-slate-100"}`}>
            {allExpanded ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />} <span className="hidden sm:inline">{allExpanded ? "Réduire" : "Tout déplier"}</span>
          </button>
          <button onClick={() => { setMuted(!muted); if (!muted) cleanup(); }} className="p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-slate-50 text-slate-500 transition shadow-md border border-slate-100" title={muted ? "Activer le son" : "Couper le son"}>
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Floating sidebar menu (left, below back button) */}
        <div className="absolute top-20 left-4 z-40 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-100 p-2 w-56">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 px-2 py-1.5 font-patrick">Branches</p>
          {PHILO_BRANCHES.map((branch) => {
            const isExp = expanded?.key === branch.key;
            let childCount = 0;
            if (branch.key === "etymologie_def") childCount = etymoItems.length + defItems.length + distItems.length;
            else if (branch.key === "auteurs") childCount = auteurs.length;
            else if (branch.key === "concepts") childCount = concepts.length;
            else if (branch.key === "intertwine") childCount = relatedNotions.length;
            else if (branch.key === "problematique") childCount = aiData.problematique ? 1 : 0;
            return (
              <button key={branch.key} onClick={() => toggleBranch(branch)} className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-50 transition group">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${branch.color}15` }}>
                  <branch.Icon className="w-3.5 h-3.5" style={{ color: branch.color }} />
                </div>
                <span className="flex-1 text-left text-xs font-body text-slate-600 leading-tight">{branch.label}</span>
                <span className="text-[10px] font-bold text-slate-300">{childCount}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExp ? "rotate-180" : ""}`} style={{ color: branch.color }} />
              </button>
            );
          })}
        </div>

        {/* Canvas grid with SVG arrow overlay */}
        <div ref={scrollRef} className="absolute top-0 right-0 bottom-0 overflow-auto flex" style={{ left: "min(270px, 32vw)" }}>
          <div className="m-auto shrink-0 px-8 pt-20 pb-24">
          <div className="relative" style={{ width: contentSize.w * zoom, height: contentSize.h * zoom, transition: "width 0.3s ease, height 0.3s ease" }}>
          <div className="absolute top-0 left-0" ref={gridWrapperRef} style={{ transform: `scale(${zoom})`, transformOrigin: "top left", transition: "transform 0.3s ease" }}>
            {/* Single "Pourquoi ?" popup — appears on hover next to the hovered notion only */}
            <AnimatePresence>
              {isIntertwineExpanded && hoveredNotion && popupPos && (() => {
                const rn = relatedNotions.find((r) => (r.notion || r) === hoveredNotion);
                if (!rn) return null;
                const bridge = rn.bridgeExplanation || getBridgeExplanation(notionLabel, hoveredNotion);
                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, x: 10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.85, x: 10 }}
                    transition={{ duration: 0.18 }}
                    className="absolute z-30 w-[170px] bg-white rounded-xl shadow-xl border px-3 py-2.5"
                    style={{ left: popupPos.left, top: popupPos.top, borderColor: "#10B98155" }}
                  >
                    <span className="text-[8px] font-bold uppercase tracking-wide block mb-1" style={{ color: "#10B981" }}>🔗 Pourquoi ?</span>
                    <span className="text-[10px] text-slate-600 font-body leading-snug block mb-2">{bridge}</span>
                    <button
                      onClick={() => handleNotionClick(hoveredNotion, bridge)}
                      className="text-[9px] font-bold flex items-center gap-1 transition hover:gap-1.5"
                      style={{ color: "#10B981" }}
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Détails →
                    </button>
                  </motion.div>
                );
              })()}
            </AnimatePresence>

            <div className="relative grid" style={{ gridTemplateAreas: '". top ." "left center right" "bl . br"', gridTemplateColumns: "auto auto auto", gridTemplateRows: "auto auto auto", gap: "40px", width: "max-content", zIndex: 10 }}>
              {/* CENTER NODE */}
              <div style={{ gridArea: "center" }} className="flex items-center justify-center">
                <motion.button
                  ref={centerNodeRef}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  whileHover={{ filter: "brightness(1.1)", scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setExpanded(null); window.speechSynthesis?.cancel(); }}
                  className="relative rounded-2xl px-5 py-4 shadow-xl text-center max-w-[220px]"
                  style={{ background: "linear-gradient(135deg, #f5f0ff, #ede0ff)", color: "#4c1d95", border: "2.5px solid #8B5CF6", transform: "rotate(-1deg)" }}
                >
                  <WashiTape color="#FBCFE8" rotate={-8} width={70} />
                  <div className="w-8 h-8 rounded-xl bg-violet-200/50 flex items-center justify-center mx-auto mb-2">
                    <Brain className="w-4 h-4 text-violet-600" />
                  </div>
                  <span className="text-[10px] font-bold opacity-60 block mb-0.5 uppercase tracking-wide font-body">Notion</span>
                  <RoughNotation type="underline" color="#FCD34D" strokeWidth={2.5} show={true}>
                    <span className="font-patrick text-lg leading-tight block">{notionLabel}</span>
                  </RoughNotation>
                </motion.button>
              </div>

              {/* BRANCH NODES */}
              {PHILO_BRANCHES.map((branch, i) => {
                const isExp = allExpanded || expanded?.key === branch.key;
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
                        background: isExp ? branch.color : `${branch.color}18`,
                        color: isExp ? "#fff" : branch.color,
                        border: `2px solid ${branch.color}`,
                        transform: `rotate(${rotateDeg}deg)`,
                        boxShadow: isExp ? `0 0 0 3px ${branch.color}30, 0 4px 12px ${branch.color}20` : "0 2px 8px rgba(0,0,0,0.06)",
                      }}
                    >
                      <branch.Icon className="w-4 h-4 shrink-0" />
                      <span className="text-[10px] font-patrick font-bold leading-tight text-left">{branch.label}</span>
                      <Volume2 className="w-3 h-3 shrink-0 opacity-50" />
                    </motion.button>

                    <AnimatePresence>
                      {isExp && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }} className="overflow-hidden p-1"
                        >
                          {/* ÉTYMOLOGIE, DÉFINITIONS & DISTINCTIONS — grille 2 colonnes */}
                          {branch.key === "etymologie_def" && (
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                ...etymoItems.map((it) => ({ ...it, tag: "📖 Étymologie" })),
                                ...defItems.map((it) => ({ ...it, tag: "💡 Définition" })),
                                ...distItems.map((it) => ({ ...it, tag: "⚖️ Distinction" })),
                              ].map((item, ci) => (
                                <PhiloChildCard key={ci} index={ci} item={item} color={branch.color} onClick={() => showDetail(branch, item)} />
                              ))}
                            </div>
                          )}

                          {/* PROBLÉMATIQUE CENTRALE */}
                          {branch.key === "problematique" && (
                            <div className="grid grid-cols-2 gap-3">
                              {aiData.problematique && (
                                <PhiloChildCard index={0} color={branch.color}
                                  item={{ tag: "❓ Problématique", title: "Problématique", detail: aiData.problematique }}
                                  onClick={() => showDetail(branch, { title: "Problématique", detail: aiData.problematique })} />
                              )}
                              {aiData.enjeu && (
                                <PhiloChildCard index={1} color={branch.color}
                                  item={{ tag: "⚡ Enjeu", title: "Enjeu & Paradoxe", detail: aiData.enjeu }}
                                  onClick={() => showDetail(branch, { title: "Enjeu & Paradoxe", detail: aiData.enjeu })} />
                              )}
                            </div>
                          )}

                          {/* AUTEURS — grille 2 colonnes avec portraits */}
                          {branch.key === "auteurs" && (
                            <div className="grid grid-cols-2 gap-3">
                              {auteurs.map((auteur, ci) => {
                                const portrait = portraits[auteur.nom];
                                return (
                                  <motion.button
                                    key={ci} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.04 }}
                                    whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                                    onClick={() => showAuteur(auteur)}
                                    className="w-[280px] min-w-[280px] text-left px-4 py-3 rounded-xl bg-white shadow-sm hover:shadow-md transition"
                                    style={{ border: `1.5px solid ${branch.color}35` }}
                                  >
                                    <div className="flex items-center gap-3">
                                      {portrait ? (
                                        <img src={portrait} alt={auteur.nom} className="w-11 h-11 rounded-full object-cover border-2 shrink-0" style={{ borderColor: branch.color }} />
                                      ) : (
                                        <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: `${branch.color}20`, border: `2px solid ${branch.color}40` }}>
                                          <span className="font-patrick font-bold text-sm" style={{ color: branch.color }}>{getInitials(auteur.nom)}</span>
                                        </div>
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <span className="font-patrick font-bold block text-[16px] leading-tight" style={{ color: branch.color }}>{auteur.nom}</span>
                                        {auteur.oeuvre && <span className="text-[13px] text-slate-400 italic block truncate">{auteur.oeuvre}</span>}
                                      </div>
                                    </div>
                                    {auteur.these && <span className="text-[14px] text-slate-600 block line-clamp-2 mt-2 leading-snug">{auteur.these}</span>}
                                  </motion.button>
                                );
                              })}
                            </div>
                          )}

                          {/* CONCEPTS CLÉS — pills horizontales */}
                          {branch.key === "concepts" && (
                            <div className="flex flex-wrap gap-2 max-w-[580px]">
                              {concepts.map((c, ci) => (
                                <motion.button
                                  key={ci} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: ci * 0.04 }}
                                  whileHover={{ scale: 1.06, y: -2 }} whileTap={{ scale: 0.95 }}
                                  onClick={() => showDetail(branch, { title: c.concept, detail: c.explication || c.concept })}
                                  className="px-3.5 py-2 rounded-full text-sm font-bold transition shadow-sm"
                                  style={{ background: `${branch.color}15`, border: `1px solid ${branch.color}40`, color: branch.color }}
                                >
                                  {c.concept}
                                </motion.button>
                              ))}
                              {concepts.length === 0 && <p className="text-sm text-slate-400 italic">Aucun concept.</p>}
                            </div>
                          )}

                          {/* NOTIONS INTERCONNECTÉES — pills horizontales, popup au survol */}
                          {branch.key === "intertwine" && (
                            <div className="flex flex-wrap gap-2 max-w-[580px]">
                              {relatedNotions.map((rn, ci) => {
                                const notionName = rn.notion || rn;
                                const bridge = rn.bridgeExplanation || getBridgeExplanation(notionLabel, notionName);
                                return (
                                  <motion.button
                                    key={ci}
                                    ref={(el) => { if (el) notionButtonRefs.current.set(notionName, el); else notionButtonRefs.current.delete(notionName); }}
                                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: ci * 0.05 }}
                                    whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }}
                                    onMouseEnter={() => handleNotionHover(notionName, true)}
                                    onMouseLeave={() => handleNotionHover(notionName, false)}
                                    onClick={() => handleNotionClick(notionName, bridge)}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition shadow-sm cursor-pointer"
                                    style={{ background: `${branch.color}12`, border: `1.5px solid ${branch.color}30`, color: branch.color }}
                                  >
                                    <Link2 className="w-3 h-3 shrink-0" />
                                    <span className="font-patrick text-sm">{notionName}</span>
                                  </motion.button>
                                );
                              })}
                              {relatedNotions.length === 0 && <p className="text-xs text-slate-400 italic">Aucune notion liée.</p>}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
          </div>
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-1 bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-slate-100 p-1">
          <button onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition">
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="h-px bg-slate-100" />
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="w-9 h-9 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition">
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Tiroir latéral (mode lecture) ── */}
      <PhiloDetailDrawer item={detailItem} onClose={closeDetail} onSpeak={speak} onExplore={navigateToNotion} />
    </div>
  );
}