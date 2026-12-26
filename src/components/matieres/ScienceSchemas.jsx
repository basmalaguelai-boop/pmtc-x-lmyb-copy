import { motion } from "framer-motion";

// Un schéma n'est affiché que si le chapitre parle VRAIMENT de la notion.
// On compare des MOTS ENTIERS (et non des bouts de lettres) : « action »,
// « tension », « information » ou « lithosphérique » ne déclenchent plus le
// schéma de l'ion, qui affichait un atome hors sujet.
const SCHEMA_KEYWORDS = [
  ["tectonique", ["seisme", "seismes", "volcan", "volcanisme", "tectonique", "plaques", "lithosphere", "dorsale", "faille"]],
  ["adn", ["adn", "genetique", "genome", "heredite", "chromosome", "chromosomes", "gene", "genes", "mutation"]],
  ["cellule", ["cellule", "cellules", "cellulaire", "mitose", "meiose"]],
  ["nerveux", ["nerveux", "nerveuse", "neurone", "neurones", "cerveau", "reflexe", "synapse"]],
  ["digestion", ["digestion", "digestif", "nutriments", "intestin", "estomac"]],
  ["respiration", ["respiration", "respiratoire", "gazeux", "poumon", "poumons", "alveole", "alveoles", "dioxygene"]],
  ["circulation", ["circulation", "sang", "sanguin", "coeur", "artere", "arteres", "veine", "veines"]],
  ["ion", ["ion", "ions", "ionique", "ph", "acide", "acides", "basique", "basiques"]],
  ["atome", ["atome", "atomes", "atomique", "molecule", "molecules", "particulaire"]],
  ["mole", ["mole", "moles", "molaire", "concentration", "dilution", "titrage", "solute", "solutes"]],
  ["circuit", ["electrique", "electriques", "circuit", "circuits", "ohm", "tension", "intensite", "pile", "dipole", "courant"]],
  ["refraction", ["refraction", "lentille", "lentilles", "optique", "spectre", "dispersion", "dioptre"]],
  ["lumiere", ["lumiere", "lumineux", "couleur", "couleurs", "ombre", "ombres", "eclairement", "vision", "oeil"]],
  ["energie", ["energie", "energies", "puissance", "cinetique", "joule", "rendement", "combustion"]],
  ["mouvement", ["mouvement", "mouvements", "vitesse", "trajectoire", "referentiel", "force", "forces", "gravitation", "poids", "chute"]],
];

function normalize(text) {
  return (text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function matchSchema(chapter, description) {
  const text = normalize(`${chapter || ""} ${description || ""}`);
  for (const [key, words] of SCHEMA_KEYWORDS) {
    if (words.some((word) => new RegExp(`\\b${word}\\b`).test(text))) return key;
  }
  return null;
}

// ── SVG Schemas ──

function CirculationSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Body outline */}
      <ellipse cx="200" cy="130" rx="60" ry="100" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
      {/* Heart */}
      <path d="M185,100 C175,85 155,90 155,110 C155,130 185,145 200,155 C215,145 245,130 245,110 C245,90 225,85 215,100 C210,95 205,95 200,100 C195,95 190,95 185,100 Z" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
      {/* Vessels - arteries (red) */}
      <path d="M200,105 Q170,70 120,50" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
      <path d="M200,105 Q230,70 280,50" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
      {/* Veins (blue) */}
      <path d="M200,150 Q170,200 120,230" fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
      <path d="M200,150 Q230,200 280,230" fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
      {/* Labels */}
      <text x="200" y="130" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Cœur</text>
      <text x="110" y="45" textAnchor="end" fontSize="8" fill="#EF4444" fontWeight="bold">Artères →</text>
      <text x="290" y="45" fontSize="8" fill="#EF4444" fontWeight="bold">← Artères</text>
      <text x="110" y="240" textAnchor="end" fontSize="8" fill="#3B82F6" fontWeight="bold">Veines →</text>
      <text x="290" y="240" fontSize="8" fill="#3B82F6" fontWeight="bold">← Veines</text>
      {/* Arrows */}
      <text x="200" y="95" textAnchor="middle" fontSize="7" fill="#EF4444">↑ sang oxygéné</text>
      <text x="200" y="170" textAnchor="middle" fontSize="7" fill="#3B82F6">↓ sang dés-oxygéné</text>
    </svg>
  );
}

function RespirationSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Trachea */}
      <rect x="190" y="20" width="20" height="50" fill="none" stroke={color} strokeWidth="2" rx="4" />
      <text x="200" y="15" textAnchor="middle" fontSize="8" fill={color} fontWeight="bold">Trachée</text>
      {/* Bronchi */}
      <path d="M200,70 Q160,80 140,100" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M200,70 Q240,80 260,100" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      {/* Left lung */}
      <ellipse cx="130" cy="140" rx="55" ry="70" fill={color} fillOpacity="0.15" stroke={color} strokeWidth="2" />
      {/* Right lung */}
      <ellipse cx="270" cy="140" rx="55" ry="70" fill={color} fillOpacity="0.15" stroke={color} strokeWidth="2" />
      {/* Alveoli (small circles) */}
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i}>
          <circle cx={105 + i * 12} cy={120 + (i % 2) * 15} r="6" fill="none" stroke={color} strokeWidth="1.5" />
          <circle cx={245 + i * 12} cy={120 + (i % 2) * 15} r="6" fill="none" stroke={color} strokeWidth="1.5" />
        </g>
      ))}
      <text x="130" y="225" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Poumon gauche</text>
      <text x="270" y="225" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Poumon droit</text>
      <text x="200" y="255" textAnchor="middle" fontSize="8" fill="#64748B">O₂ → ↑ | ↓ ← CO₂</text>
    </svg>
  );
}

function AtomeSchema({ color }) {
  return (
    <svg viewBox="0 0 300 260" className="w-full h-auto">
      {/* Orbits */}
      <ellipse cx="150" cy="130" rx="100" ry="40" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 2" />
      <ellipse cx="150" cy="130" rx="100" ry="40" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 2" transform="rotate(60 150 130)" />
      <ellipse cx="150" cy="130" rx="100" ry="40" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 2" transform="rotate(120 150 130)" />
      {/* Nucleus */}
      <circle cx="150" cy="130" r="18" fill={color} fillOpacity="0.4" stroke={color} strokeWidth="2" />
      <circle cx="144" cy="127" r="5" fill="#EF4444" />
      <circle cx="156" cy="133" r="5" fill="#3B82F6" />
      {/* Electrons */}
      <circle cx="250" cy="130" r="6" fill="#F59E0B" stroke={color} strokeWidth="1" />
      <circle cx="100" cy="95" r="6" fill="#F59E0B" stroke={color} strokeWidth="1" />
      <circle cx="100" cy="165" r="6" fill="#F59E0B" stroke={color} strokeWidth="1" />
      {/* Labels */}
      <text x="150" y="134" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">noyau</text>
      <text x="260" y="120" fontSize="8" fill="#F59E0B" fontWeight="bold">e⁻</text>
      <text x="150" y="250" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Structure de l'atome</text>
      <text x="150" y="240" textAnchor="middle" fontSize="7" fill="#64748B">protons (rouge) + neutrons (bleu) | électrons (jaune) sur orbites</text>
    </svg>
  );
}

function IonSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Bécher */}
      <line x1="86" y1="55" x2="214" y2="55" stroke={color} strokeWidth="2" />
      <path d="M86,55 L86,180 Q86,200 106,200 L194,200 Q214,200 214,180 L214,55" fill={color} fillOpacity="0.05" stroke={color} strokeWidth="2" />
      {/* Solution */}
      <path d="M88,112 L88,180 Q88,198 106,198 L194,198 Q212,198 212,180 L212,112 Z" fill="#3B82F6" fillOpacity="0.12" />
      {/* Ions mobiles */}
      <circle cx="122" cy="136" r="12" fill="#EF4444" fillOpacity="0.9" />
      <text x="122" y="140" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="bold">Na⁺</text>
      <circle cx="168" cy="158" r="12" fill="#3B82F6" fillOpacity="0.9" />
      <text x="168" y="162" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="bold">Cl⁻</text>
      <circle cx="126" cy="180" r="12" fill="#F59E0B" fillOpacity="0.9" />
      <text x="126" y="184" textAnchor="middle" fontSize="9" fill="#fff" fontWeight="bold">H⁺</text>
      <circle cx="186" cy="122" r="12" fill="#10B981" fillOpacity="0.9" />
      <text x="186" y="126" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="bold">OH⁻</text>
      <text x="150" y="224" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Solution ionique : ions libres dans l'eau</text>

      {/* Échelle de pH */}
      <defs>
        <linearGradient id="phScale" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect x="262" y="55" width="16" height="145" rx="4" fill="url(#phScale)" />
      <text x="256" y="60" textAnchor="end" fontSize="8" fill="#EF4444" fontWeight="bold">0</text>
      <text x="256" y="131" textAnchor="end" fontSize="8" fill="#22C55E" fontWeight="bold">7</text>
      <text x="256" y="203" textAnchor="end" fontSize="8" fill="#3B82F6" fontWeight="bold">14</text>
      <text x="288" y="70" fontSize="8" fill="#EF4444" fontWeight="bold">acide</text>
      <text x="288" y="133" fontSize="8" fill="#22C55E" fontWeight="bold">neutre</text>
      <text x="288" y="196" fontSize="8" fill="#3B82F6" fontWeight="bold">basique</text>
      <text x="330" y="224" textAnchor="middle" fontSize="8" fill="#64748B">pH = −log[H₃O⁺]</text>
    </svg>
  );
}

