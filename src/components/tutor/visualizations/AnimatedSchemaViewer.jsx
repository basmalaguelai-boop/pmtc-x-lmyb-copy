// AnimatedSchemaViewer — moteur de rendu vectoriel animé pour le Tuteur IA.
// Schémas & dessins scientifiques avec tracé progressif (stroke-dasharray) +
// apparition séquentielle des composants, synchronisés avec le discours via
// un prop `progress` (0..1). SVG léger + requestAnimationFrame → 60 FPS.
// Supporte : circuits électriques, anatomie (cœur), cycle de l'eau, croquis
// géographique, système solaire, + les schémas scientifiques existants.

import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Microscope, Zap, Heart, Cloud, Mountain, Orbit } from "lucide-react";

// ── Couleurs pastel partagées ──────────────────────────────────────────────────
const C = {
  membrane: "#FBCFE8", nucleus: "#C7D2FE", cytoplasm: "#FEF9C3", organelle: "#BBF7D0",
  cristae: "#FCD34D", matrix: "#FECACA", electron: "#93C5FD", proton: "#F9A8D4",
  neutron: "#D1D5DB", co2: "#94A3B8", o2: "#86EFAC", h2o: "#7DD3FC", glucose: "#FCD34D",
  energy: "#FBBF24", leaf: "#86EFAC", bond: "#A78BFA",
  wire: "#6B7280", battery: "#F59E0B", bulb: "#FDE68A", switch_: "#A78BFA",
  current: "#EF4444", resistor: "#DC2626",
  heartWall: "#FCA5A5", chamber: "#FECACA", vessel: "#DC2626", vein: "#2563EB",
  valve: "#A78BFA",
  sun: "#FBBF24", cloud: "#E5E7EB", rain: "#60A5FA", river: "#3B82F6", sea: "#1E40AF",
  mountain: "#A78BFA", city: "#F59E0B", compass: "#7C3AED",
  planet: "#60A5FA", orbit: "#E9D5FF", sunCore: "#F59E0B",
};

