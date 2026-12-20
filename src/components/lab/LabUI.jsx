// LabUI — Shared interactive lab components. Beautiful, clear, clickable.
// Every element can show info on click. Theme-aware (light/dark).

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Info, Plus, Minus } from "lucide-react";

// ── Theme tokens ──
export function useLabTheme(dark) {
  return {
    dark,
    bg: dark ? "bg-slate-900" : "bg-slate-50",
    panel: dark ? "bg-slate-800/70 border-slate-700" : "bg-white border-slate-200",
    panelSolid: dark ? "bg-slate-800" : "bg-slate-100",
    text: dark ? "text-white" : "text-slate-900",
    subtext: dark ? "text-slate-400" : "text-slate-500",
    border: dark ? "border-slate-700" : "border-slate-200",
    accent: dark ? "text-cyan-400" : "text-cyan-600",
  };
}

// ── InfoPopup — floating info card shown on click ──
export function InfoPopup({ x, y, title, description, color = "#06b6d4", dark, onClose }) {
  const style = {};
  if (x !== undefined) style.left = `${x}px`;
  if (y !== undefined) style.top = `${y}px`;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 8 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      style={{ ...style, borderColor: color }}
      className={`absolute z-50 max-w-[260px] p-4 rounded-2xl shadow-2xl border-2 ${dark ? "bg-slate-800" : "bg-white"}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className={`font-heading font-bold text-sm leading-tight ${dark ? "text-white" : "text-slate-900"}`} style={{ color }}>
          {title}
        </h4>
        <button onClick={onClose} className={`flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center ${dark ? "hover:bg-slate-700" : "hover:bg-slate-100"}`}>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{description}</p>
    </motion.div>
  );
}

// ── Clickable — wraps any element to show info on click ──
export function Clickable({ children, title, description, color = "#06b6d4", dark, className = "", style }) {
  const [info, setInfo] = useState(null);
  return (
    <>
      <div
        onClick={(e) => {
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          setInfo({ x: rect.width / 2, y: rect.height + 8 });
        }}
        className={`cursor-pointer transition-transform hover:scale-105 ${className}`}
        style={style}
        title={title}
      >
        {children}
      </div>
      <AnimatePresence>
        {info && (
          <div className="relative">
            <InfoPopup x={info.x} y={info.y} title={title} description={description} color={color} dark={dark} onClose={() => setInfo(null)} />
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── InfoDot — small clickable info icon ──
export function InfoDot({ title, description, color = "#06b6d4", dark, size = 16 }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onClick={(e) => { e.stopPropagation(); setShow(!show); }}
        className="rounded-full flex items-center justify-center transition hover:scale-110"
        style={{ width: size, height: size, background: color + "22", color }}
      >
        <Info className="w-3 h-3" />
      </button>
      <AnimatePresence>
        {show && <InfoPopup title={title} description={description} color={color} dark={dark} onClose={() => setShow(false)} />}
      </AnimatePresence>
    </div>
  );
}

// ── Slider — range slider with +/- buttons, visible thumb, and hover hint ──
export function Slider({ label, value, min, max, step = 1, unit = "", onChange, color = "#06b6d4", dark, info }) {
  const pct = ((value - min) / (max - min)) * 100;
  const [hovered, setHovered] = useState(false);

  function adjust(delta) {
    const next = Math.min(max, Math.max(min, value + delta));
    onChange(next);
  }

  return (
    <div className={`p-3 rounded-xl border lab-slider-control ${dark ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-bold ${dark ? "text-slate-200" : "text-slate-700"}`}>{label}</span>
          {info && <InfoDot title={label} description={info} color={color} dark={dark} />}
        </div>
        <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-lg" style={{ background: color + "22", color }}>
          {value}{unit}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {/* [-] button */}
        <button
          onClick={() => adjust(-step)}
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border-2 transition active:scale-90 hover:scale-105"
          style={{ borderColor: color + "44", color, background: color + "11" }}
          aria-label="Diminuer"
        >
          <Minus className="w-4 h-4" />
        </button>
        {/* Slider track with visible thumb */}
        <div
          className="relative flex-1 h-3 rounded-full cursor-pointer"
          style={{ background: dark ? "#334155" : "#e2e8f0" }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="absolute h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
          {/* Visible thumb / handle */}
          <div
            className="absolute top-1/2 w-5 h-5 rounded-full shadow-md border-2 border-white transition-transform pointer-events-none"
            style={{
              left: `${pct}%`,
              transform: `translate(-50%, -50%) scale(${hovered ? 1.25 : 1})`,
              background: color,
            }}
          />
          <input
            type="range" min={min} max={max} step={step} value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          {/* Hover hint */}
          {hovered && (
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap pointer-events-none" style={{ background: color, color: "#fff" }}>
              👆 Glisse pour modifier
            </div>
          )}
        </div>
        {/* [+] button */}
        <button
          onClick={() => adjust(step)}
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border-2 transition active:scale-90 hover:scale-105"
          style={{ borderColor: color + "44", color, background: color + "11" }}
          aria-label="Augmenter"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── Gauge — circular animated gauge ──
export function Gauge({ value, max = 100, label, unit = "", color = "#06b6d4", dark, size = 100 }) {
  const pct = Math.min(100, (value / max) * 100);
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="6" stroke={dark ? "#334155" : "#e2e8f0"} />
        <motion.circle
          cx="50" cy="50" r={r} fill="none" strokeWidth="6" stroke={color} strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (pct / 100) * circ }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>
      <div className="-mt-[60px] mb-[40px] text-center" style={{ width: size }}>
        <p className="text-lg font-bold tabular-nums" style={{ color }}>{value}{unit}</p>
      </div>
      {label && <p className={`text-[10px] font-bold uppercase tracking-wide ${dark ? "text-slate-400" : "text-slate-500"}`}>{label}</p>}
    </div>
  );
}

// ── Display — value card ──
export function Display({ label, value, unit = "", color = "#06b6d4", dark, info }) {
  return (
    <div className={`p-3 rounded-xl border ${dark ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${dark ? "text-slate-400" : "text-slate-500"}`}>{label}</span>
        {info && <InfoDot title={label} description={info} color={color} dark={dark} size={14} />}
      </div>
      <p className="text-xl font-bold tabular-nums" style={{ color }}>{value}<span className="text-sm ml-0.5">{unit}</span></p>
    </div>
  );
}

// ── Button — styled action button ──
export function Button({ label, onClick, active = false, color = "#06b6d4", dark, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 border-2 ${
        active ? "text-white shadow-lg" : dark ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600" : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
      }`}
      style={active ? { background: color, borderColor: color } : {}}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {label}
    </button>
  );
}

// ── Panel — styled container ──
export function Panel({ title, children, dark, color = "#06b6d4", info }) {
  return (
    <div className={`p-4 rounded-2xl border ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
      {title && (
        <div className="flex items-center gap-1.5 mb-3">
          <span className="w-1 h-4 rounded-full" style={{ background: color }} />
          <h3 className={`text-xs font-bold uppercase tracking-wide ${dark ? "text-slate-300" : "text-slate-600"}`}>{title}</h3>
          {info && <InfoDot title={title} description={info} color={color} dark={dark} />}
        </div>
      )}
      {children}
    </div>
  );
}

// ── ClickableSVGElement — SVG element with click-to-info ──
export function ClickableSVG({ children, title, description, color = "#06b6d4", dark, onClick }) {
  const [info, setInfo] = useState(null);
  return (
    <g
      style={{ cursor: "pointer" }}
      onClick={(e) => {
        e.stopPropagation();
        if (onClick) onClick();
        const rect = e.currentTarget.ownerSVGElement.getBoundingClientRect();
        setInfo({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
    >
      {children}
      {info && (
        <foreignObject x={info.x} y={info.y} width={260} height={120}>
          <InfoPopup title={title} description={description} color={color} dark={dark} onClose={() => setInfo(null)} />
        </foreignObject>
      )}
    </g>
  );
}

// ── Legend — color-coded legend ──
export function Legend({ items, dark }) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {items.map((l, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: l.color }} />
          <span className={`text-[10px] font-body ${dark ? "text-slate-300" : "text-slate-600"}`}>{l.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── StepControls — prev/next for step-by-step labs ──
export function StepControls({ step, totalSteps, onPrev, onNext, labels = [], dark, color = "#06b6d4" }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onPrev} disabled={step === 0}
        className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 transition disabled:opacity-30 ${
          dark ? "border-slate-600 text-slate-300 hover:bg-slate-700" : "border-slate-200 text-slate-600 hover:bg-slate-100"
        }`}
      >
        <Minus className="w-4 h-4" />
      </button>
      <div className="flex-1 text-center">
        <div className="flex gap-1 justify-center mb-1">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className="h-1.5 rounded-full transition-all" style={{
              width: i === step ? 24 : 8,
              background: i === step ? color : dark ? "#334155" : "#cbd5e1"
            }} />
          ))}
        </div>
        <p className={`text-xs font-bold ${dark ? "text-slate-300" : "text-slate-600"}`}>
          {labels[step] || `Étape ${step + 1}`}
        </p>
      </div>
      <button
        onClick={onNext} disabled={step === totalSteps - 1}
        className="w-9 h-9 rounded-xl flex items-center justify-center border-2 transition disabled:opacity-30"
        style={{ borderColor: color, color }}
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}