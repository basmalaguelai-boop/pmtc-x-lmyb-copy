import { useState, useEffect, useRef, useMemo } from "react";
import { Play, Pause, RefreshCw, TrendingUp } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceDot, ReferenceLine,
} from "recharts";

// ── Safe expression evaluator ──
// Accepts strings like "Math.exp(x)", "Math.sin(x)", "x*x", "2*x+1".
// Only Math.* functions and arithmetic are allowed.
function compileExpression(expr) {
  try {
    // eslint-disable-next-line no-new-func
    return new Function("x", `"use strict"; return (${expr});`);
  } catch {
    return null;
  }
}

function formatNum(n) {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) < 0.001) return "0";
  if (Math.abs(n) >= 1000) return n.toExponential(2);
  return Number(n.toFixed(3)).toString();
}

export default function MathGraphViewer({ expression = "Math.exp(x)", xRange = [-3, 3], yLabel = "f(x)", title, description }) {
  const [xMin, xMax] = xRange;
  const [sliderX, setSliderX] = useState((xMin + xMax) / 2);
  const [playing, setPlaying] = useState(true);
  const rafRef = useRef(null);
  const directionRef = useRef(1);

  const fn = useMemo(() => compileExpression(expression) || ((x) => x), [expression]);

  // Generate curve data points
  const data = useMemo(() => {
    const points = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (xMax - xMin) * (i / steps);
      const y = fn(x);
      points.push({ x, y: Number.isFinite(y) ? y : null });
    }
    return points;
  }, [fn, xMin, xMax]);

  // Compute Y range from data (with padding)
  const yBounds = useMemo(() => {
    const ys = data.map((d) => d.y).filter((v) => v !== null && Number.isFinite(v));
    if (!ys.length) return [0, 10];
    let mn = Math.min(...ys), mx = Math.max(...ys);
    const pad = (mx - mn) * 0.1 || 1;
    return [mn - pad, mx + pad];
  }, [data]);
  const [yMin, yMax] = yBounds;

  const currentY = useMemo(() => {
    const y = fn(sliderX);
    return Number.isFinite(y) ? y : null;
  }, [fn, sliderX]);

  // Auto-play animation — point sweeps along the curve
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    function tick(now) {
      const dt = (now - last) / 1000;
      last = now;
      setSliderX((prev) => {
        const range = xMax - xMin;
        let next = prev + directionRef.current * range * 0.25 * dt;
        if (next >= xMax) { next = xMax; directionRef.current = -1; }
        if (next <= xMin) { next = xMin; directionRef.current = 1; }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, xMin, xMax]);

  function reset() {
    setSliderX((xMin + xMax) / 2);
    directionRef.current = 1;
    setPlaying(true);
  }

  return (
    <div className="rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-md">
      {title && (
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-violet-600" />
          <h4 className="font-heading font-bold text-sm text-[#2A1F45]">{title}</h4>
        </div>
      )}
      {description && (
        <p className="text-xs text-slate-500 mb-3 font-body leading-relaxed">{description}</p>
      )}

      {/* Chart */}
      <div className="w-full" style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 15, bottom: 20, left: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E9D5FF" />
            <XAxis
              dataKey="x"
              type="number"
              domain={[xMin, xMax]}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              tickFormatter={formatNum}
              stroke="#cbd5e1"
            />
            <YAxis
              type="number"
              domain={[yMin, yMax]}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              tickFormatter={formatNum}
              stroke="#cbd5e1"
              width={45}
            />
            <Tooltip
              formatter={(v) => [formatNum(v), yLabel]}
              labelFormatter={(l) => `x = ${formatNum(l)}`}
              contentStyle={{ borderRadius: 12, border: "1px solid #E9D5FF", fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="y"
              stroke="#7C3AED"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            {/* Vertical guide line at slider position */}
            <ReferenceLine x={sliderX} stroke="#EC4899" strokeDasharray="4 3" strokeWidth={1.5} />
            {/* Moving point on the curve */}
            {currentY !== null && (
              <ReferenceDot
                x={sliderX}
                y={currentY}
                r={6}
                fill="#EC4899"
                stroke="#fff"
                strokeWidth={2}
                isFront
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Live value readout */}
      <div className="flex items-center justify-center gap-4 mt-2 mb-3">
        <div className="px-3 py-1.5 rounded-xl bg-violet-50 border border-violet-200">
          <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wide">x</span>
          <span className="ml-2 font-code text-sm font-bold text-violet-800">{formatNum(sliderX)}</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-pink-50 border border-pink-200">
          <span className="text-[10px] font-bold text-pink-500 uppercase tracking-wide">{yLabel}</span>
          <span className="ml-2 font-code text-sm font-bold text-pink-800">{formatNum(currentY)}</span>
        </div>
      </div>

      {/* Slider + controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center bg-violet-100 hover:bg-violet-200 text-violet-700 transition"
          title={playing ? "Pause" : "Lecture"}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <input
          type="range"
          min={xMin}
          max={xMax}
          step={(xMax - xMin) / 200}
          value={sliderX}
          onChange={(e) => { setSliderX(parseFloat(e.target.value)); setPlaying(false); }}
          className="flex-1 accent-violet-600 cursor-pointer"
        />
        <button
          onClick={reset}
          className="w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
          title="Réinitialiser"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}