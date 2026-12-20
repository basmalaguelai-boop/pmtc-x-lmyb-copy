import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Microscope } from "lucide-react";

// ── Pre-built animated SVG schemas for common science concepts ──
// Each renderer draws an animated SVG with interactive parts (hover/click → legend).
// Unknown concepts fall back to a generic labeled-parts diagram.

const PASTEL = {
  membrane: "#FBCFE8",
  nucleus: "#C7D2FE",
  cytoplasm: "#FEF9C3",
  organelle: "#BBF7D0",
  cristae: "#FCD34D",
  matrix: "#FECACA",
  electron: "#93C5FD",
  proton: "#F9A8D4",
  neutron: "#D1D5DB",
  co2: "#94A3B8",
  o2: "#86EFAC",
  h2o: "#7DD3FC",
  glucose: "#FCD34D",
  energy: "#FBBF24",
  leaf: "#86EFAC",
  bond: "#A78BFA",
};

// ── Cellule (animal cell) ──
function CellSchema({ parts, activePart, setActivePart }) {
  const partMap = Object.fromEntries((parts || []).map((p) => [p.id, p]));
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Cell membrane — pulsing */}
      <motion.ellipse
        cx="150" cy="120" rx="130" ry="100"
        fill={PASTEL.cytoplasm} stroke={PASTEL.membrane} strokeWidth="4"
        animate={{ rx: [130, 134, 130], ry: [100, 103, 100] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        {...hover("membrane")}
      />
      {/* Nucleus */}
      <motion.circle
        cx="110" cy="100" r="38"
        fill={PASTEL.nucleus} stroke="#818CF8" strokeWidth="2.5"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 3 }}
        style={{ transformOrigin: "110px 100px" }}
        {...hover("nucleus")}
      />
      <text x="110" y="104" textAnchor="middle" fontSize="9" fill="#4338CA" fontWeight="bold">Noyau</text>
      {/* Mitochondria */}
      <motion.ellipse
        cx="200" cy="80" rx="22" ry="12"
        fill={PASTEL.organelle} stroke="#16A34A" strokeWidth="2"
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
        style={{ transformOrigin: "200px 80px" }}
        {...hover("mitochondrie")}
      />
      {/* Vacuole */}
      <motion.circle
        cx="200" cy="160" r="18"
        fill="#E0F2FE" stroke="#0284C7" strokeWidth="2"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 3.5 }}
        style={{ transformOrigin: "200px 160px" }}
        {...hover("vacuole")}
      />
      {/* Ribosomes — small dots floating */}
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.circle
          key={i}
          cx={80 + i * 25} cy={170 + (i % 2) * 15} r="3"
          fill="#A78BFA"
          animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 2 + i * 0.3, delay: i * 0.2 }}
          {...hover("ribosome")}
        />
      ))}
    </svg>
  );
}

// ── Mitochondrie ──
function MitochondrieSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      {/* Outer membrane */}
      <motion.ellipse
        cx="150" cy="100" rx="130" ry="65"
        fill={PASTEL.matrix} stroke="#F472B6" strokeWidth="3"
        animate={{ rx: [130, 133, 130], ry: [65, 67, 65] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
        {...hover("membrane_externe")}
      />
      {/* Inner membrane with cristae folds */}
      <motion.path
        d="M 40 100 Q 55 70, 70 100 T 100 100 T 130 100 T 160 100 T 190 100 T 220 100 T 250 100"
        fill="none" stroke={PASTEL.cristae} strokeWidth="3"
        animate={{ d: ["M 40 100 Q 55 70, 70 100 T 100 100 T 130 100 T 160 100 T 190 100 T 220 100 T 250 100", "M 40 100 Q 55 75, 70 100 T 100 100 T 130 100 T 160 100 T 190 100 T 220 100 T 250 100", "M 40 100 Q 55 70, 70 100 T 100 100 T 130 100 T 160 100 T 190 100 T 220 100 T 250 100"] }}
        transition={{ repeat: Infinity, duration: 3 }}
        {...hover("membrane_interne")}
      />
      <text x="150" y="140" textAnchor="middle" fontSize="9" fill="#92400E" fontWeight="bold">Cristæ</text>
      {/* Matrix particles — ATP synthase */}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={80 + i * 60} cy={100} r="5"
          fill={PASTEL.energy}
          animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
          style={{ transformOrigin: `${80 + i * 60}px 100px` }}
          {...hover("matrice")}
        />
      ))}
    </svg>
  );
}

