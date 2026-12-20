// Campaign map — "Adventure Map" FULLSCREEN interactive canvas (drag-to-pan),
// richly illustrated per subject. 3D keycap stations, brain mascot per level.
// No container box, no scrollbars, undulating up & down path, no numbers — only chapter names.

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, Star, ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { STAGES, campaignChapterKey, isStageDone, stageUnlocked, prefetchChapterCampaign } from "@/lib/chapterCampaign";
import ChapterCampaign from "@/components/gaming/ChapterCampaign";
import { getPastelScene } from "@/components/gaming/PastelScenes";

const SUBJECT_INFO = {
  maths: { name: "Mathématiques", emoji: "📐", color: "#A685E2" },
  physique: { name: "Physique-Chimie", emoji: "⚗️", color: "#9575E8" },
  spc: { name: "Physique-Chimie", emoji: "⚗️", color: "#9575E8" },
  svt: { name: "SVT", emoji: "🧬", color: "#DCD6F7" },
  francais: { name: "Français", emoji: "📖", color: "#F9A8D4" },
  langues: { name: "Langues", emoji: "🌐", color: "#90CAF9" },
  histgeo: { name: "Histoire-Géo", emoji: "📜", color: "#A685E2" },
};

const SPACING_X = 290;
const START_X = 160;

// Vraie sinusoïde prononcée : nodes posés sur crêtes & creux, height = viewport réel.
function stationPos(i, viewH = 600) {
  const cy = viewH * 0.5;
  const amp = viewH * 0.3;
  return { x: START_X + i * SPACING_X, y: cy + amp * Math.sin(i * Math.PI * 0.85) };
}

function buildPath(levels, viewH = 600) {
  if (!levels.length) return "";
  let d = "";
  levels.forEach((_, i) => {
    const p = stationPos(i, viewH);
    if (i === 0) d += `M ${p.x} ${p.y}`;
    else {
      const prev = stationPos(i - 1, viewH);
      const mx = (prev.x + p.x) / 2;
      // tangentes verticales aux nodes → courbe lissée type sinusoïde (montées/descentes nettes)
      d += ` C ${mx} ${prev.y}, ${mx} ${p.y}, ${p.x} ${p.y}`;
    }
  });
  return d;
}

// Palette pastel douce par matière — badges plats, pas d'effet glossy.
const SUBJECT_PASTEL = {
  maths: { ring: "#E9D5FF", dot: "#A685E2", text: "#2A1F45" },
  physique: { ring: "#C7D2FE", dot: "#7B9BD8", text: "#2A1F45" },
  svt: { ring: "#BBF7D0", dot: "#7CB89A", text: "#14532D" },
  chimie: { ring: "#FBCFE8", dot: "#D98AB0", text: "#831843" },
};

