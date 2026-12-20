import { boxStats, histogram } from "@/lib/ti84Graph";

const W = 160;
const H = 120;
const GRID_COLOR = "#C5D3C5";
const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_RED = "#C62828";
const LCD_GRAY = "#888888";
const COLORS = ["#1565C0", "#C62828", "#2E7D32", "#6A1B9A", "#EF6C00", "#00838F", "#4E342E", "#AD1457", "#37474F", "#827717"];

function niceStep(range) {
  const raw = range / 10;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1)));
  const n = raw / pow;
  const mult = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return mult * pow;
}

function fmtTick(v) {
  if (Math.abs(v) < 1e-10) return "0";
  return Number(Math.abs(v) >= 1000 ? v.toExponential(1) : v.toFixed(Math.abs(v) < 1 ? 2 : 0));
}

/**
 * GraphView — écran graphique du simulateur.
 * Affiche les fonctions Y=, les courbes paramétriques/polaires et les STAT PLOTS
 * dans la fenêtre courante.
 */
export default function GraphView({ fns = [], curves = null, plot = null, xMin, xMax, yMin, yMax, traceX, traceFn }) {
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;
  const toX = (x) => ((x - xMin) / xRange) * W;
  const toY = (y) => H - ((y - yMin) / yRange) * H;
  const x0 = toX(0);
  const y0 = toY(0);

  const paths = fns.map(({ fn, color }, idx) => {
    if (!fn) return null;
    let path = "";
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const x = xMin + (xRange * i) / 200;
      let y;
      try {
        y = fn(x);
      } catch {
        y = NaN;
      }
      if (Number.isFinite(y) && y >= yMin - yRange * 2 && y <= yMax + yRange * 2) {
        pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
      } else if (pts.length) {
        path += `M${pts.join(" L")} `;
        pts.length = 0;
      }
    }
    if (pts.length) path += `M${pts.join(" L")} `;
    return path ? (
      <path key={`f${idx}`} d={path} stroke={color || COLORS[idx % COLORS.length]} strokeWidth={1.4} fill="none" strokeLinejoin="round" />
    ) : null;
  });

  const curvePaths = (curves || []).map((pts, idx) => {
    if (!pts || pts.length < 2) return null;
    const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`).join(" ");
    return <path key={`c${idx}`} d={d} stroke={COLORS[idx % COLORS.length]} strokeWidth={1.4} fill="none" strokeLinejoin="round" />;
  });

  const xStep = niceStep(xRange);
  const yStep = niceStep(yRange);
  const xTicks = [];
  for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax; v += xStep) xTicks.push(Math.abs(v) < 1e-9 ? 0 : v);
  const yTicks = [];
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) yTicks.push(Math.abs(v) < 1e-9 ? 0 : v);

  let plotLayer = null;
  if (plot && plot.on) {
    const xs = (plot.xs || []).filter((v) => Number.isFinite(v));
    const ys = (plot.ys || []).filter((v) => Number.isFinite(v));
    if (plot.type === 3) {
      const hist = histogram(xs, 10);
      if (hist) {
        const bw = toX(hist.min + hist.width) - toX(hist.min);
        plotLayer = hist.counts.map((c, i) => {
          const h = (c / hist.maxCount) * H * 0.9;
          return (
            <rect
              key={`hb${i}`}
              x={toX(hist.min + i * hist.width)}
              y={H - h}
              width={Math.max(1, bw - 0.4)}
              height={h}
              fill={LCD_BLUE}
              opacity={0.5}
              stroke={LCD_BLUE}
              strokeWidth={0.3}
            />
          );
        });
      }
    } else if (plot.type === 2) {
      const st = boxStats(xs);
      if (st) {
        const cy = H / 2;
        const half = 8;
        plotLayer = (
          <g stroke={LCD_RED} strokeWidth={0.9} fill="none">
            <line x1={toX(st.min)} y1={cy} x2={toX(st.max)} y2={cy} />
            <line x1={toX(st.min)} y1={cy - half / 2} x2={toX(st.min)} y2={cy + half / 2} />
            <line x1={toX(st.max)} y1={cy - half / 2} x2={toX(st.max)} y2={cy + half / 2} />
            <rect x={toX(st.q1)} y={cy - half} width={Math.max(0.8, toX(st.q3) - toX(st.q1))} height={half * 2} fill="#FCE4EC" />
            <line x1={toX(st.med)} y1={cy - half} x2={toX(st.med)} y2={cy + half} strokeWidth={1.4} />
          </g>
        );
      }
    } else if (xs.length) {
      const pts = xs.map((x, i) => [x, ys.length === xs.length ? ys[i] : NaN]).filter((p) => Number.isFinite(p[1]));
      plotLayer = (
        <g>
          {plot.type === 1 && pts.length > 1 && (
            <path
              d={[...pts].sort((a, b) => a[0] - b[0]).map(([x, y], i) => `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`).join(" ")}
              stroke={LCD_RED}
              strokeWidth={0.5}
              fill="none"
            />
          )}
          {pts.map(([x, y], i) => (
            <circle key={`p${i}`} cx={toX(x)} cy={toY(y)} r={1.1} fill={LCD_RED} />
          ))}
        </g>
      );
    }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      {[...Array(21)].map((_, i) => (
        <line key={`v${i}`} x1={(i * W) / 20} y1={0} x2={(i * W) / 20} y2={H} stroke={GRID_COLOR} strokeWidth={0.3} />
      ))}
      {[...Array(21)].map((_, i) => (
        <line key={`h${i}`} x1={0} y1={(i * H) / 20} x2={W} y2={(i * H) / 20} stroke={GRID_COLOR} strokeWidth={0.3} />
      ))}
      {x0 >= 0 && x0 <= W && <line x1={x0} y1={0} x2={x0} y2={H} stroke={LCD_DARK} strokeWidth={0.7} />}
      {y0 >= 0 && y0 <= H && <line x1={0} y1={y0} x2={W} y2={y0} stroke={LCD_DARK} strokeWidth={0.7} />}
      {xTicks.map((v) => {
        const px = toX(v);
        if (px < 2 || px > W - 2 || Math.abs(v) < 1e-9) return null;
        return (
          <text key={`tx${v}`} x={px - 2} y={Math.min(H - 1, Math.max(5, y0 + 6))} fontSize={4} fill={LCD_GRAY}>
            {fmtTick(v)}
          </text>
        );
      })}
      {yTicks.map((v) => {
        const py = toY(v);
        if (py < 2 || py > H - 2 || Math.abs(v) < 1e-9) return null;
        return (
          <text key={`ty${v}`} x={Math.min(W - 12, Math.max(2, x0 + 2))} y={py - 1} fontSize={4} fill={LCD_GRAY}>
            {fmtTick(v)}
          </text>
        );
      })}
      {plotLayer}
      {paths}
      {curvePaths}
      {traceX !== undefined && fns[traceFn]?.fn && (() => {
        try {
          const y = fns[traceFn].fn(traceX);
          if (!Number.isFinite(y)) return null;
          const px = toX(traceX), py = toY(y);
          return (
            <>
              <line x1={px} y1={0} x2={px} y2={H} stroke={LCD_RED} strokeWidth={0.3} strokeDasharray="2,2" opacity={0.5} />
              <circle cx={px} cy={py} r={2.5} fill={LCD_RED} stroke="#FFF" strokeWidth={0.8} />
            </>
          );
        } catch {
          return null;
        }
      })()}
      <text x={W - 6} y={Math.min(H - 2, Math.max(6, y0 - 2))} fontSize={5} fill={LCD_DARK} fontWeight="bold">X</text>
      <text x={Math.min(W - 6, Math.max(2, x0 + 2))} y={6} fontSize={5} fill={LCD_DARK} fontWeight="bold">Y</text>
    </svg>
  );
}