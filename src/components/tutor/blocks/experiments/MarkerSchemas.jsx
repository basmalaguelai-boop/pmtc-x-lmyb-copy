// Montages à repères numérotés (distillation, filtration) : le repère est posé
// sur le matériel, la légende cliquable est fournie par l'appelant.
const PARTS = {
  distillation: [
    { n: 1, x: 112, y: 98 },
    { n: 2, x: 112, y: 208 },
    { n: 3, x: 112, y: 268 },
    { n: 4, x: 232, y: 176 },
    { n: 5, x: 336, y: 278 },
  ],
  filtration: [
    { n: 1, x: 168, y: 150 },
    { n: 2, x: 168, y: 172 },
    { n: 3, x: 170, y: 262 },
    { n: 4, x: 170, y: 292 },
  ],
};

export const MARKER_LABELS = {
  distillation: ["Thermomètre", "Ballon", "Chauffe-ballon", "Réfrigérant", "Erlenmeyer"],
  filtration: ["Entonnoir", "Papier filtre", "Erlenmeyer", "Filtrat"],
};

function Marker({ n, x, y, active }) {
  return (
    <g>
      <circle cx={x} cy={y} r={active ? 13 : 11} fill={active ? "#7C3AED" : "#FFFFFF"} stroke="#7C3AED" strokeWidth="1.8" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={active ? "#FFFFFF" : "#7C3AED"}>{n}</text>
    </g>
  );
}

function Distillation({ active }) {
  return (
    <g>
      <rect x="106" y="86" width="12" height="38" rx="4" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.2" />
      <rect x="104" y="120" width="16" height="56" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" rx="2" />
      <circle cx="112" cy="212" r="36" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <path d="M84,224 A30 30 0 0 0 140,224 L140,236 A32 32 0 0 1 84,236 Z" fill="#FDE68A" opacity="0.8" />
      <rect x="104" y="172" width="16" height="14" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
      <rect x="58" y="250" width="108" height="34" rx="6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
      <line x1="70" y1="266" x2="154" y2="266" stroke="#F97316" strokeWidth="2" strokeDasharray="6 5" />
      <polygon points="128,132 148,124 320,204 300,214" fill="#DBEAFE" stroke="#64748B" strokeWidth="1.6" />
      <line x1="132" y1="128" x2="310" y2="212" stroke="#94A3B8" strokeWidth="1.4" />
      <line x1="140" y1="196" x2="156" y2="228" stroke="#60A5FA" strokeWidth="2" />
      <line x1="312" y1="196" x2="296" y2="228" stroke="#60A5FA" strokeWidth="2" />
      <polygon points="318,238 316,252 356,300 280,300 318,252" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <polygon points="300,278 336,278 356,300 280,300" fill="#BFDBFE" opacity="0.75" />
      {PARTS.distillation.map((p) => <Marker key={p.n} {...p} active={active === p.n} />)}
    </g>
  );
}

function Filtration({ active }) {
  return (
    <g>
      <polygon points="104,118 232,118 176,186 160,186" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <polygon points="118,126 218,126 176,178 160,178" fill="#FEF9C3" stroke="#EAB308" strokeWidth="1.2" strokeDasharray="4 3" />
      <rect x="160" y="186" width="16" height="42" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
      <polygon points="168,228 168,240 206,300 130,300 168,240" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <polygon points="146,282 190,282 206,300 130,300" fill="#DBEAFE" opacity="0.8" />
      <circle cx="168" cy="266" r="2.6" fill="#60A5FA" />
      <circle cx="168" cy="252" r="2.6" fill="#60A5FA" />
      {PARTS.filtration.map((p) => <Marker key={p.n} {...p} active={active === p.n} />)}
    </g>
  );
}

export const MARKER_MONTAGES = { distillation: Distillation, filtration: Filtration };