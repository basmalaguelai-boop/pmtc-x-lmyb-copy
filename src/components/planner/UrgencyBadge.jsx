// UrgencyBadge — priority/urgency shown with an icon + text label, never colour alone
// (readable for colour-blind students).
import { AlertTriangle, Minus, ArrowDown, AlarmClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/LanguageContext";

const CONFIG = {
  haute: { labelKey: "pl.priHigh", Icon: AlertTriangle, cls: "bg-red-100 text-red-700 border-red-400" },
  moyenne: { labelKey: "pl.priMedium", Icon: Minus, cls: "bg-amber-100 text-amber-800 border-amber-400" },
  basse: { labelKey: "pl.priLow", Icon: ArrowDown, cls: "bg-emerald-100 text-emerald-800 border-emerald-400" },
  urgent: { labelKey: "pl.urgentFilter", Icon: AlarmClock, cls: "bg-red-600 text-white border-red-700" },
  overdue: { labelKey: "pl.overdue", Icon: AlertTriangle, cls: "bg-slate-800 text-white border-slate-900" },
};

export default function UrgencyBadge({ level = "moyenne", text, className }) {
  const { t } = useLanguage();
  const c = CONFIG[level] || CONFIG.moyenne;
  const Icon = c.Icon;
  const label = text || t(c.labelKey);
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border shrink-0", c.cls, className)}
      aria-label={t("pl.priorityAria", { level: label })}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}