function MoleSchema({ color }) {
  // Positions fixes de particules : une mole, c'est un très grand nombre
  // d'entités identiques, pas quelques points au hasard.
  const particles = [
    [62, 78], [88, 70], [114, 82], [140, 72], [164, 84],
    [70, 104], [98, 100], [126, 108], [154, 100], [168, 116],
    [64, 132], [92, 128], [120, 136], [148, 128], [166, 144],
    [76, 160], [104, 156], [132, 164], [158, 158],
  ];
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Récipient */}
      <rect x="44" y="52" width="142" height="136" rx="10" fill={color} fillOpacity="0.05" stroke={color} strokeWidth="2" />
      {particles.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="6" fill={color} fillOpacity="0.45" stroke={color} strokeWidth="1" />
      ))}
      <text x="115" y="208" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">1 mol = 6,02 × 10²³ entités</text>

      {/* Formules */}
      <rect x="212" y="52" width="164" height="136" rx="10" fill="#fff" stroke={color} strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="294" y="80" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Quantité de matière</text>
      <text x="294" y="108" textAnchor="middle" fontSize="13" fill="#334155" fontWeight="bold">n = N / N_A</text>
      <text x="294" y="132" textAnchor="middle" fontSize="8" fill="#64748B">n en mol · N_A = 6,02 × 10²³ mol⁻¹</text>
      <text x="294" y="160" textAnchor="middle" fontSize="13" fill="#334155" fontWeight="bold">c = n / V</text>
      <text x="294" y="180" textAnchor="middle" fontSize="8" fill="#64748B">c en mol·L⁻¹ · V en L</text>
      <text x="200" y="224" textAnchor="middle" fontSize="8" fill="#64748B">Masse molaire : M = m / n (en g·mol⁻¹)</text>
    </svg>
  );
}

function CircuitSchema({ color }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-auto">
      {/* Wires */}
      <rect x="60" y="40" width="280" height="140" fill="none" stroke={color} strokeWidth="2" rx="4" />
      {/* Battery */}
      <line x1="60" y1="90" x2="60" y2="80" stroke={color} strokeWidth="4" />
      <line x1="60" y1="80" x2="60" y2="70" stroke={color} strokeWidth="8" />
      <line x1="60" y1="90" x2="60" y2="100" stroke={color} strokeWidth="8" />
      <text x="40" y="95" textAnchor="end" fontSize="9" fill={color} fontWeight="bold">U (V)</text>
      {/* Resistor */}
      <rect x="180" y="35" width="40" height="14" fill="none" stroke={color} strokeWidth="2" />
      <text x="200" y="28" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">R (Ω)</text>
      {/* Ammeter */}
      <circle cx="340" cy="110" r="14" fill="white" stroke={color} strokeWidth="2" />
      <text x="340" y="114" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">A</text>
      {/* Current arrows */}
      <text x="120" y="35" fontSize="8" fill="#EF4444" fontWeight="bold">→ I</text>
      <text x="120" y="190" fontSize="8" fill="#EF4444" fontWeight="bold">← I</text>
      {/* Formula */}
      <text x="200" y="210" textAnchor="middle" fontSize="10" fill={color} fontWeight="bold">U = R × I</text>
    </svg>
  );
}

function CelluleSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Cell membrane */}
      <ellipse cx="200" cy="130" rx="170" ry="100" fill={color} fillOpacity="0.08" stroke={color} strokeWidth="2.5" />
      {/* Nucleus */}
      <circle cx="160" cy="110" r="35" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" />
      <circle cx="160" cy="110" r="8" fill={color} fillOpacity="0.5" />
      {/* Mitochondria */}
      <ellipse cx="260" cy="90" rx="25" ry="12" fill="none" stroke={color} strokeWidth="1.5" transform="rotate(20 260 90)" />
      <ellipse cx="250" cy="170" rx="25" ry="12" fill="none" stroke={color} strokeWidth="1.5" transform="rotate(-15 250 170)" />
      {/* Labels */}
      <text x="160" y="115" textAnchor="middle" fontSize="8" fill={color} fontWeight="bold">Noyau</text>
      <text x="260" y="95" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">Mitochondrie</text>
      <text x="200" y="250" textAnchor="middle" fontSize="8" fill={color} fontWeight="bold">Membrane plasmique</text>
    </svg>
  );
}

function TectoniqueSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Mantle */}
      <rect x="0" y="160" width="400" height="100" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="1" strokeDasharray="3 2" />
      <text x="200" y="220" textAnchor="middle" fontSize="8" fill={color}>Manteau (magma en mouvement)</text>
      {/* Plate 1 */}
      <polygon points="0,140 180,140 200,160 0,160" fill="#F59E0B" fillOpacity="0.3" stroke="#F59E0B" strokeWidth="2" />
      <text x="90" y="135" textAnchor="middle" fontSize="9" fill="#F59E0B" fontWeight="bold">Plaque 1</text>
      {/* Plate 2 */}
      <polygon points="220,140 400,140 400,160 200,160" fill="#3B82F6" fillOpacity="0.3" stroke="#3B82F6" strokeWidth="2" />
      <text x="310" y="135" textAnchor="middle" fontSize="9" fill="#3B82F6" fontWeight="bold">Plaque 2</text>
      {/* Boundary - divergent */}
      <polygon points="180,140 220,140 210,160 190,160" fill="#EF4444" fillOpacity="0.2" stroke="#EF4444" strokeWidth="1.5" />
      {/* Magma rising */}
      <path d="M195,160 Q200,140 205,160" fill="none" stroke="#EF4444" strokeWidth="2" markerEnd="url(#arrow)" />
      <text x="200" y="100" textAnchor="middle" fontSize="8" fill="#EF4444" fontWeight="bold">Dorsale (montée de magma)</text>
      {/* Arrows showing plate movement */}
      <line x1="120" y1="130" x2="80" y2="130" stroke="#F59E0B" strokeWidth="2" markerEnd="url(#arrow)" />
      <line x1="280" y1="130" x2="320" y2="130" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow)" />
      <defs>
        <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
        </marker>
      </defs>
    </svg>
  );
}

function ADNSchema({ color }) {
  return (
    <svg viewBox="0 0 200 260" className="w-full h-auto mx-auto" style={{ maxWidth: 200 }}>
      {/* Double helix */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
        const y = 20 + i * 26;
        const phase = i * 0.7;
        const x1 = 100 + Math.sin(phase) * 40;
        const x2 = 100 - Math.sin(phase) * 40;
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="#94A3B8" strokeWidth="2" />
            <circle cx={x1} cy={y} r="5" fill={i % 2 === 0 ? "#EF4444" : "#3B82F6"} />
            <circle cx={x2} cy={y} r="5" fill={i % 2 === 0 ? "#10B981" : "#F59E0B"} />
          </g>
        );
      })}
      {/* Backbone */}
      <path d="M60,20 Q100,46 140,72 Q100,98 60,124 Q100,150 140,176 Q100,202 60,228" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 2" opacity="0.5" />
      <text x="100" y="255" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">Double hélice d'ADN</text>
    </svg>
  );
}

function LumiereSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Écran */}
      <rect x="336" y="40" width="12" height="178" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
      <text x="342" y="234" textAnchor="middle" fontSize="7" fill="#64748B">écran</text>
      {/* Source ponctuelle */}
      <circle cx="44" cy="130" r="11" fill="#FBBF24" stroke="#F59E0B" strokeWidth="2" />
      <text x="44" y="156" textAnchor="middle" fontSize="7" fill="#B45309" fontWeight="bold">source</text>
      {/* Rayons lumineux : les deux rayons rasants délimitent l'ombre */}
      <line x1="55" y1="124" x2="336" y2="47" stroke="#F59E0B" strokeWidth="1.5" />
      <line x1="55" y1="136" x2="336" y2="213" stroke="#F59E0B" strokeWidth="1.5" />
      <line x1="55" y1="130" x2="176" y2="130" stroke="#F59E0B" strokeWidth="1.5" />
      {/* Objet opaque */}
      <rect x="176" y="92" width="24" height="76" rx="3" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="2" />
      <text x="188" y="84" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">objet opaque</text>
      {/* Ombre portée */}
      <polygon points="200,92 336,49 336,211 200,168" fill="#0F172A" fillOpacity="0.16" />
      <text x="272" y="128" textAnchor="middle" fontSize="8" fill="#0F172A" fillOpacity="0.55" fontWeight="bold">ombre</text>
      <text x="272" y="140" textAnchor="middle" fontSize="7" fill="#0F172A" fillOpacity="0.55">portée</text>
      <text x="200" y="250" textAnchor="middle" fontSize="8" fill="#64748B">La lumière se propage en ligne droite : l'objet opaque arrête les rayons.</text>
    </svg>
  );
}

function RefractionSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      <defs>
        <marker id="incArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#F59E0B" />
        </marker>
        <marker id="refArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={color} />
        </marker>
      </defs>
      <rect x="18" y="30" width="364" height="112" fill="#E0F2FE" fillOpacity="0.6" />
      <rect x="18" y="142" width="364" height="86" fill="#3B82F6" fillOpacity="0.12" />
      <line x1="18" y1="142" x2="382" y2="142" stroke="#0F172A" strokeWidth="2" />
      <text x="30" y="46" fontSize="8" fill="#0284C7" fontWeight="bold">AIR · n₁ = 1,00</text>
      <text x="30" y="220" fontSize="8" fill="#1D4ED8" fontWeight="bold">EAU · n₂ = 1,33</text>
      {/* Normale au dioptre */}
      <line x1="200" y1="40" x2="200" y2="228" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x="204" y="38" fontSize="7" fill="#64748B">normale</text>
      {/* Rayon incident */}
      <line x1="112" y1="58" x2="196" y2="140" stroke="#F59E0B" strokeWidth="2.5" markerEnd="url(#incArrow)" />
      <text x="106" y="54" textAnchor="end" fontSize="7" fill="#B45309" fontWeight="bold">rayon incident</text>
      {/* Rayon réfracté : se rapproche de la normale */}
      <line x1="204" y1="144" x2="248" y2="224" stroke={color} strokeWidth="2.5" markerEnd="url(#refArrow)" />
      <text x="256" y="224" fontSize="7" fill={color} fontWeight="bold">rayon réfracté</text>
      <text x="172" y="128" textAnchor="end" fontSize="8" fill="#B45309" fontWeight="bold">i₁</text>
      <text x="210" y="178" fontSize="8" fill={color} fontWeight="bold">i₂</text>
      <rect x="238" y="52" width="136" height="34" rx="8" fill="#fff" stroke={color} strokeWidth="1.2" />
      <text x="306" y="74" textAnchor="middle" fontSize="11" fill="#334155" fontWeight="bold">n₁ sin i₁ = n₂ sin i₂</text>
      <text x="200" y="248" textAnchor="middle" fontSize="8" fill="#64748B">En passant dans un milieu plus dense, le rayon se rapproche de la normale (i₂ &lt; i₁).</text>
    </svg>
  );
}