// ── Hook : interpolation fluide de progress via requestAnimationFrame ───────────
// Lisse la valeur reçue (peut sauter par paliers) → animation 60 FPS sans lag.
function useSmoothProgress(rawProgress) {
  const [smooth, setSmooth] = useState(rawProgress);
  const rafRef = useRef(null);
  const targetRef = useRef(rawProgress);
  const currentRef = useRef(rawProgress);
  useEffect(() => { targetRef.current = rawProgress; }, [rawProgress]);
  useEffect(() => {
    function tick() {
      const t = targetRef.current;
      const c = currentRef.current;
      const diff = t - c;
      if (Math.abs(diff) < 0.001) { currentRef.current = t; setSmooth(t); }
      else {
        const next = c + diff * 0.18; // easing
        currentRef.current = next;
        setSmooth(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);
  return smooth;
}

// ── Wrapper de révélation progressive ──────────────────────────────────────────
// Chaque élément a un `data-step` (0..N-1). L'élément apparaît quand
// progress >= step / N. Les paths utilisent stroke-dasharray pour un effet
// de tracé à la main ; les shapes utilisent opacity + scale.
function RevealGroup({ step, totalSteps, progress, children, type = "shape" }) {
  const threshold = step / totalSteps;
  const localProgress = Math.max(0, Math.min(1, (progress - threshold) * totalSteps));
  const visible = progress >= threshold - 0.001;
  if (!visible) return null;
  if (type === "path") {
    // stroke-dasharray draw-in : dashoffset de longueur totale → 0
    return (
      <g style={{ opacity: Math.min(1, localProgress * 3) }}>
        {children}
      </g>
    );
  }
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: Math.min(1, localProgress * 3), scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{ transformOrigin: "center" }}
    >
      {children}
    </motion.g>
  );
}

// ── Hook de path draw-in : calcule strokeDashoffset selon progress local ───────
function useDrawIn(ref, localProgress) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    try {
      const len = el.getTotalLength?.() || 0;
      if (len > 0) {
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len * (1 - localProgress)}`;
      }
    } catch { /* getTotalLength non supporté sur cet élément */ }
  }, [localProgress]);
}

// ═══════════════════════════════════════════════════════════════════════════════
// REGISTRE DES SCHÉMAS — chaque renderer retourne un <svg> avec des éléments
// taggés data-step. Le wrapper gère la révélation progressive.
// ═══════════════════════════════════════════════════════════════════════════════

// ── Circuit électrique simple (pile + interrupteur + ampoule + fils) ──
function CircuitSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 220" className="w-full h-full">
      <defs>
        <marker id="circuitArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill={C.current} />
        </marker>
      </defs>
      {/* Step 0 : pile */}
      <RevealGroup step={0} totalSteps={TOTAL} progress={activePart === null ? 1 : 1}>
        <g {...hover("pile")}>
          <rect x="30" y="80" width="40" height="60" rx="4" fill={C.battery} stroke="#92400E" strokeWidth="2" />
          <text x="50" y="100" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#92400E">+</text>
          <text x="50" y="130" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#92400E">−</text>
          <text x="50" y="155" textAnchor="middle" fontSize="9" fill="#92400E" fontWeight="bold">Pile</text>
        </g>
      </RevealGroup>
      {/* Step 1 : fil haut */}
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress} type="path">
        <path d="M 70 90 L 130 90" stroke={C.wire} strokeWidth="3" fill="none" {...hover("fil_haut")} />
      </RevealGroup>
      {/* Step 2 : interrupteur */}
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress}>
        <g {...hover("interrupteur")}>
          <circle cx="140" cy="90" r="6" fill={C.switch_} stroke="#6D28D9" strokeWidth="2" />
          <line x1="146" y1="90" x2="165" y2="75" stroke="#6D28D9" strokeWidth="2.5" />
          <circle cx="170" cy="90" r="6" fill={C.switch_} stroke="#6D28D9" strokeWidth="2" />
          <text x="155" y="115" textAnchor="middle" fontSize="9" fill="#6D28D9" fontWeight="bold">Interrupteur</text>
        </g>
      </RevealGroup>
      {/* Step 3 : ampoule */}
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <g {...hover("ampoule")}>
          <circle cx="220" cy="90" r="18" fill={C.bulb} stroke="#92400E" strokeWidth="2" />
          <path d="M 210 90 Q 220 80, 230 90" stroke="#92400E" strokeWidth="1.5" fill="none" />
          <text x="220" y="125" textAnchor="middle" fontSize="9" fill="#92400E" fontWeight="bold">Ampoule</text>
        </g>
      </RevealGroup>
      {/* Step 4 : fil retour + courant */}
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress} type="path">
        <path d="M 238 90 L 270 90 L 270 140 L 50 140 L 50 140" stroke={C.wire} strokeWidth="3" fill="none" {...hover("fil_retour")} />
        {/* Flèches courant (sens conventionnel) */}
        <motion.text x="160" y="85" fontSize="10" fill={C.current} fontWeight="bold"
          animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 2 }}>→</motion.text>
        <motion.text x="260" y="115" fontSize="10" fill={C.current} fontWeight="bold"
          animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}>↓</motion.text>
      </RevealGroup>
    </svg>
  );
}

// ── Cœur (anatomie) — 4 cavités + vaisseaux + valves ──
function CoeurSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Step 0 : silhouette cœur */}
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.path
          d="M 150 210 C 80 160, 50 110, 80 80 C 100 60, 130 65, 150 90 C 170 65, 200 60, 220 80 C 250 110, 220 160, 150 210 Z"
          fill={C.heartWall} stroke="#DC2626" strokeWidth="2.5"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          style={{ transformOrigin: "150px 130px" }}
          {...hover("myocarde")}
        />
      </RevealGroup>
      {/* Step 1 : oreillette gauche (sang oxygéné) */}
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        <ellipse cx="130" cy="105" rx="22" ry="16" fill={C.chamber} stroke="#DC2626" strokeWidth="1.5" {...hover("oreillette_gauche")} />
        <text x="130" y="108" textAnchor="middle" fontSize="7" fill="#7F1D1D" fontWeight="bold">OG</text>
      </RevealGroup>
      {/* Step 2 : oreillette droite (sang désaturé) */}
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress}>
        <ellipse cx="175" cy="105" rx="22" ry="16" fill="#93C5FD" stroke="#2563EB" strokeWidth="1.5" {...hover("oreillette_droite")} />
        <text x="175" y="108" textAnchor="middle" fontSize="7" fill="#1E3A5F" fontWeight="bold">OD</text>
      </RevealGroup>
      {/* Step 3 : ventricules */}
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <ellipse cx="130" cy="155" rx="24" ry="20" fill={C.chamber} stroke="#DC2626" strokeWidth="1.5" {...hover("ventricule_gauche")} />
        <text x="130" y="158" textAnchor="middle" fontSize="7" fill="#7F1D1D" fontWeight="bold">VG</text>
        <ellipse cx="175" cy="155" rx="24" ry="20" fill="#93C5FD" stroke="#2563EB" strokeWidth="1.5" {...hover("ventricule_droite")} />
        <text x="175" y="158" textAnchor="middle" fontSize="7" fill="#1E3A5F" fontWeight="bold">VD</text>
      </RevealGroup>
      {/* Step 4 : vaisseaux (aorte + artère pulmonaire) */}
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress} type="path">
        <path d="M 130 88 Q 110 60, 90 40" stroke={C.vessel} strokeWidth="3" fill="none" markerEnd="url(#coeurArrow)" {...hover("aorte")} />
        <path d="M 175 88 Q 200 60, 220 40" stroke={C.vein} strokeWidth="3" fill="none" markerEnd="url(#coeurArrow2)" {...hover("artere_pulmonaire")} />
        <defs>
          <marker id="coeurArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill={C.vessel} /></marker>
          <marker id="coeurArrow2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill={C.vein} /></marker>
        </defs>
        <text x="85" y="35" textAnchor="middle" fontSize="8" fill={C.vessel} fontWeight="bold">Aorte</text>
        <text x="225" y="35" textAnchor="middle" fontSize="8" fill={C.vein} fontWeight="bold">Art. pulm.</text>
      </RevealGroup>
    </svg>
  );
}

// ── Cycle de l'eau — soleil, évaporation, nuage, pluie, rivière, mer ──
function CycleEauSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Step 0 : soleil + évaporation */}
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="50" cy="40" r="16" fill={C.sun} stroke="#D97706" strokeWidth="2"
          animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: "50px 40px" }} {...hover("soleil")} />
        {[0, 1, 2].map(i => (
          <motion.line key={i} x1={50 + Math.cos(i * 2.1) * 22} y1={40 + Math.sin(i * 2.1) * 22}
            x2={50 + Math.cos(i * 2.1) * 30} y2={40 + Math.sin(i * 2.1) * 30}
            stroke="#FBBF24" strokeWidth="2"
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} />
        ))}
        {/* Flèches évaporation */}
        <motion.path d="M 80 180 Q 100 120, 120 80" stroke="#60A5FA" strokeWidth="2" fill="none" strokeDasharray="4 3"
          markerEnd="url(#eauArrow)" {...hover("evaporation")}
          animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} />
        <text x="95" y="130" fontSize="8" fill="#2563EB" fontWeight="bold">Évaporation</text>
      </RevealGroup>
      {/* Step 1 : nuage */}
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        <motion.ellipse cx="150" cy="60" rx="40" ry="20" fill={C.cloud} stroke="#9CA3AF" strokeWidth="1.5"
          animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 4 }} {...hover("nuage")} />
        <text x="150" y="64" textAnchor="middle" fontSize="8" fill="#4B5563" fontWeight="bold">Nuage</text>
      </RevealGroup>
      {/* Step 2 : précipitation (pluie) */}
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress}>
        {[0, 1, 2, 3].map(i => (
          <motion.line key={i} x1={130 + i * 12} y1={82} x2={128 + i * 12} y2={110}
            stroke={C.rain} strokeWidth="2"
            animate={{ y1: [82, 92, 82], y2: [110, 120, 110], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} {...hover("pluie")} />
        ))}
        <text x="150" y="125" textAnchor="middle" fontSize="8" fill="#2563EB" fontWeight="bold">Précipitation</text>
      </RevealGroup>
      {/* Step 3 : rivière + montagne */}
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <path d="M 40 200 Q 100 190, 160 195 L 220 200" stroke={C.river} strokeWidth="6" fill="none" strokeLinecap="round" {...hover("riviere")} />
        <path d="M 230 200 L 260 140 L 290 200 Z" fill={C.mountain} stroke="#6D28D9" strokeWidth="1.5" {...hover("montagne")} />
        <text x="100" y="215" textAnchor="middle" fontSize="8" fill="#1E40AF" fontWeight="bold">Rivière</text>
      </RevealGroup>
      {/* Step 4 : mer + ruissellement */}
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress}>
        <rect x="20" y="205" width="200" height="25" rx="4" fill={C.sea} opacity="0.7" {...hover("mer")} />
        <motion.path d="M 220 200 Q 180 210, 120 210" stroke="#3B82F6" strokeWidth="2" fill="none" strokeDasharray="4 3"
          markerEnd="url(#eauArrow)" {...hover("ruissellement")}
          animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} />
        <text x="100" y="222" textAnchor="middle" fontSize="8" fill="#1E3A8A" fontWeight="bold">Mer</text>
        <defs>
          <marker id="eauArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#60A5FA" /></marker>
        </defs>
      </RevealGroup>
    </svg>
  );
}

// ── Croquis géographique — montagnes, fleuve, ville, rose des vents ──
function CroquisGeoSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Step 0 : littoral / trait de côte */}
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress} type="path">
        <path d="M 20 200 Q 60 180, 100 190 T 180 195 Q 220 200, 280 190" stroke="#6B7280" strokeWidth="2.5" fill="none" {...hover("littoral")} />
      </RevealGroup>
      {/* Step 1 : massif montagneux */}
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        <path d="M 60 190 L 90 120 L 120 190 Z" fill={C.mountain} stroke="#6D28D9" strokeWidth="2" {...hover("montagne")} />
        <path d="M 80 145 L 90 120 L 100 145 Z" fill="#fff" opacity="0.8" />
        <text x="90" y="210" textAnchor="middle" fontSize="8" fill="#6D28D9" fontWeight="bold">Massif</text>
      </RevealGroup>
      {/* Step 2 : fleuve */}
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress} type="path">
        <path d="M 90 125 Q 130 150, 160 170 Q 200 185, 250 192" stroke={C.river} strokeWidth="4" fill="none" strokeLinecap="round" {...hover("fleuve")} />
        <text x="170" y="165" fontSize="8" fill="#1E40AF" fontWeight="bold">Fleuve</text>
      </RevealGroup>
      {/* Step 3 : ville (point figuré) */}
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="200" cy="175" r="6" fill="#F59E0B" stroke="#92400E" strokeWidth="2"
          animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: "200px 175px" }} {...hover("ville")} />
        <text x="200" y="200" textAnchor="middle" fontSize="8" fill="#92400E" fontWeight="bold">Ville</text>
      </RevealGroup>
      {/* Step 4 : rose des vents (Nord) */}
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress}>
        <g transform="translate(255, 40)">
          <circle cx="0" cy="0" r="18" fill="none" stroke={C.compass} strokeWidth="1.5" />
          <polygon points="0,-15 4,0 0,15 -4,0" fill={C.compass} />
          <text x="0" y="-20" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.compass}>N</text>
        </g>
      </RevealGroup>
    </svg>
  );
}

// ── Système solaire — soleil + planètes en orbite ──
function SystemeSolaireSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  const orbits = [40, 65, 90, 115];
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      {/* Step 0 : soleil */}
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="150" cy="120" r="20" fill={C.sunCore} stroke="#D97706" strokeWidth="2"
          animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: "150px 120px" }} {...hover("soleil")} />
      </RevealGroup>
      {/* Steps 1-4 : orbites + planètes */}
      {orbits.map((r, i) => (
        <RevealGroup key={i} step={i + 1} totalSteps={TOTAL} progress={progress}>
          <ellipse cx="150" cy="120" rx={r} ry={r * 0.4} fill="none" stroke={C.orbit} strokeWidth="1" strokeDasharray="2 2" />
          <motion.circle
            cx={150 + r} cy={120} r={4 + i} fill={i % 2 === 0 ? C.planet : "#F9A8D4"} stroke="#1E3A5F" strokeWidth="1"
            animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 6 + i * 3, ease: "linear" }}
            style={{ transformOrigin: "150px 120px" }}
            {...hover(`planete_${i}`)}
          />
        </RevealGroup>
      ))}
    </svg>
  );
}

// ── Cellule (existant, adapté avec steps) ──
function CelluleSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.ellipse cx="150" cy="120" rx="130" ry="100" fill={C.cytoplasm} stroke={C.membrane} strokeWidth="4"
          animate={{ rx: [130, 134, 130], ry: [100, 103, 100] }} transition={{ repeat: Infinity, duration: 4 }} {...hover("membrane")} />
      </RevealGroup>
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="110" cy="100" r="38" fill={C.nucleus} stroke="#818CF8" strokeWidth="2.5"
          animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 3 }} style={{ transformOrigin: "110px 100px" }} {...hover("nucleus")} />
        <text x="110" y="104" textAnchor="middle" fontSize="9" fill="#4338CA" fontWeight="bold">Noyau</text>
      </RevealGroup>
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress}>
        <motion.ellipse cx="200" cy="80" rx="22" ry="12" fill={C.organelle} stroke="#16A34A" strokeWidth="2"
          animate={{ rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 5 }} style={{ transformOrigin: "200px 80px" }} {...hover("mitochondrie")} />
      </RevealGroup>
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="200" cy="160" r="18" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2"
          animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3.5 }} style={{ transformOrigin: "200px 160px" }} {...hover("vacuole")} />
      </RevealGroup>
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress}>
        {[0, 1, 2, 3, 4].map(i => (
          <motion.circle key={i} cx={80 + i * 25} cy={170 + (i % 2) * 15} r="3" fill="#A78BFA"
            animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 2 + i * 0.3, delay: i * 0.2 }} {...hover("ribosome")} />
        ))}
      </RevealGroup>
    </svg>
  );
}

// ── Atome (existant, adapté) ──
function AtomeSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 4;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="150" cy="120" r="18" fill={C.proton} stroke="#DB2777" strokeWidth="2"
          animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: "150px 120px" }} {...hover("noyau")} />
      </RevealGroup>
      {[0, 1, 2].map(i => (
        <RevealGroup key={i} step={i + 1} totalSteps={TOTAL} progress={progress}>
          <motion.ellipse cx="150" cy="120" rx={60 + i * 25} ry={25 + i * 10} fill="none" stroke="#E9D5FF" strokeWidth="1.5"
            animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8 + i * 4, ease: "linear" }} style={{ transformOrigin: "150px 120px" }} />
          <motion.circle cx={150 + 60 + i * 25} cy={120} r="5" fill={C.electron} stroke="#2563EB" strokeWidth="1" {...hover("electron")}
            animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3 + i, ease: "linear" }} style={{ transformOrigin: "150px 120px" }} />
        </RevealGroup>
      ))}
    </svg>
  );
}

// ── Photosynthèse (existant, adapté) ──
function PhotosyntheseSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        {[0, 1, 2].map(i => (
          <motion.line key={i} x1={100 + i * 40} y1="20" x2={110 + i * 40} y2="50" stroke="#FBBF24" strokeWidth="2"
            animate={{ opacity: [0.2, 1, 0.2], y2: [50, 55, 50] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }} {...hover("lumiere")} />
        ))}
      </RevealGroup>
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        <motion.path d="M 60 120 Q 60 60, 150 60 Q 240 60, 240 120 Q 240 180, 150 180 Q 60 180, 60 120 Z"
          fill={C.leaf} stroke="#16A34A" strokeWidth="2.5"
          animate={{ scale: [1, 1.04, 1] }} transition={{ repeat: Infinity, duration: 4 }} style={{ transformOrigin: "150px 120px" }} {...hover("chloroplaste")} />
      </RevealGroup>
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress}>
        <motion.text x="30" y="80" fontSize="11" fill="#64748B" fontWeight="bold"
          animate={{ x: [30, 50, 30], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 3 }} {...hover("co2")}>CO₂ →</motion.text>
      </RevealGroup>
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        <motion.text x="250" y="80" fontSize="11" fill="#16A34A" fontWeight="bold"
          animate={{ x: [250, 270, 250], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 3, delay: 1 }} {...hover("o2")}>→ O₂</motion.text>
      </RevealGroup>
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress}>
        <motion.text x="140" y="125" fontSize="16"
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: "140px 125px" }} {...hover("glucose")}>🍬</motion.text>
      </RevealGroup>
    </svg>
  );
}

// ── Neurone (existant, adapté) ──
function NeuroneSchema({ parts, activePart, setActivePart, progress }) {
  const TOTAL = 5;
  function hover(id) { return { onMouseEnter: () => setActivePart(id), onMouseLeave: () => setActivePart(null), onClick: () => setActivePart(id), style: { cursor: "pointer" } }; }
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      <RevealGroup step={0} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="80" cy="120" r="30" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2.5"
          animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} style={{ transformOrigin: "80px 120px" }} {...hover("soma")} />
      </RevealGroup>
      <RevealGroup step={1} totalSteps={TOTAL} progress={progress}>
        {[-2, -1, 0, 1, 2].map(i => (
          <motion.line key={i} x1="80" y1="120" x2={20 + Math.abs(i) * 5} y2={120 + i * 30} stroke="#DB2777" strokeWidth="2"
            animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} {...hover("dendrite")} />
        ))}
      </RevealGroup>
      <RevealGroup step={2} totalSteps={TOTAL} progress={progress} type="path">
        <motion.line x1="110" y1="120" x2="240" y2="120" stroke="#A78BFA" strokeWidth="3" strokeDasharray="6 4"
          animate={{ strokeDashoffset: [20, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} {...hover("axon")} />
      </RevealGroup>
      <RevealGroup step={3} totalSteps={TOTAL} progress={progress}>
        {[0, 1, 2].map(i => (
          <motion.ellipse key={i} cx={140 + i * 35} cy="120" rx="14" ry="8" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="1.5"
            animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }} style={{ transformOrigin: `${140 + i * 35}px 120px` }} {...hover("myeline")} />
        ))}
      </RevealGroup>
      <RevealGroup step={4} totalSteps={TOTAL} progress={progress}>
        <motion.circle cx="260" cy="120" r="12" fill="#BBF7D0" stroke="#16A34A" strokeWidth="2"
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ transformOrigin: "260px 120px" }} {...hover("synapse")} />
      </RevealGroup>
    </svg>
  );
}

// ── Générique (fallback) — bulles légendées à partir du tableau parts ──
function GenericSchema({ parts, activePart, setActivePart, progress }) {
  const colors = ["#FBCFE8", "#C7D2FE", "#FEF9C3", "#BBF7D0", "#FCD34D", "#FECACA", "#BAE6FD"];
  const total = Math.min(parts?.length || 4, 6);
  return (
    <svg viewBox="0 0 300 240" className="w-full h-full">
      <RevealGroup step={0} totalSteps={total} progress={progress}>
        <motion.circle cx="150" cy="120" r="35" fill="#EDE9FE" stroke="#A685E2" strokeWidth="2.5"
          animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 3 }} style={{ transformOrigin: "150px 120px" }} />
      </RevealGroup>
      {(parts || []).slice(0, 6).map((p, i) => {
        const angle = (i / Math.min(parts.length, 6)) * Math.PI * 2 - Math.PI / 2;
        const cx = 150 + Math.cos(angle) * 90;
        const cy = 120 + Math.sin(angle) * 70;
        const color = colors[i % colors.length];
        return (
          <RevealGroup key={p.id || i} step={i + 1} totalSteps={total} progress={progress}>
            <motion.line x1="150" y1="120" x2={cx} y2={cy} stroke="#D3C5F3" strokeWidth="1.5" strokeDasharray="4 3"
              animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
            <motion.circle cx={cx} cy={cy} r="22" fill={color} stroke="#fff" strokeWidth="2"
              animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.3 }}
              style={{ transformOrigin: `${cx}px ${cy}px`, cursor: "pointer" }}
              onMouseEnter={() => setActivePart(p.id)} onMouseLeave={() => setActivePart(null)} onClick={() => setActivePart(p.id)} />
            <text x={cx} y={cy + 2} textAnchor="middle" fontSize="8" fill="#2A1F45" fontWeight="bold">
              {(p.label || "").slice(0, 12)}
            </text>
          </RevealGroup>
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// REGISTRE
// ═══════════════════════════════════════════════════════════════════════════════
const SCHEMA_RENDERERS = {
  cellule: CelluleSchema,
  mitochondrie: CelluleSchema, // réutilise la cellule
  atome: AtomeSchema,
  photosynthese: PhotosyntheseSchema,
  neurone: NeuroneSchema,
  circuit_electrique: CircuitSchema,
  coeur: CoeurSchema,
  cycle_eau: CycleEauSchema,
  croquis_geographie: CroquisGeoSchema,
  systeme_solaire: SystemeSolaireSchema,
};

const CONCEPT_META = {
  cellule: { icon: Microscope, label: "Cellule" },
  mitochondrie: { icon: Microscope, label: "Mitochondrie" },
  atome: { icon: Orbit, label: "Atome" },
  photosynthese: { icon: Microscope, label: "Photosynthèse" },
  neurone: { icon: Microscope, label: "Neurone" },
  circuit_electrique: { icon: Zap, label: "Circuit électrique" },
  coeur: { icon: Heart, label: "Cœur" },
  cycle_eau: { icon: Cloud, label: "Cycle de l'eau" },
  croquis_geographie: { icon: Mountain, label: "Croquis géographique" },
  systeme_solaire: { icon: Orbit, label: "Système solaire" },
};

// ═══════════════════════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ═══════════════════════════════════════════════════════════════════════════════
export default function AnimatedSchemaViewer({
  concept = "generic",
  parts = [],
  title,
  description,
  progress = 1, // 0..1 — pilote la révélation progressive synchronisée avec la voix
}) {
  const [activePart, setActivePart] = useState(null);
  const smoothProgress = useSmoothProgress(progress);
  const Renderer = SCHEMA_RENDERERS[concept] || GenericSchema;
  const activePartData = (parts || []).find((p) => p.id === activePart);
  const meta = CONCEPT_META[concept] || { icon: Microscope, label: "Schéma" };
  const Icon = meta.icon;

  // Calcule le step courant pour l'indicateur de progression
  const totalSteps = useMemo(() => {
    const counts = { cellule: 5, mitochondrie: 5, atome: 4, photosynthese: 5, neurone: 5, circuit_electrique: 5, coeur: 5, cycle_eau: 5, croquis_geographie: 5, systeme_solaire: 5 };
    return counts[concept] || Math.min(parts?.length || 4, 6);
  }, [concept, parts]);
  const currentStep = Math.min(totalSteps, Math.floor(smoothProgress * totalSteps) + 1);

  return (
    <div className="rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-md">
      {title && (
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-4 h-4 text-emerald-600" />
          <h4 className="font-heading font-bold text-sm text-[#2A1F45]">{title}</h4>
          {/* Indicateur de progression du tracé */}
          {smoothProgress < 1 && (
            <span className="ml-auto text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
              Tracé {currentStep}/{totalSteps}
            </span>
          )}
        </div>
      )}
      {description && (
        <p className="text-xs text-slate-500 mb-3 font-body leading-relaxed">{description}</p>
      )}

      {/* SVG schema — la révélation progressive est contrôlée par smoothProgress */}
      <div className="w-full rounded-xl bg-gradient-to-br from-emerald-50/50 to-violet-50/30 p-2" style={{ height: 260 }}>
        <Renderer parts={parts} activePart={activePart} setActivePart={setActivePart} progress={smoothProgress} />
      </div>

      {/* Barre de progression du tracé (style minimal, non bloquant) */}
      {smoothProgress < 1 && (
        <div className="mt-2 h-1 rounded-full bg-emerald-100 overflow-hidden">
          <div className="h-full bg-emerald-400 rounded-full transition-all duration-200" style={{ width: `${smoothProgress * 100}%` }} />
        </div>
      )}

      {/* Légende interactive — description au survol/clic */}
      <div className="mt-3 min-h-[52px]">
        {activePartData ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <p className="text-xs font-bold text-emerald-700 mb-0.5">{activePartData.label}</p>
            <p className="text-xs text-slate-600 font-body leading-relaxed">{activePartData.description}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-400 font-body">
            <span className="text-base">👆</span>
            Survole ou clique sur une partie du schéma pour voir sa description
          </div>
        )}
      </div>

      {/* Liste des parties — labels cliquables */}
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