// ── Atome ──
function AtomeSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Orbits */}
      {[0, 1, 2].map((i) => (
        <motion.ellipse
          key={i}
          cx="150" cy="120" rx={60 + i * 25} ry={25 + i * 10}
          fill="none" stroke="#E9D5FF" strokeWidth="1.5"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 8 + i * 4, ease: "linear" }}
          style={{ transformOrigin: "150px 120px" }}
        />
      ))}
      {/* Nucleus */}
      <motion.circle
        cx="150" cy="120" r="18"
        fill={PASTEL.proton} stroke="#DB2777" strokeWidth="2"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{ transformOrigin: "150px 120px" }}
        {...hover("noyau")}
      />
      {/* Electrons */}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={150 + 60} cy={120} r="5" fill={PASTEL.electron} stroke="#2563EB" strokeWidth="1"
          {...hover("electron")}
          animate={{
            cx: [150 + 60 * Math.cos(0), 150 + 60 * Math.cos(Math.PI), 150 + 60 * Math.cos(Math.PI * 2)],
            cy: [120 + 25 * Math.sin(0), 120 + 25 * Math.sin(Math.PI), 120 + 25 * Math.sin(Math.PI * 2)],
          }}
          transition={{ repeat: Infinity, duration: 3 + i, ease: "linear" }}
        />
      ))}
    </svg>
  );
}

// ── Photosynthèse ──
function PhotosyntheseSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Leaf body */}
      <motion.path
        d="M 60 120 Q 60 60, 150 60 Q 240 60, 240 120 Q 240 180, 150 180 Q 60 180, 60 120 Z"
        fill={PASTEL.leaf} stroke="#16A34A" strokeWidth="2.5"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        style={{ transformOrigin: "150px 120px" }}
        {...hover("chloroplaste")}
      />
      {/* Vein */}
      <line x1="60" y1="120" x2="240" y2="120" stroke="#16A34A" strokeWidth="1.5" opacity="0.5" />
      {/* CO2 in (left arrows) */}
      <motion.text x="30" y="80" fontSize="11" fill="#64748B" fontWeight="bold"
        animate={{ x: [30, 50, 30], opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 3 }}>CO₂ →</motion.text>
      {/* O2 out (right arrows) */}
      <motion.text x="250" y="80" fontSize="11" fill="#16A34A" fontWeight="bold"
        animate={{ x: [250, 270, 250], opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 3, delay: 1 }}>→ O₂</motion.text>
      {/* H2O up (from roots) */}
      <motion.text x="140" y="220" fontSize="11" fill="#0284C7" fontWeight="bold"
        animate={{ y: [220, 200, 220], opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}>↑ H₂O</motion.text>
      {/* Glucose — pulsing star */}
      <motion.text x="140" y="125" fontSize="16"
        animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{ transformOrigin: "140px 125px" }}
        {...hover("glucose")}>🍬</motion.text>
      {/* Light rays */}
      {[0, 1, 2].map((i) => (
        <motion.line
          key={i} x1={100 + i * 40} y1="20" x2={110 + i * 40} y2="50"
          stroke="#FBBF24" strokeWidth="2"
          animate={{ opacity: [0.2, 1, 0.2], y2: [50, 55, 50] }}
          transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
          {...hover("lumiere")}
        />
      ))}
    </svg>
  );
}