function Station({ level, i, subject, viewH, onSelect, completed, locked }) {
  const pos = stationPos(i, viewH);
  const palette = SUBJECT_PASTEL[subject] || SUBJECT_PASTEL.maths;
  const num = String(i + 1).padStart(2, "0");

  return (
    <div className="absolute" style={{ left: pos.x, top: pos.y, transform: "translate(-50%, -50%)" }}>
      <motion.button
        initial={{ scale: 0, opacity: 0, y: -10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay: i * 0.09, type: "spring", stiffness: 180, damping: 14 }}
        whileHover={{ scale: 1.05, y: -3 }}
        whileTap={{ scale: 0.95 }}
        onClick={onSelect}
        className={`relative flex flex-col items-center ${locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        {/* Pastille d'étape — cercle plat blanc, anneau pastel, point coloré */}
        <div className="relative w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm" style={{ border: `1.5px solid ${palette.ring}` }}>
          <span className="text-2xl leading-none">{locked ? "🔒" : level.emoji}</span>
          {/* Point coloré en bas du cercle — repère visuel doux */}
          <span className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full" style={{ background: palette.dot }} />
          {completed && (
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow-sm">
              <Check className="w-3 h-3 text-white" strokeWidth={3.5} />
            </div>
          )}
        </div>

        {/* Carte label — blanc pur, coins arrondis, typographie ronde lisible */}
        <div className="mt-3 px-3.5 py-1.5 rounded-2xl bg-white/95 backdrop-blur-sm shadow-sm" style={{ border: `1px solid ${palette.ring}` }}>
          <p className="text-xs font-bold whitespace-nowrap font-body" style={{ color: palette.text }}>
            <span className="opacity-40 mr-1.5 font-heading">{num}</span>{level.name}
          </p>
        </div>

        {completed && (
          <div className="flex gap-0.5 mt-1.5">
            {Array.from({ length: 3 }).map((_, si) => <Star key={si} className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />)}
          </div>
        )}
      </motion.button>
    </div>
  );
}

export default function CampaignMap({ subject, onBack, gradeLevel, subSubject, chapter, language = "" }) {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [hovered, setHovered] = useState(null);
  const scrollRef = useRef(null);
  const drag = useRef({ active: false, lastX: 0, moved: false });
  const [viewH, setViewH] = useState(600);

  // Mesure réelle du viewport de jeu → la scene remplit toute la hauteur (zéro bande morte).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setViewH(el.clientHeight || 600);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Les trois étapes du chapitre (cours, exercices, défi) sont préparées dès
  // l'ouverture du parcours : générées une seule fois, puis identiques à chaque
  // visite — l'élève n'attend plus à l'entrée d'une étape.
  useEffect(() => {
    if (!chapter) return;
    prefetchChapterCampaign({ subject, level: gradeLevel, chapter, language });
  }, [subject, gradeLevel, chapter, language]);

  // Campagne du CHAPITRE choisi : trois étapes, jamais celles d'un autre chapitre.
  const chapterKey = campaignChapterKey(subject, gradeLevel, chapter, language);
  const levels = STAGES.map((s) => ({ id: s.id, stage: s.id, name: s.name, emoji: s.emoji, color: s.color, topics: [s.subtitle] }));
  const info = SUBJECT_INFO[subject] || SUBJECT_INFO.maths;
  const completedCount = levels.filter((l) => isStageDone(chapterKey, l.id)).length;
  const progressPct = (completedCount / levels.length) * 100;

  const canvasW = START_X * 2 + (levels.length - 1) * SPACING_X + 80;
  const pathD = buildPath(levels, viewH);
  const Scene = getPastelScene(subject, subSubject);

  function scrollBy(dx) {
    scrollRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  }
  function onPointerDown(e) { drag.current = { active: true, lastX: e.clientX, moved: false }; }
  function onPointerMove(e) {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    if (Math.abs(e.clientX - drag.current.lastX) > 4) drag.current.moved = true;
    scrollRef.current?.scrollBy({ left: -dx });
    drag.current.lastX = e.clientX;
  }
  function onPointerUp() {
    drag.current.active = false;
    setTimeout(() => { drag.current.moved = false; }, 30);
  }
  function onWheel(e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) scrollRef.current?.scrollBy({ left: e.deltaY });
  }
  function handleSelect(level) {
    if (drag.current.moved) return;
    setSelectedLevel(level);
  }

  if (selectedLevel) {
    return <ChapterCampaign subject={subject} level={gradeLevel} chapter={chapter} language={language} initialStage={selectedLevel.stage} onBack={() => setSelectedLevel(null)} onExit={onBack} />;
  }

  return (
    <div className="relative w-full h-full bg-background overflow-hidden">
      <style>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}`}</style>

      {/* Barre flottante immersive */}
      <div className="absolute top-3 left-3 right-3 z-40 flex items-center gap-2 pointer-events-none">
        <button onClick={onBack} className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-card/90 backdrop-blur border-2 border-border text-foreground transition hover:scale-105 shadow-lg">
          <ArrowLeft className="w-4 h-4" /> Catégories
        </button>
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-card/90 backdrop-blur border-2 border-border shadow-lg">
          <span className="text-xl">{info.emoji}</span>
          <div>
            <h2 className="font-heading font-bold text-sm text-foreground leading-tight">{chapter?.title || info.name}</h2>
            <p className="text-[10px] text-muted-foreground font-body leading-tight">{info.name} · parcours progressif</p>
          </div>
        </div>
        <div className="pointer-events-auto ml-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-card/90 backdrop-blur border-2 border-border shadow-lg">
          <div className="w-20 h-2.5 rounded-full bg-muted overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${info.color}, ${info.color}cc)` }} initial={{ width: 0 }} animate={{ width: `${progressPct}%` }} />
          </div>
          <span className="text-xs font-bold" style={{ color: info.color }}>{completedCount}/{levels.length}</span>
        </div>
      </div>

      {/* Canvas d'aventure plein écran (drag-to-pan) */}
      <div
        ref={scrollRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
        className="relative w-full h-full overflow-x-auto overflow-y-hidden cursor-grab active:cursor-grabbing no-scrollbar"
        style={{ touchAction: "pan-x" }}
      >
        <div className="relative h-full" style={{ width: canvasW }}>
          <Scene width={canvasW} height={viewH} pathD={pathD} viewH={viewH} />

          <div className="absolute text-2xl pointer-events-none" style={{ left: stationPos(0, viewH).x, top: stationPos(0, viewH).y, transform: "translate(-50%, -180%)" }}>🚩</div>
          <div className="absolute text-2xl pointer-events-none" style={{ left: stationPos(levels.length - 1, viewH).x, top: stationPos(levels.length - 1, viewH).y, transform: "translate(-50%, -180%)" }}>🏁</div>

          {levels.map((level, i) => (
            <Station key={level.id} level={level} i={i} subject={subject} viewH={viewH} completed={isStageDone(chapterKey, level.id)} locked={!stageUnlocked(chapterKey, i)} onSelect={() => !stageUnlocked(chapterKey, i) ? null : handleSelect(level)} />
          ))}

          <AnimatePresence>
            {hovered && (
              <motion.div className="absolute z-30 pointer-events-none px-3 py-2 rounded-xl bg-card border-2 shadow-xl"
                style={{ left: stationPos(hovered.i, viewH).x + 56, top: stationPos(hovered.i, viewH).y - 40, borderColor: hovered.level.color + "66" }}
                initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}>
                <p className="text-xs font-bold text-foreground">{hovered.level.topics.slice(0, 2).join(" · ")}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Flèches de navigation */}
      <button onClick={() => scrollBy(-SPACING_X)} className="absolute left-2 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-card/90 backdrop-blur border-2 border-border shadow-lg flex items-center justify-center text-foreground hover:scale-110 transition">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button onClick={() => scrollBy(SPACING_X)} className="absolute right-2 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-card/90 backdrop-blur border-2 border-border shadow-lg flex items-center justify-center text-foreground hover:scale-110 transition">
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indice drag */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <motion.div animate={{ x: [0, 6, 0], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.6 }} className="flex items-center gap-1 text-foreground/70">
          <MoveHorizontal className="w-4 h-4" /><span className="text-[10px] font-body">Glisse la carte</span>
        </motion.div>
      </div>
    </div>
  );
}