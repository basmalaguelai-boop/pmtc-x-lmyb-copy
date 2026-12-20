import { useRef, useLayoutEffect, useState } from "react";

/**
 * RoughNotation — effets crayon/surlignage main levée en CSS/SVG pur.
 * Remplace rough-notation (incompatible avec le bundler Vite).
 *
 * Props:
 *  - type: "circle" | "highlight" | "underline" | "box"
 *  - color: couleur du trait (pastel par défaut)
 *  - strokeWidth: épaisseur du crayon
 *  - padding: marge autour du texte
 *  - show: false pour masquer
 */
export default function RoughNotation({
  children,
  type = "highlight",
  color = "#FCD34D",
  strokeWidth = 2,
  padding = 3,
  className = "",
  show = true,
}) {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    if (!ref.current) return;
    const updateSize = () => {
      const rect = ref.current.getBoundingClientRect();
      setSize({ w: rect.width, h: rect.height });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [children]);

  if (!show) return <span className={className}>{children}</span>;

  const pad = padding + 2;

  // Highlight: pastel marker stroke behind text
  if (type === "highlight") {
    return (
      <span
        ref={ref}
        className={className}
        style={{
          backgroundImage: `linear-gradient(transparent 35%, ${color} 35%, ${color} 92%, transparent 92%)`,
          padding: `0 ${padding}px`,
          borderRadius: "2px",
        }}
      >
        {children}
      </span>
    );
  }

  // Circle / Box / Underline: SVG overlay dessiné à la main
  const w = size.w + pad * 2;
  const h = size.h + pad * 2;

  return (
    <span
      ref={ref}
      className={className}
      style={{ position: "relative", display: "inline-block" }}
    >
      {children}
      {size.w > 0 && (
        <svg
          style={{
            position: "absolute",
            top: -pad,
            left: -pad,
            width: w,
            height: h,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          {type === "circle" && (
            <>
              <ellipse
                cx={w / 2}
                cy={h / 2}
                rx={w / 2 - 1}
                ry={h / 2 - 1}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray="4,3"
                strokeLinecap="round"
                transform={`rotate(-1.5 ${w / 2} ${h / 2})`}
              />
              <ellipse
                cx={w / 2 + 1}
                cy={h / 2 - 0.5}
                rx={w / 2 - 2}
                ry={h / 2 - 2}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth * 0.6}
                strokeDasharray="6,4"
                strokeLinecap="round"
                opacity={0.5}
              />
            </>
          )}
          {type === "underline" && (
            <>
              <path
                d={`M0 ${h - pad + 1} Q ${w / 4} ${h - pad + 3}, ${w / 2} ${h - pad + 1} T ${w} ${h - pad + 1}`}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
              <path
                d={`M2 ${h - pad + 3} Q ${w / 4} ${h - pad + 5}, ${w / 2} ${h - pad + 3} T ${w - 2} ${h - pad + 3}`}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth * 0.6}
                strokeLinecap="round"
                opacity={0.5}
              />
            </>
          )}
          {type === "box" && (
            <rect
              x={1}
              y={1}
              width={w - 2}
              height={h - 2}
              rx={4}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeDasharray="5,3"
              strokeLinecap="round"
              transform={`rotate(-0.5 ${w / 2} ${h / 2})`}
            />
          )}
        </svg>
      )}
    </span>
  );
}