// ── Réaction chimique ──
function ReactionChimiqueSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      {/* Reactant A */}
      <motion.circle cx="50" cy="100" r="22" fill={PASTEL.co2} stroke="#475569" strokeWidth="2"
        animate={{ cx: [50, 110, 110], opacity: [1, 1, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        {...hover("reactif_a")} />
      <text x="50" y="104" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">A</text>
      {/* Reactant B */}
      <motion.circle cx="50" cy="140" r="18" fill={PASTEL.h2o} stroke="#0369A1" strokeWidth="2"
        animate={{ cx: [50, 110, 110], cy: [140, 120, 120], opacity: [1, 1, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        {...hover("reactif_b")} />
      <text x="50" y="144" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="bold">B</text>
      {/* Arrow */}
      <motion.path d="M 100 120 L 180 120" stroke="#A78BFA" strokeWidth="2.5" fill="none"
        markerEnd="url(#reactionArrow)" />
      <text x="140" y="110" textAnchor="middle" fontSize="10" fill="#7C3AED" fontWeight="bold">→</text>
      {/* Product */}
      <motion.circle cx="250" cy="120" r="26" fill={PASTEL.glucose} stroke="#92400E" strokeWidth="2"
        animate={{ cx: [250, 200, 250], opacity: [0, 1, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        {...hover("produit")} />
      <text x="250" y="124" textAnchor="middle" fontSize="11" fill="#92400E" fontWeight="bold">AB</text>
      <defs>
        <marker id="reactionArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#A78BFA" />
        </marker>
      </defs>
    </svg>
  );
}

// ── ADN (DNA double helix) ──
function AdnSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  const rungs = Array.from({ length: 8 }, (_, i) => i);
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Two helix strands */}
      <motion.path d="M 150 20 C 100 50, 200 80, 150 110 C 100 140, 200 170, 150 220"
        fill="none" stroke="#818CF8" strokeWidth="3"
        animate={{ pathOffset: [0, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        style={{ pathLength: 1 }} />
      <motion.path d="M 150 20 C 200 50, 100 80, 150 110 C 200 140, 100 170, 150 220"
        fill="none" stroke="#F472B6" strokeWidth="3"
        animate={{ pathOffset: [0, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        style={{ pathLength: 1 }} />
      {/* Rungs (base pairs) */}
      {rungs.map((i) => {
        const y = 30 + i * 26;
        const offset = Math.sin(i * 0.8) * 40;
        return (
          <motion.line key={i}
            x1={150 - offset} y1={y} x2={150 + offset} y2={y}
            stroke={i % 2 === 0 ? "#FCD34D" : "#86EFAC"} strokeWidth="2"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
            {...hover("base")}
          />
        );
      })}
    </svg>
  );
}

// ── Neurone ──
function NeuroneSchema({ parts, activePart, setActivePart }) {
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Cell body (soma) */}
      <motion.circle cx="80" cy="120" r="30" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2.5"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ repeat: Infinity, duration: 2.5 }}
        style={{ transformOrigin: "80px 120px" }}
        {...hover("soma")} />
      {/* Dendrites */}
      {[-2, -1, 0, 1, 2].map((i) => (
        <motion.line key={i} x1="80" y1="120" x2={20 + Math.abs(i) * 5} y2={120 + i * 30}
          stroke="#DB2777" strokeWidth="2"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
          {...hover("dendrite")} />
      ))}
      {/* Axon */}
      <motion.line x1="110" y1="120" x2="240" y2="120" stroke="#A78BFA" strokeWidth="3"
        animate={{ strokeDashoffset: [20, 0] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        strokeDasharray="6 4"
        {...hover("axon")} />
      {/* Myelin sheaths */}
      {[0, 1, 2].map((i) => (
        <motion.ellipse key={i} cx={140 + i * 35} cy="120" rx="14" ry="8" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="1.5"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
          style={{ transformOrigin: `${140 + i * 35}px 120px` }}
          {...hover("myeline")} />
      ))}
      {/* Synaptic terminal */}
      <motion.circle cx="260" cy="120" r="12" fill="#BBF7D0" stroke="#16A34A" strokeWidth="2"
        animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        style={{ transformOrigin: "260px 120px" }}
        {...hover("synapse")} />
      {/* Neurotransmitter particles */}
      {[0, 1, 2].map((i) => (
        <motion.circle key={i} cx="270" cy="120" r="2" fill="#16A34A"
          animate={{ cx: [270, 285, 285], cy: [120, 120 + (i - 1) * 8, 120 + (i - 1) * 12], opacity: [1, 0.5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }} />
      ))}
    </svg>
  );
}

// ── Generic fallback — labeled parts as animated bubbles ──
function GenericSchema({ parts, activePart, setActivePart }) {
  const colors = ["#FBCFE8", "#C7D2FE", "#FEF9C3", "#BBF7D0", "#FCD34D", "#BBF7D0", "#FECACA", "#BAE6FD"];
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Central concept circle */}
      <motion.circle cx="150" cy="120" r="35" fill="#EDE9FE" stroke="#A685E2" strokeWidth="2.5"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 3 }}
        style={{ transformOrigin: "150px 120px" }} />
      {(parts || []).slice(0, 6).map((p, i) => {
        const angle = (i / Math.min(parts.length, 6)) * Math.PI * 2 - Math.PI / 2;
        const cx = 150 + Math.cos(angle) * 90;
        const cy = 120 + Math.sin(angle) * 70;
        const color = colors[i % colors.length];
        return (
          <g key={p.id || i}>
            <motion.line x1="150" y1="120" x2={cx} y2={cy} stroke="#D3C5F3" strokeWidth="1.5" strokeDasharray="4 3"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
            <motion.circle cx={cx} cy={cy} r="22" fill={color} stroke="#fff" strokeWidth="2"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.3 }}
              style={{ transformOrigin: `${cx}px ${cy}px`, cursor: "pointer" }}
              onMouseEnter={() => setActivePart(p.id)}
              onMouseLeave={() => setActivePart(null)}
              onClick={() => setActivePart(p.id)} />
            <text x={cx} y={cy + 2} textAnchor="middle" fontSize="8" fill="#2A1F45" fontWeight="bold">
              {(p.label || "").slice(0, 12)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const SCHEMA_RENDERERS = {
  cellule: CellSchema,
  mitochondrie: MitochondrieSchema,
  atome: AtomeSchema,
  photosynthese: PhotosyntheseSchema,
  reaction_chimique: ReactionChimiqueSchema,
  adn: AdnSchema,
  neurone: NeuroneSchema,
};

export default function ScienceSchemaViewer({ concept = "generic", parts = [], title, description }) {
  const [activePart, setActivePart] = useState(null);
  const Renderer = SCHEMA_RENDERERS[concept] || GenericSchema;
  const activePartData = (parts || []).find((p) => p.id === activePart);

  return (
    <div className="rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-md">
      {title && (
        <div className="flex items-center gap-2 mb-2">
          <Microscope className="w-4 h-4 text-emerald-600" />
          <h4 className="font-heading font-bold text-sm text-[#2A1F45]">{title}</h4>
        </div>
      )}
      {description && (
        <p className="text-xs text-slate-500 mb-3 font-body leading-relaxed">{description}</p>
      )}

      {/* SVG schema */}
      <div className="w-full rounded-xl bg-gradient-to-br from-emerald-50/50 to-violet-50/30 p-2" style={{ height: 260 }}>
        <Renderer parts={parts} activePart={activePart} setActivePart={setActivePart} />
      </div>

      {/* Interactive legend — shows description on hover/click */}
      <div className="mt-3 min-h-[52px]">
        <AnimatePresence mode="wait">
          {activePartData ? (
            <motion.div
              key={activePartData.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3"
            >
              <p className="text-xs font-bold text-emerald-700 mb-0.5">{activePartData.label}</p>
              <p className="text-xs text-slate-600 font-body leading-relaxed">{activePartData.description}</p>
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-xs text-slate-400 font-body"
            >
              <span className="text-base">👆</span>
              Survole ou clique sur une partie du schéma pour voir sa description
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Parts list — clickable labels */}
      {parts.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {parts.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePart(activePart === p.id ? null : p.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition border ${
                activePart === p.id
                  ? "bg-emerald-200 text-emerald-800 border-emerald-400"
                  : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}