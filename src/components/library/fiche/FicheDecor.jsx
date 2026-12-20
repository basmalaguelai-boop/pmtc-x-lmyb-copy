import { motion } from "framer-motion";

// ── WashiTape — ruban adhésif décoratif en haut des cartes ──
export function WashiTape({ color = "#FBCFE8", rotate = -3, width = 64, className = "" }) {
  return (
    <div
      className={`absolute -top-2.5 left-1/2 z-10 pointer-events-none ${className}`}
      style={{
        width: `${width}px`,
        height: "20px",
        background: color,
        opacity: 0.6,
        transform: `translateX(-50%) rotate(${rotate}deg)`,
        borderRadius: "1px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.3) 4px, rgba(255,255,255,0.3) 8px)`,
      }}
    />
  );
}

// ── PastelBadge — pastille colorée pastel ──
export function PastelBadge({ children, color = "#7C3AED", bg, className = "", icon }) {
  const bgColor = bg || `${color}18`;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-body ${className}`}
      style={{ background: bgColor, color, border: `1px solid ${color}30` }}
    >
      {icon && <span className="text-xs">{icon}</span>}
      {children}
    </span>
  );
}

// ── SpeechBubble — bulle de dialogue avec queue ──
export function SpeechBubble({ children, color = "#EDE9FE", borderColor = "#7C3AED", tail = "bottom-left", className = "" }) {
  const tailPositions = {
    "bottom-left": { bottom: "-8px", left: "20px" },
    "bottom-right": { bottom: "-8px", right: "20px" },
    "top-left": { top: "-8px", left: "20px", transform: "rotate(180deg)" },
    "top-right": { top: "-8px", right: "20px", transform: "rotate(180deg)" },
  };
  const pos = tailPositions[tail] || tailPositions["bottom-left"];

  return (
    <div className={`relative ${className}`}>
      <div
        className="rounded-2xl p-3 relative"
        style={{ background: color, border: `1.5px solid ${borderColor}30` }}
      >
        {children}
      </div>
      <svg
        className="absolute pointer-events-none"
        style={pos}
        width="18"
        height="10"
        viewBox="0 0 18 10"
        fill="none"
      >
        <path d="M0 0 L9 9 L18 0" fill={color} stroke={`${borderColor}30`} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

// ── CurvedArrow — flèche courbe dessinée à la main (SVG) ──
export function CurvedArrow({ color = "#7C3AED", className = "", direction = "right", width = 40, height = 30 }) {
  const paths = {
    right: "M2 25 Q 20 5, 38 18 M33 12 L38 18 L32 20",
    left: "M38 25 Q 20 5, 2 18 M7 12 L2 18 L8 20",
    down: "M5 2 Q 25 15, 18 38 M12 33 L18 38 L20 32",
    up: "M5 38 Q 25 25, 18 2 M12 7 L18 2 L20 8",
  };
  return (
    <svg
      className={`inline-block ${className}`}
      width={width}
      height={height}
      viewBox="0 0 40 40"
      fill="none"
      style={{ color }}
    >
      <path
        d={paths[direction] || paths.right}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: "url(#rough)" }}
      />
    </svg>
  );
}

// ── StickyNote — note adhésive style Post-it ──
export function StickyNote({ children, color = "#FEF3C7", rotate = 2, className = "" }) {
  return (
    <div
      className={`relative rounded-sm p-3 shadow-md ${className}`}
      style={{
        background: color,
        transform: `rotate(${rotate}deg)`,
        backgroundImage: `linear-gradient(135deg, ${color} 0%, ${color} 90%, rgba(0,0,0,0.06) 100%)`,
      }}
    >
      {children}
    </div>
  );
}

// ── Pictogram — illustration emoji dans un cercle pastel ──
export function Pictogram({ emoji, bg = "#EDE9FE", size = "md", className = "" }) {
  const sizes = { sm: "w-8 h-8 text-base", md: "w-10 h-10 text-xl", lg: "w-12 h-12 text-2xl" };
  return (
    <div
      className={`flex items-center justify-center rounded-full shrink-0 ${sizes[size]} ${className}`}
      style={{ background: bg, border: "1.5px solid rgba(0,0,0,0.06)" }}
    >
      {emoji}
    </div>
  );
}

// ── DoodleUnderline — soulignement dessiné à la main (SVG) ──
export function DoodleUnderline({ color = "#7C3AED", className = "", width = "100%" }) {
  return (
    <svg
      className={`block ${className}`}
      width={width}
      height="6"
      viewBox="0 0 200 6"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M2 4 Q 50 1, 100 3 T 198 3"
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ── StarSticker — étoile décorative ──
export function StarSticker({ color = "#FCD34D", className = "", size = 16, rotate = 15 }) {
  return (
    <motion.span
      className={`inline-block ${className}`}
      style={{ fontSize: size, transform: `rotate(${rotate}deg)` }}
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
    >
      ⭐
    </motion.span>
  );
}