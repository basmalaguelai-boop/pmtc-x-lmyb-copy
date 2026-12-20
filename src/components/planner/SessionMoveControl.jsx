// SessionMoveControl — move a session without drag & drop (works with touch,
// keyboard and screen readers): previous/next day buttons + a date picker.
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

function shiftDate(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export default function SessionMoveControl({ dayDate, onMove }) {
  const { t } = useLanguage();
  const btn = "flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500";
  return (
    <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-3 mb-4">
      <p className="text-sm font-bold text-sky-800 mb-2 flex items-center gap-1.5">
        <CalendarDays className="w-4 h-4" aria-hidden="true" /> {t("pl.moveSession")}
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <button type="button" className={btn} onClick={() => onMove(shiftDate(dayDate, -1))} aria-label={t("pl.movePrevDay")}>
          <ChevronLeft className="w-4 h-4" aria-hidden="true" /> {t("pl.prevDay")}
        </button>
        <input
          type="date"
          key={dayDate}
          defaultValue={dayDate}
          aria-label={t("pl.pickNewDate")}
          onChange={(e) => { if (e.target.value && e.target.value !== dayDate) onMove(e.target.value); }}
          className="flex-1 min-w-[140px] text-sm text-slate-800 border-2 border-sky-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:border-sky-500"
        />
        <button type="button" className={btn} onClick={() => onMove(shiftDate(dayDate, 1))} aria-label={t("pl.moveNextDay")}>
          {t("pl.nextDay")} <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}