function EnergieSchema({ color }) {
  const box = (x, title, sub) => (
    <g>
      <rect x={x} y="92" width="104" height="58" rx="10" fill={color} fillOpacity="0.08" stroke={color} strokeWidth="2" />
      <text x={x + 52} y="116" textAnchor="middle" fontSize="9" fill={color} fontWeight="bold">{title}</text>
      <text x={x + 52} y="132" textAnchor="middle" fontSize="7" fill="#64748B">{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      <defs>
        <marker id="enArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={color} />
        </marker>
        <marker id="enLoss" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#EF4444" />
        </marker>
      </defs>
      {box(18, "Source", "énergie chimique")}
      {box(148, "Convertisseur", "muscle, moteur, lampe")}
      {box(278, "Énergie utile", "mouvement, lumière")}
      <line x1="124" y1="121" x2="144" y2="121" stroke={color} strokeWidth="2" markerEnd="url(#enArrow)" />
      <line x1="254" y1="121" x2="274" y2="121" stroke={color} strokeWidth="2" markerEnd="url(#enArrow)" />
      <line x1="200" y1="152" x2="200" y2="188" stroke="#EF4444" strokeWidth="2" markerEnd="url(#enLoss)" />
      <text x="208" y="180" fontSize="7" fill="#EF4444" fontWeight="bold">pertes (chaleur)</text>
      <text x="200" y="216" textAnchor="middle" fontSize="8" fill="#64748B">Une partie de l'énergie est toujours dissipée : rendement η = E utile / E totale &lt; 1</text>
      <text x="200" y="244" textAnchor="middle" fontSize="11" fill="#334155" fontWeight="bold">E = P × t</text>
    </svg>
  );
}

function MouvementSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      <defs>
        <marker id="mvArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={color} />
        </marker>
        <marker id="mvDist" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#94A3B8" />
        </marker>
      </defs>
      {/* Référentiel (sol) */}
      <line x1="20" y1="198" x2="380" y2="198" stroke="#94A3B8" strokeWidth="2" />
      {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
        <line key={x} x1={x} y1="198" x2={x - 8} y2="210" stroke="#CBD5E1" strokeWidth="1.5" />
      ))}
      <text x="24" y="228" fontSize="7" fill="#64748B">référentiel : le sol</text>
      {/* Trajectoire */}
      <line x1="60" y1="130" x2="330" y2="130" stroke={color} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.7" />
      <text x="334" y="133" fontSize="7" fill={color}>trajectoire</text>
      {/* Deux positions successives */}
      <circle cx="96" cy="130" r="11" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
      <text x="96" y="154" textAnchor="middle" fontSize="7" fill="#64748B">t</text>
      <circle cx="288" cy="130" r="11" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
      <text x="288" y="154" textAnchor="middle" fontSize="7" fill="#64748B">t + Δt</text>
      {/* Vecteur vitesse */}
      <line x1="112" y1="108" x2="196" y2="108" stroke={color} strokeWidth="2.5" markerEnd="url(#mvArrow)" />
      <text x="154" y="100" textAnchor="middle" fontSize="8" fill={color} fontWeight="bold">vecteur vitesse</text>
      {/* Distance parcourue */}
      <line x1="96" y1="184" x2="288" y2="184" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#mvDist)" />
      <text x="192" y="178" textAnchor="middle" fontSize="8" fill="#64748B" fontWeight="bold">distance d</text>
      <text x="200" y="250" textAnchor="middle" fontSize="11" fill="#334155" fontWeight="bold">v = d / Δt</text>
    </svg>
  );
}

function NerveuxSchema({ color }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Dendrites */}
      <path d="M96,120 L60,96 M96,132 L56,132 M96,144 L62,168" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M60,96 L46,84 M56,132 L40,124 M62,168 L48,180" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      {/* Corps cellulaire */}
      <circle cx="116" cy="132" r="26" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
      <circle cx="116" cy="132" r="9" fill={color} fillOpacity="0.5" />
      {/* Axone */}
      <line x1="142" y1="132" x2="330" y2="132" stroke={color} strokeWidth="2.5" />
      {/* Gaine de myéline */}
      {[156, 196, 236, 276].map((x) => (
        <rect key={x} x={x} y="122" width="30" height="20" rx="9" fill="#fff" stroke={color} strokeWidth="1.5" />
      ))}
      {/* Terminaisons et synapse */}
      <path d="M330,132 L350,116 M330,132 L350,132 M330,132 L350,148" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <line x1="362" y1="112" x2="362" y2="152" stroke="#EF4444" strokeWidth="2" strokeDasharray="3 3" />
      <text x="366" y="102" textAnchor="middle" fontSize="7" fill="#EF4444" fontWeight="bold">synapse</text>
      {/* Labels */}
      <text x="56" y="198" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">dendrites</text>
      <text x="116" y="178" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">corps cellulaire (noyau)</text>
      <text x="196" y="106" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">axone + gaine de myéline</text>
      <text x="326" y="180" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">terminaisons</text>
      <text x="200" y="232" textAnchor="middle" fontSize="8" fill="#64748B">Le message nerveux circule dans un seul sens : dendrites → corps cellulaire → axone → synapse.</text>
    </svg>
  );
}

