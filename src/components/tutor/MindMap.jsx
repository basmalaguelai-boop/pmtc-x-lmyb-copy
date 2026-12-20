import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";

// Fluo pastel palette — each branch gets its own color
const PALETTE = [
  { bg: "#FFFDE7", border: "#FFD600", text: "#5D4037", glow: "#FFD60055", line: "#FFD600", highlight: "#FFFF00" },
  { bg: "#FCE4EC", border: "#F06292", text: "#880E4F", glow: "#F0629255", line: "#F06292", highlight: "#FF69B4" },
  { bg: "#E8F5E9", border: "#66BB6A", text: "#1B5E20", glow: "#66BB6A55", line: "#66BB6A", highlight: "#00FF7F" },
  { bg: "#E3F2FD", border: "#42A5F5", text: "#0D47A1", glow: "#42A5F555", line: "#42A5F5", highlight: "#00BFFF" },
  { bg: "#F3E5F5", border: "#AB47BC", text: "#4A148C", glow: "#AB47BC55", line: "#AB47BC", highlight: "#DA70D6" },
  { bg: "#FFF3E0", border: "#FFA726", text: "#7C2D12", glow: "#FFA72655", line: "#FFA726", highlight: "#FF8C00" },
  { bg: "#E0F7FA", border: "#26C6DA", text: "#004D40", glow: "#26C6DA55", line: "#26C6DA", highlight: "#00FFFF" },
  { bg: "#FFF1F2", border: "#F87171", text: "#881337", glow: "#F8717155", line: "#F87171", highlight: "#FF6B6B" },
];

// Assign a palette color per top-level branch (children inherit parent color)
function buildColorMap(nodes) {
  const map = {};
  const root = nodes.find(n => !n.parent);
  if (!root) return map;
  const topLevel = nodes.filter(n => n.parent === root.id || n.parent === null);
  topLevel.forEach((n, i) => {
    if (!n.parent) return; // skip root itself
    map[n.id] = PALETTE[i % PALETTE.length];
  });
  // Propagate to children
  nodes.forEach(n => {
    if (n.parent && !map[n.id]) {
      // find parent's color
      let cur = n;
      while (cur.parent && !map[cur.id]) {
        cur = nodes.find(x => x.id === cur.parent) || cur;
        if (map[cur.id]) { map[n.id] = map[cur.id]; break; }
        if (!cur.parent) break;
      }
    }
  });
  return map;
}

// Layout: radial for depth=1, arc for depth=2+
function computeLayout(nodes, w, h) {
  const positions = {};
  const root = nodes.find(n => !n.parent);
  if (!root) return positions;

  const cx = w / 2;
  const cy = h / 2;
  positions[root.id] = { x: cx, y: cy, depth: 0 };

  const children = nodes.filter(n => n.parent === root.id);
  const r1 = Math.min(w * 0.36, h * 0.38);

  children.forEach((child, i) => {
    const angle = (i / Math.max(children.length, 1)) * 2 * Math.PI - Math.PI / 2;
    const x = cx + r1 * Math.cos(angle);
    const y = cy + r1 * Math.sin(angle);
    positions[child.id] = { x, y, depth: 1, angle };

    // Sub-children
    const subs = nodes.filter(n => n.parent === child.id);
    const r2 = Math.min(w * 0.16, 120);
    subs.forEach((sub, j) => {
      const spread = 0.45;
      const subAngle = angle + (j - (subs.length - 1) / 2) * spread;
      positions[sub.id] = {
        x: x + r2 * Math.cos(subAngle),
        y: y + r2 * Math.sin(subAngle),
        depth: 2,
      };

      // Sub-sub-children
      const subsubs = nodes.filter(n => n.parent === sub.id);
      subsubs.forEach((ss, k) => {
        const r3 = Math.min(w * 0.1, 80);
        const ssAngle = subAngle + (k - (subsubs.length - 1) / 2) * 0.35;
        positions[ss.id] = {
          x: positions[sub.id].x + r3 * Math.cos(ssAngle),
          y: positions[sub.id].y + r3 * Math.sin(ssAngle),
          depth: 3,
        };
      });
    });
  });

  return positions;
}

function NodeBubble({ node, pos, color, isRoot, isHighlight, size }) {
  const s = isRoot ? size.root : pos.depth === 1 ? size.branch : size.sub;
  const emojiSize = isRoot ? size.emojiRoot : pos.depth === 1 ? size.emojiBranch : size.emojiSub;
  const textSize = isRoot ? size.textRoot : pos.depth === 1 ? size.textBranch : size.textSub;

  return (
    <motion.div
      key={node.id}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.05 }}
      className="absolute flex flex-col items-center justify-center text-center"
      style={{
        left: pos.x,
        top: pos.y,
        transform: "translate(-50%, -50%)",
        width: s,
        height: s,
        borderRadius: "50%",
        background: isRoot
          ? "linear-gradient(135deg, #FFFDE7 0%, #FFF9C4 50%, #FFF176 100%)"
          : `radial-gradient(circle, white 20%, ${color.bg} 100%)`,
        border: `${isRoot ? 4 : 3}px solid ${isRoot ? "#FFD600" : isHighlight ? color.highlight : color.border}`,
        boxShadow: isHighlight
          ? `0 0 0 6px ${color.highlight}66, 0 8px 28px ${color.glow}`
          : isRoot
          ? `0 0 0 8px #FFD60030, 0 10px 32px #FFD60050`
          : `0 0 0 4px ${color.glow}, 0 6px 18px ${color.glow}`,
        padding: isRoot ? 14 : 8,
        zIndex: isRoot ? 10 : pos.depth === 1 ? 8 : 6,
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
    >
      {/* Pulsing glow ring for highlight */}
      {isHighlight && (
        <motion.div
          className="absolute rounded-full pointer-events-none"
          animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0.1, 0.7] }}
          transition={{ repeat: Infinity, duration: 0.9 }}
          style={{ inset: -16, borderRadius: "50%", background: color.highlight, filter: "blur(14px)", zIndex: -1 }}
        />
      )}
      {/* Root pulsing glow */}
      {isRoot && (
        <motion.div
          className="absolute rounded-full pointer-events-none"
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.1, 0.4] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{ inset: -12, borderRadius: "50%", background: "radial-gradient(circle, #FFD600 0%, transparent 70%)", zIndex: -1 }}
        />
      )}
      <span style={{ fontSize: emojiSize, lineHeight: 1 }}>{node.emoji || "🔹"}</span>
      <p style={{
        fontSize: textSize,
        fontWeight: isRoot ? 800 : pos.depth === 1 ? 700 : 600,
        color: isRoot ? "#78350F" : color.text,
        marginTop: 3,
        lineHeight: 1.2,
        maxWidth: "90%",
        wordBreak: "break-word",
      }}>
        {node.label?.slice(0, isRoot ? 30 : pos.depth === 1 ? 26 : 22)}
        {node.label?.length > (isRoot ? 30 : pos.depth === 1 ? 26 : 22) ? "…" : ""}
      </p>
    </motion.div>
  );
}

