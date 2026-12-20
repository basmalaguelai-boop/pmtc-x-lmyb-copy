// CrayonDoodleBackground — Pastel Crayon Handdrawn Aesthetic background.
// Dark/charcoal or theme-aware base + grainy paper texture + crayon doodles around the perimeter.
// Center stays clear for content. Theme-aware via CSS variable --background.

import { motion } from "framer-motion";

// ── Crayon SVG filter — gives slightly rough, hand-drawn edges ──
const CRAYON_FILTER = (
  <defs>
    <filter id="crayon-rough">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

// ── Doodle shapes (viewBox 0 0 100 100) ──
function MultiStar({ color, size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M50,8 L58,34 L86,36 L64,54 L72,82 L50,64 L28,82 L36,54 L14,36 L42,34 Z"
          fill={color} fillOpacity={0.75} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function FourStar({ color, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M50,4 C52,30 54,48 50,50 C48,48 46,30 50,4 M96,50 C70,52 52,54 50,50 C52,48 70,46 96,50 M50,96 C48,70 46,52 50,50 C52,52 54,70 50,96 M4,50 C30,48 48,46 50,50 C48,52 30,54 4,50"
          fill={color} fillOpacity={0.7} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Spiral({ color, size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M50,50 m0,0 Q60,50 60,40 Q60,25 45,25 Q25,25 25,50 Q25,75 50,75 Q80,75 80,45 Q80,15 45,15 Q15,15 15,50"
          fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Cloud({ color, size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M20,65 Q10,65 12,52 Q12,42 25,42 Q22,30 38,30 Q48,22 58,32 Q72,28 75,42 Q88,42 86,55 Q88,68 75,68 L25,68 Q20,68 20,65 Z"
          fill={color} fillOpacity={0.5} stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Bolt({ color, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M55,5 L30,48 L48,48 L38,95 L72,40 L52,40 L62,5 Z"
          fill={color} fillOpacity={0.75} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Moon({ color, size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M65,50 A30,30 0 1,1 35,20 A22,22 0 1,0 65,50 Z"
          fill={color} fillOpacity={0.7} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Burst({ color, size = 46 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <g filter="url(#crayon-rough)">
        <path d="M50,8 L54,28 L72,18 L62,36 L84,42 L62,48 L72,66 L54,56 L50,78 L46,56 L28,66 L38,48 L16,42 L38,36 L28,18 L46,28 Z"
          fill={color} fillOpacity={0.65} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// ── Doodle layout — positioned around the perimeter, center clear ──
const DOODLES = [
  // Top Left
  { type: "MultiStar", color: "#F6A94A", top: "6%", left: "4%", size: 52, delay: 0 },
  // Top Right
  { type: "FourStar", color: "#FBE46A", top: "5%", right: "6%", size: 42, delay: 0.3 },
  { type: "Spiral", color: "#C8B4E3", top: "3%", right: "16%", size: 48, delay: 0.6 },
  // Middle Left
  { type: "FourStar", color: "#FBE46A", top: "28%", left: "3%", size: 36, delay: 0.2 },
  { type: "FourStar", color: "#F8B6C7", top: "38%", left: "7%", size: 32, delay: 0.5 },
  { type: "Burst", color: "#B5E37E", top: "22%", left: "8%", size: 44, delay: 0.8 },
  // Middle Right
  { type: "Cloud", color: "#92CBE8", top: "30%", right: "4%", size: 56, delay: 0.4 },
  { type: "Bolt", color: "#FBE46A", top: "42%", right: "8%", size: 38, delay: 0.7 },
  // Bottom Left
  { type: "FourStar", color: "#92CBE8", bottom: "8%", left: "5%", size: 38, delay: 0.1 },
  // Bottom Right
  { type: "Moon", color: "#F8B6C7", bottom: "6%", right: "5%", size: 46, delay: 0.3 },
  { type: "FourStar", color: "#B5E37E", bottom: "12%", right: "12%", size: 34, delay: 0.6 },
];

const DOODLE_MAP = { MultiStar, FourStar, Spiral, Cloud, Bolt, Moon, Burst };

export default function CrayonDoodleBackground({ children, className = "", dark = false }) {
  const bgColor = dark ? "#232120" : "hsl(var(--background))";
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: bgColor }}>
      {/* Paper grain texture overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.6'/></svg>")`,
        opacity: dark ? 0.12 : 0.06,
        mixBlendMode: "multiply",
      }} />

      {/* Hidden SVG for filter definition */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="crayon-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Doodles around perimeter */}
      {DOODLES.map((d, i) => {
        const Doodle = DOODLE_MAP[d.type];
        const pos = {};
        if (d.top) pos.top = d.top;
        if (d.bottom) pos.bottom = d.bottom;
        if (d.left) pos.left = d.left;
        if (d.right) pos.right = d.right;
        return (
          <motion.div
            key={i}
            className="absolute pointer-events-none"
            style={pos}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: d.delay, duration: 0.5, ease: "easeOut" }}
          >
            <motion.div
              animate={{ rotate: [0, 5, -3, 0], y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 4 + i * 0.3, ease: "easeInOut", delay: d.delay }}
            >
              <Doodle color={d.color} size={d.size} />
            </motion.div>
          </motion.div>
        );
      })}

      {/* Content — centered, above doodles */}
      <div className="relative z-10 h-full w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}