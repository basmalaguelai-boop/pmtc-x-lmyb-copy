import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, RefreshCw, ArrowLeft, Link2 } from "lucide-react";

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function MatchDefinitionsGame({ chapter, onBack }) {
  const definitions = chapter?.definitions || [];
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [connections, setConnections] = useState({}); // termIdx -> defOriginalIndex
  const [wrongPair, setWrongPair] = useState(null);
  const [positions, setPositions] = useState({}); // DOM positions for SVG lines
  const containerRef = useRef(null);
  const termRefs = useRef({});
  const defRefs = useRef({});

  const shuffledDefs = useMemo(() => shuffle(definitions.map((d, i) => ({ ...d, originalIndex: i }))), [definitions]);

  const allMatched = Object.keys(connections).length === definitions.length && definitions.length > 0;

  // Update DOM positions on mount and resize
  useEffect(() => {
    function updatePositions() {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const pos = {};
      definitions.forEach((_, i) => {
        const el = termRefs.current[i];
        if (el) {
          const r = el.getBoundingClientRect();
          pos[`term-${i}`] = { x: r.right - containerRect.left, y: r.top + r.height / 2 - containerRect.top };
        }
      });
      shuffledDefs.forEach((d) => {
        const el = defRefs.current[d.originalIndex];
        if (el) {
          const r = el.getBoundingClientRect();
          pos[`def-${d.originalIndex}`] = { x: r.left - containerRect.left, y: r.top + r.height / 2 - containerRect.top };
        }
      });
      setPositions(pos);
    }
    updatePositions();
    window.addEventListener("resize", updatePositions);
    return () => window.removeEventListener("resize", updatePositions);
  }, [definitions, shuffledDefs, connections]);

  function handleTermClick(termIdx) {
    if (connections[termIdx]) return;
    setSelectedTerm(termIdx);
  }

  function handleDefClick(def) {
    if (selectedTerm === null || connections[selectedTerm]) return;
    const term = definitions[selectedTerm];
    if (term.definition === def.definition) {
      setConnections(prev => ({ ...prev, [selectedTerm]: def.originalIndex }));
      setSelectedTerm(null);
    } else {
      setWrongPair({ term: selectedTerm, def: def.originalIndex });
      setTimeout(() => setWrongPair(null), 800);
    }
  }

  function handleRestart() {
    setSelectedTerm(null);
    setConnections({});
    setWrongPair(null);
  }

  if (definitions.length === 0) {
    return (
      <div className="text-center py-8">
        <span className="text-4xl block mb-2">📝</span>
        <p className="text-sm text-muted-foreground font-body">Définitions bientôt disponibles pour ce chapitre</p>
      </div>
    );
  }

  if (allMatched) {
    return (
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
          <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-6xl mb-3">🏆</motion.div>
          <h3 className="font-heading font-bold text-2xl text-foreground">{definitions.length} / {definitions.length}</h3>
          <p className="text-sm text-muted-foreground font-body mt-1">Toutes les définitions sont associées ! 🎉</p>
        </motion.div>
        <button onClick={handleRestart} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg bg-purple-500 hover:bg-purple-600 text-white transition hover:scale-[1.01]">
          <RefreshCw className="w-4 h-4" /> Recommencer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-purple-600" />
          <span className="text-xs font-bold text-purple-700">Match des Définitions</span>
        </div>
        <span className="text-xs font-bold text-purple-600">{Object.keys(connections).length} / {definitions.length}</span>
      </div>

      <p className="text-xs text-muted-foreground font-body text-center">
        {selectedTerm !== null ? "👉 Clique sur la bonne définition à droite" : "Sélectionne un mot à gauche pour commencer"}
      </p>

      {/* 2-column layout with SVG connecting lines */}
      <div ref={containerRef} className="relative grid grid-cols-2 gap-4">
        {/* SVG overlay for connecting lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: "visible" }}>
          {Object.entries(connections).map(([termIdx, defIdx]) => {
            const termPos = positions[`term-${termIdx}`];
            const defPos = positions[`def-${defIdx}`];
            if (!termPos || !defPos) return null;
            return (
              <line key={termIdx} x1={termPos.x} y1={termPos.y} x2={defPos.x} y2={defPos.y}
                stroke="#8A2BE2" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            );
          })}
          {wrongPair && (
            <line x1={positions[`term-${wrongPair.term}`]?.x} y1={positions[`term-${wrongPair.term}`]?.y}
              x2={positions[`def-${wrongPair.def}`]?.x} y2={positions[`def-${wrongPair.def}`]?.y}
              stroke="#EF4444" strokeWidth="3" strokeLinecap="round" opacity="0.7" strokeDasharray="5,5" />
          )}
          {selectedTerm !== null && positions[`term-${selectedTerm}`] && (
            <circle cx={positions[`term-${selectedTerm}`]?.x} cy={positions[`term-${selectedTerm}`]?.y} r="6" fill="#7C3AED" opacity="0.5">
              <animate attributeName="r" values="6;10;6" dur="1s" repeatCount="indefinite" />
            </circle>
          )}
        </svg>

        {/* Left column: Terms */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground text-center">Mots</p>
          {definitions.map((def, i) => {
            const isMatched = connections[i] !== undefined;
            const isSelected = selectedTerm === i;
            return (
              <motion.button key={i} ref={el => termRefs.current[i] = el}
                whileHover={!isMatched ? { scale: 1.02 } : {}} whileTap={!isMatched ? { scale: 0.98 } : {}}
                onClick={() => handleTermClick(i)} disabled={isMatched}
                className={`w-full px-3 py-2.5 rounded-xl font-body text-xs font-bold transition border-2 text-center ${
                  isMatched ? "bg-purple-50 border-purple-400 text-purple-700" :
                  isSelected ? "bg-primary border-primary text-primary-foreground shadow-lg" :
                  "bg-card border-border text-foreground hover:border-primary/40"
                }`}>
                {isMatched && <Check className="w-3 h-3 inline mr-1" />}{def.term}
              </motion.button>
            );
          })}
        </div>

        {/* Right column: Definitions (shuffled) */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground text-center">Définitions</p>
          {shuffledDefs.map((def) => {
            const isMatched = Object.values(connections).includes(def.originalIndex);
            const isWrong = wrongPair?.def === def.originalIndex;
            return (
              <motion.button key={def.originalIndex} ref={el => defRefs.current[def.originalIndex] = el}
                animate={isWrong ? { x: [0, -6, 6, -6, 0] } : {}}
                transition={{ duration: 0.4 }}
                whileHover={!isMatched && selectedTerm !== null ? { scale: 1.02 } : {}}
                whileTap={!isMatched && selectedTerm !== null ? { scale: 0.98 } : {}}
                onClick={() => handleDefClick(def)} disabled={isMatched || selectedTerm === null}
                className={`w-full px-3 py-2.5 rounded-xl font-body text-[11px] transition border-2 text-left ${
                  isMatched ? "bg-purple-50 border-purple-400 text-purple-700" :
                  isWrong ? "bg-red-50 border-red-400 text-red-700" :
                  selectedTerm !== null ? "bg-card border-border text-foreground hover:border-primary/40 cursor-pointer" :
                  "bg-card border-border text-muted-foreground opacity-60 cursor-default"
                }`}>
                {def.definition}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}