export default function MindMap({ nodes = [], highlightId = null }) {
  const containerRef = useRef(null);
  const [dims, setDims] = useState({ w: 800, h: 560 });

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(entries => {
      const { width } = entries[0].contentRect;
      if (width > 10) setDims({ w: width, h: Math.max(480, width * 0.62) });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const { w, h } = dims;
  const positions = computeLayout(nodes, w, h);
  const colorMap = buildColorMap(nodes);

  // Responsive sizes
  const size = {
    root: Math.max(110, Math.min(150, w * 0.16)),
    branch: Math.max(78, Math.min(108, w * 0.12)),
    sub: Math.max(58, Math.min(82, w * 0.09)),
    emojiRoot: Math.max(28, Math.min(40, w * 0.048)),
    emojiBranch: Math.max(18, Math.min(26, w * 0.032)),
    emojiSub: Math.max(13, Math.min(18, w * 0.022)),
    textRoot: Math.max(10, Math.min(13, w * 0.016)),
    textBranch: Math.max(8, Math.min(11, w * 0.013)),
    textSub: Math.max(7, Math.min(9, w * 0.011)),
  };

  if (nodes.length === 0) {
    return (
      <div ref={containerRef} className="w-full flex flex-col items-center justify-center gap-5 py-14 text-center">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 3.5 }}
          style={{ fontSize: 72 }}
        >🗺️</motion.div>
        <div>
          <p className="text-base font-bold text-amber-800 font-heading">La carte se dessine en direct ✨</p>
          <p className="text-xs text-amber-600 font-body mt-1">Pose une question ou importe un cours !</p>
        </div>
        <div className="flex gap-3 mt-2">
          {["💡", "🔬", "📐", "🌍", "🎵"].map((em, i) => (
            <motion.div key={i} animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2 + i * 0.3, delay: i * 0.2 }}
              className="w-11 h-11 rounded-full flex items-center justify-center text-xl shadow-md border-2"
              style={{ background: PALETTE[i].bg, borderColor: PALETTE[i].border, boxShadow: `0 4px 14px ${PALETTE[i].glow}` }}>
              {em}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full select-none overflow-hidden" style={{ height: dims.h }}>

      {/* Dot background */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" style={{ zIndex: 0 }}>
        <defs>
          <pattern id="mm-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.5" fill="#C4B5FD" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mm-dots)" />
      </svg>

      {/* SVG connectors */}
      <svg className="absolute inset-0 pointer-events-none" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ zIndex: 1 }}>
        <defs>
          <filter id="mm-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <AnimatePresence>
          {nodes.filter(n => n.parent).map(node => {
            const from = positions[node.parent];
            const to = positions[node.id];
            if (!from || !to) return null;
            const color = colorMap[node.id] || PALETTE[0];
            const isHL = node.id === highlightId;

            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;
            const perpX = -(to.y - from.y) * 0.18;
            const perpY = (to.x - from.x) * 0.18;
            const d = `M ${from.x} ${from.y} C ${mx + perpX} ${my + perpY} ${mx - perpX} ${my - perpY} ${to.x} ${to.y}`;

            return (
              <g key={`conn-${node.id}`}>
                {/* Fluo highlighter under-stroke */}
                <motion.path d={d} fill="none" stroke={isHL ? color.highlight : color.bg}
                  strokeWidth={isHL ? 14 : 10} strokeLinecap="round" opacity={isHL ? 0.7 : 0.5}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
                {/* Main stroke */}
                <motion.path d={d} fill="none" stroke={isHL ? color.highlight : color.border}
                  strokeWidth={isHL ? 3 : 2} strokeLinecap="round"
                  filter={isHL ? "url(#mm-glow)" : undefined}
                  initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </g>
            );
          })}
        </AnimatePresence>
      </svg>

      {/* Nodes */}
      <AnimatePresence>
        {nodes.map(node => {
          const pos = positions[node.id];
          if (!pos) return null;
          const isRoot = !node.parent;
          const color = colorMap[node.id] || PALETTE[0];
          const isHL = node.id === highlightId;
          return (
            <NodeBubble
              key={node.id}
              node={node}
              pos={pos}
              color={color}
              isRoot={isRoot}
              isHighlight={isHL}
              size={size}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}