function DigestionSchema({ color }) {
  const label = (y, text, fromX) => (
    <g>
      <line x1={fromX} y1={y} x2="196" y2={y} stroke="#CBD5E1" strokeWidth="1" />
      <text x="200" y={y + 3} fontSize="8" fill="#475569" fontWeight="bold">{text}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 400 260" className="w-full h-auto">
      {/* Bouche */}
      <ellipse cx="112" cy="34" rx="20" ry="8" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
      {/* Œsophage */}
      <rect x="106" y="42" width="12" height="40" rx="5" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.5" />
      {/* Estomac */}
      <path d="M112,82 Q146,84 146,112 Q146,142 118,142 Q98,142 98,116 Q98,96 112,82 Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
      {/* Intestin grêle */}
      <path d="M122,142 Q122,156 104,158 Q88,160 88,172 Q88,184 104,186 Q122,188 122,198 Q122,208 138,208 Q154,208 154,196 Q154,184 140,182" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      {/* Gros intestin */}
      <path d="M168,100 L168,206 Q168,222 152,222 L84,222 Q68,222 68,206 L68,132" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" opacity="0.22" />
      {/* Légendes */}
      {label(34, "Bouche (mastication)", 134)}
      {label(62, "Œsophage", 120)}
      {label(112, "Estomac (brassage acide)", 148)}
      {label(172, "Intestin grêle (absorption)", 158)}
      {label(210, "Gros intestin (eau)", 170)}
      <text x="200" y="246" textAnchor="middle" fontSize="8" fill="#64748B">Les nutriments passent dans le sang au niveau de l'intestin grêle.</text>
    </svg>
  );
}

const SCHEMAS = {
  circulation: { component: CirculationSchema, source: "D'après Éduscol — Banque de schémas de SVT" },
  respiration: { component: RespirationSchema, source: "D'après Éduscol — Banque de schémas de SVT" },
  digestion: { component: DigestionSchema, source: "D'après Éduscol — Banque de schémas de SVT" },
  atome: { component: AtomeSchema, source: "D'après modèle de Bohr — Wikimedia Commons" },
  ion: { component: IonSchema, source: "D'après Éduscol — Physique-Chimie" },
  circuit: { component: CircuitSchema, source: "D'après Éduscol — Physique-Chimie" },
  cellule: { component: CelluleSchema, source: "D'après Éduscol — SVT / Biologie cellulaire" },
  tectonique: { component: TectoniqueSchema, source: "D'après USGS — Wikimedia Commons" },
  adn: { component: ADNSchema, source: "D'après PDB — Wikimedia Commons" },
  mole: { component: MoleSchema, source: "D'après IUPAC — Wikimedia Commons" },
  refraction: { component: RefractionSchema, source: "D'après Éduscol — Physique-Chimie" },
  lumiere: { component: LumiereSchema, source: "D'après Éduscol — Physique-Chimie" },
  energie: { component: EnergieSchema, source: "D'après Éduscol — Physique-Chimie" },
  mouvement: { component: MouvementSchema, source: "D'après Éduscol — Physique-Chimie" },
  nerveux: { component: NerveuxSchema, source: "D'après Éduscol — SVT" },
};

export default function ScienceSchemas({ chapter, subject, color, description }) {
  const schemaKey = matchSchema(chapter, description);
  if (!schemaKey) return null;

  const schema = SCHEMAS[schemaKey];
  if (!schema) return null;

  const SchemaComponent = schema.component;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl p-5 bg-white border-2 border-slate-200">
      <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700">📊 Schéma scientifique</h3>
      <div className="p-4 rounded-xl border" style={{ background: `${color}05`, borderColor: `${color}22` }}>
        <SchemaComponent color={color} description={description} />
      </div>
      <p className="text-[10px] text-slate-400 font-body mt-2 italic">Source : {schema.source}</p>
    </motion.div>
  );
}