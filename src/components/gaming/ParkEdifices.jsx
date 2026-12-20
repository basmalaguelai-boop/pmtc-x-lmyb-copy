// Pavillons 3D illustrés (SVG vectoriel premium) pour le Parc du Cerveau.
// Pas de cartes plates : chaque matière = un édifice stylisé vivant.

export function FerrisWheel() {
  const cabins = [0, 60, 120, 180, 240, 300].map((a) => {
    const rad = (a * Math.PI) / 180;
    return { x: 120 + 76 * Math.cos(rad), y: 116 + 76 * Math.sin(rad), g: ["π", "√", "∑", "∆", "∠", "ƒ"][a / 60] };
  });
  return (
    <svg viewBox="0 0 240 320" className="w-full h-full drop-shadow-xl">
      <defs>
        <linearGradient id="fwBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C4B5FD" /><stop offset="1" stopColor="#A78BFA" /></linearGradient>
        <radialGradient id="fwCab" cx="35%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#EDE9FE" /></radialGradient>
      </defs>
      <polygon points="96,300 144,300 132,250 108,250" fill="url(#fwBase)" />
      <polygon points="120,250 84,300 156,300" fill="#A78BFA" opacity="0.65" />
      <circle cx="120" cy="116" r="80" fill="#F5F3FF" opacity="0.45" />
      <circle cx="120" cy="116" r="80" fill="none" stroke="#C4B5FD" strokeWidth="6" />
      {cabins.map((c, i) => <line key={`s${i}`} x1="120" y1="116" x2={c.x} y2={c.y} stroke="#C4B5FD" strokeWidth="3" opacity="0.6" />)}
      {cabins.map((c, i) => (
        <g key={`c${i}`}>
          <circle cx={c.x} cy={c.y} r="15" fill="url(#fwCab)" stroke="#A78BFA" strokeWidth="2.5" />
          <text x={c.x} y={c.y + 5} fontSize="13" fontWeight="800" fill="#6D28D9" textAnchor="middle">{c.g}</text>
        </g>
      ))}
      <circle cx="120" cy="116" r="10" fill="#A78BFA" />
      <circle cx="120" cy="116" r="4" fill="#fff" />
    </svg>
  );
}

export function ScienceDome() {
  return (
    <svg viewBox="0 0 240 320" className="w-full h-full drop-shadow-xl">
      <defs>
        <linearGradient id="domeGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.92" /><stop offset="1" stopColor="#A5F3FC" stopOpacity="0.5" /></linearGradient>
        <radialGradient id="domeGlow" cx="50%" cy="40%"><stop offset="0" stopColor="#A5F3FC" stopOpacity="0.6" /><stop offset="1" stopColor="#A5F3FC" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="120" cy="150" r="108" fill="url(#domeGlow)" />
      <rect x="42" y="252" width="156" height="28" rx="10" fill="#BAE6FD" />
      <rect x="42" y="252" width="156" height="8" rx="4" fill="#fff" opacity="0.6" />
      <path d="M 42 252 A 78 88 0 0 1 198 252 Z" fill="url(#domeGlass)" stroke="#7DD3FC" strokeWidth="2" />
      <path d="M 120 164 Q 82 204 42 252" fill="none" stroke="#7DD3FC" strokeWidth="1.5" opacity="0.55" />
      <path d="M 120 164 Q 158 204 198 252" fill="none" stroke="#7DD3FC" strokeWidth="1.5" opacity="0.55" />
      <g transform="translate(92,208)">
        <path d="M 0 0 L 0 12 L -11 30 L 33 30 L 22 12 L 22 0 Z" fill="#A7F3D0" opacity="0.9" />
        <rect x="3" y="-6" width="16" height="8" rx="2" fill="#A7F3D0" />
        <circle cx="11" cy="22" r="2" fill="#fff" opacity="0.7" />
      </g>
      <g transform="translate(150,200)">
        <path d="M 0 0 L 0 14 L -9 26 L 27 26 L 18 14 L 18 0 Z" fill="#FBCFE8" opacity="0.9" />
        <rect x="2" y="-6" width="14" height="8" rx="2" fill="#FBCFE8" />
        <circle cx="9" cy="18" r="1.8" fill="#fff" opacity="0.7" />
      </g>
      <circle cx="120" cy="168" r="4" fill="#fff" opacity="0.6" />
      <circle cx="100" cy="178" r="3" fill="#fff" opacity="0.5" />
      <circle cx="142" cy="174" r="2.5" fill="#fff" opacity="0.5" />
      <ellipse cx="120" cy="286" rx="86" ry="11" fill="none" stroke="#5EEAD4" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

export function TimeMachine() {
  return (
    <svg viewBox="0 0 240 320" className="w-full h-full drop-shadow-xl">
      <defs>
        <linearGradient id="tmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FEF3C7" /><stop offset="1" stopColor="#FCD34D" /></linearGradient>
      </defs>
      <rect x="70" y="272" width="100" height="18" rx="6" fill="#F59E0B" opacity="0.8" />
      <rect x="74" y="172" width="12" height="100" rx="3" fill="url(#tmBody)" />
      <rect x="154" y="172" width="12" height="100" rx="3" fill="url(#tmBody)" />
      <rect x="92" y="150" width="56" height="122" rx="8" fill="url(#tmBody)" />
      <circle cx="120" cy="118" r="40" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="4" />
      <circle cx="120" cy="118" r="40" fill="none" stroke="#FBBF24" strokeWidth="1" strokeDasharray="2,6" opacity="0.6" />
      <line x1="120" y1="118" x2="120" y2="90" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
      <line x1="120" y1="118" x2="142" y2="118" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
      <circle cx="120" cy="118" r="4" fill="#B45309" />
      {[12, 3, 6, 9].map((n, i) => {
        const a = (i * 90 - 90) * Math.PI / 180;
        return <text key={n} x={120 + 33 * Math.cos(a)} y={120 + 33 * Math.sin(a) + 4} fontSize="9" fontWeight="800" fill="#B45309" textAnchor="middle">{n}</text>;
      })}
      <polygon points="84,150 156,150 120,118" fill="#F59E0B" />
      <polygon points="110,118 130,118 120,102" fill="#FBBF24" />
      <g transform="translate(120,238)" opacity="0.7">
        <circle r="13" fill="none" stroke="#B45309" strokeWidth="3" />
        {Array.from({ length: 6 }).map((_, k) => <rect key={k} x="-2" y="-17" width="4" height="6" fill="#B45309" transform={`rotate(${k * 60})`} />)}
      </g>
    </svg>
  );
}