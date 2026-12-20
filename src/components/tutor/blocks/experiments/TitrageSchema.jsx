// Schéma vectoriel du montage de titrage / dosage : burette graduée + robinet,
// potence, bécher + barreau aimanté, agitateur magnétique, sonde conductimétrique.
// Chaque élément porte une étiquette pastel reliée par une flèche pointillée —
// les étiquettes sont cliquables (l'appelant affiche le détail).
export const PASTELS = ["#FFF275", "#B5EAD7", "#FFB7B2", "#D6E4FF", "#FFE3C2", "#E9D5FF", "#C7F0F5", "#FDE2F3"];

// ax/ay = point exact sur le matériel ; chip = position de l'étiquette.
export const TITRAGE_PARTS = [
  { n: 1, label: "Burette graduée", match: /burette|gradue/i, ax: 188, ay: 70, chip: { x: 200, y: 56 } },
  { n: 2, label: "Solution titrante", match: /titrant|solution/i, ax: 186, ay: 160, chip: { x: 200, y: 112 } },
  { n: 3, label: "Robinet", match: /robinet/i, ax: 166, ay: 246, chip: { x: 20, y: 226 } },
  { n: 4, label: "Sonde conductimétrique", match: /sonde|conductim|électrode|ph.?m[èe]tre/i, ax: 208, ay: 268, chip: { x: 236, y: 236 } },
  { n: 5, label: "Bécher", match: /b[ée]cher/i, ax: 130, ay: 312, chip: { x: 20, y: 296 } },
  { n: 6, label: "Barreau aimanté", match: /barreau/i, ax: 162, ay: 334, chip: { x: 12, y: 330 } },
  { n: 7, label: "Agitateur magnétique", match: /agitateur/i, ax: 176, ay: 351, chip: { x: 12, y: 366 } },
  { n: 8, label: "Potence", match: /potence|support/i, ax: 350, ay: 305, chip: { x: 352, y: 330 } },
];

const FONT = "Montserrat, Helvetica, Arial, sans-serif";

function Chip({ part, color, active, onSelect }) {
  const w = Math.max(52, part.label.length * 6.1 + 18);
  const { x, y } = part.chip;
  const isLeft = x + w / 2 < part.ax;
  return (
    <g onClick={() => onSelect(part.n)} style={{ cursor: "pointer" }}>
      <line
        x1={isLeft ? x + w : x}
        y1={y + 11}
        x2={part.ax}
        y2={part.ay}
        stroke={active ? "#7C3AED" : "#C4B5FD"}
        strokeWidth={active ? 1.7 : 1}
        strokeDasharray="4 3"
      />
      <circle cx={part.ax} cy={part.ay} r={active ? 4.4 : 3.2} fill={active ? "#7C3AED" : "#A78BFA"} stroke="#FFFFFF" strokeWidth="1.3" />
      <rect x={x} y={y} width={w} height={22} rx={8} fill={color} stroke={active ? "#7C3AED" : "#EDE8F7"} strokeWidth={active ? 1.6 : 1} />
      <text x={x + 9} y={y + 15} fontSize="11.5" fontWeight="600" fill="#3B2E52" fontFamily={FONT}>
        {part.label}
      </text>
    </g>
  );
}

export default function TitrageSchema({ parts = [], selected = 0, onSelect = () => {} }) {
  return (
    <g fontFamily={FONT}>
      {/* Potence : socle, tige, pince */}
      <rect x="300" y="352" width="126" height="11" rx="3" fill="#CBD5E1" />
      <rect x="347" y="40" width="9" height="314" rx="2" fill="#CBD5E1" />
      <rect x="192" y="96" width="162" height="8" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />

      {/* Burette graduée + solution titrante */}
      <rect x="170" y="40" width="18" height="196" rx="3" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
      {Array.from({ length: 11 }, (_, i) => 56 + i * 14).map((y, i) => (
        <line key={y} x1="170" y1={y} x2={i % 3 === 0 ? 184 : 178} y2={y} stroke="#94A3B8" strokeWidth="1" />
      ))}
      <rect x="171.5" y="112" width="15" height="112" fill="#DBEAFE" opacity="0.85" />

      {/* Robinet + écoulement */}
      <rect x="166" y="236" width="26" height="16" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
      <circle cx="195" cy="244" r="5" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
      <polygon points="175,252 183,252 181,268 177,268" fill="#94A3B8" />
      <circle cx="179" cy="278" r="2.6" fill="#93C5FD" />

      {/* Bécher + solution + barreau aimanté */}
      <path d="M130,286 L130,338 Q130,344 136,344 L216,344 Q222,344 222,338 L222,286" fill="none" stroke="#64748B" strokeWidth="1.8" />
      <path d="M134,300 L134,336 Q134,341 140,341 L212,341 Q218,341 218,336 L218,300 Z" fill="#DBEAFE" opacity="0.75" />
      <ellipse cx="176" cy="334" rx="18" ry="4.5" fill="#A5B4FC" />

      {/* Agitateur magnétique */}
      <rect x="118" y="346" width="116" height="10" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />

      {/* Sonde conductimétrique : tige, électrodes, fil vers le boîtier */}
      <rect x="206" y="200" width="6" height="120" rx="3" fill="#E9D5FF" stroke="#A855F7" strokeWidth="1.2" />
      <rect x="198" y="316" width="4" height="24" rx="1.5" fill="#C4B5FD" />
      <rect x="214" y="316" width="4" height="24" rx="1.5" fill="#C4B5FD" />
      <path d="M209,200 C218,190 228,186 240,184" stroke="#A855F7" strokeWidth="1.4" fill="none" />
      <circle cx="247" cy="183" r="7" fill="#F5F3FF" stroke="#A855F7" strokeWidth="1.2" />
      <text x="247" y="185.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#7C3AED">µS</text>

      {parts.map((part, i) => (
        <Chip key={part.n} part={part} color={PASTELS[i % PASTELS.length]} active={selected === part.n} onSelect={onSelect} />
      ))}
    </g>
  );
}