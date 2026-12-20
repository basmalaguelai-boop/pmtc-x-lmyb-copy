import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const fmtNum = (v) => (v === null || v === undefined ? "—" : new Intl.NumberFormat("fr-FR").format(v));
export const fmtPct = (v) => (v === null || v === undefined ? "—" : `${v} %`);
export const fmtMin = (v) => (v === null || v === undefined ? "—" : `${v} min`);
export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—");
export const fmtDateTime = (v) =>
  v ? new Date(v).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

const ACCENTS = {
  pink: "bg-pink-100 text-pink-700",
  purple: "bg-violet-100 text-violet-700",
  blue: "bg-sky-100 text-sky-700",
  yellow: "bg-amber-100 text-amber-700",
  green: "bg-emerald-100 text-emerald-700",
  red: "bg-rose-100 text-rose-700",
};

export function StatCard({ label, value, hint, accent = "pink", icon: Icon, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "text-left rounded-2xl bg-white border border-pink-100 p-4 shadow-sm transition",
        onClick && "hover:shadow-md hover:-translate-y-0.5"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-pink-900/50">{label}</p>
        {Icon && (
          <span className={cn("w-7 h-7 rounded-xl flex items-center justify-center shrink-0", ACCENTS[accent])}>
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <p className="font-heading text-2xl font-bold text-pink-950 mt-1.5 leading-none">{value}</p>
      {hint && <p className="text-[11px] text-pink-900/50 mt-1.5">{hint}</p>}
    </Tag>
  );
}

export function Panel({ title, subtitle, right, children, className }) {
  return (
    <section className={cn("rounded-2xl bg-white border border-pink-100 shadow-sm", className)}>
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 px-4 pt-4 pb-2">
          <div className="min-w-0">
            {title && <h2 className="font-heading font-bold text-sm text-pink-950">{title}</h2>}
            {subtitle && <p className="text-[11px] text-pink-900/50 mt-0.5">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className="px-4 pb-4">{children}</div>
    </section>
  );
}

export function Empty({ text = "Aucune donnée pour le moment.", icon: Icon }) {
  return (
    <div className="text-center py-10">
      {Icon && <Icon className="w-7 h-7 mx-auto text-pink-300 mb-2" />}
      <p className="text-xs text-pink-900/50">{text}</p>
    </div>
  );
}

export function Loader({ text = "Chargement des données réelles…" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-xs text-pink-900/50">
      <span className="w-4 h-4 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      {text}
    </div>
  );
}

export function MiniBar({ value, max, color = "#F472B6" }) {
  const width = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2 rounded-full bg-pink-50 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${width}%`, background: color }} />
    </div>
  );
}

export function Chip({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-pink-50 text-pink-900/70 border-pink-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    red: "bg-rose-50 text-rose-700 border-rose-100",
    yellow: "bg-amber-50 text-amber-700 border-amber-100",
    blue: "bg-sky-50 text-sky-700 border-sky-100",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold", tones[tone] || tones.neutral)}>
      {children}
    </span>
  );
}

export function Fade({ children, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.25 }}>
      {children}
    </motion.div>
  );
}