import { useState } from "react";
import { X, Plus, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { PLANNER_DAYS_SHORT } from "@/lib/plannerTranslations";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7h → 21h

const SLOT_TYPES = [
  { value: "cours", labelKey: "pl.typeCourse", color: "bg-blue-400", border: "border-blue-500", light: "bg-blue-100 border-blue-300 text-blue-800" },
  { value: "sport", labelKey: "pl.typeSport", color: "bg-teal-400", border: "border-teal-500", light: "bg-teal-100 border-teal-300 text-teal-800" },
  { value: "repos", labelKey: "pl.typeRest", color: "bg-purple-400", border: "border-purple-500", light: "bg-purple-100 border-purple-300 text-purple-800" },
  { value: "autre", labelKey: "pl.typeOther", color: "bg-amber-400", border: "border-amber-500", light: "bg-amber-100 border-amber-300 text-amber-800" },
];

function getTypeConfig(type) {
  return SLOT_TYPES.find(t => t.value === type) || SLOT_TYPES[3];
}

function formatHour(h) {
  return `${String(h).padStart(2, "0")}:00`;
}

export default function WeeklyAvailability({ blockedSlots = [], onChange }) {
  const { t, lang } = useLanguage();
  const dayLabels = PLANNER_DAYS_SHORT[lang] || PLANNER_DAYS_SHORT.fr;
  const [selecting, setSelecting] = useState(null); // { dayIdx, startHour }
  const [hoverHour, setHoverHour] = useState(null);
  const [selectedType, setSelectedType] = useState("cours");
  const [labelInput, setLabelInput] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [pendingSlot, setPendingSlot] = useState(null);

  // Normalize blockedSlots to use dayIdx (0=Lun)
  const slots = blockedSlots.map((s, i) => ({ ...s, _idx: i }));

  function isHourBlocked(dayIdx, hour) {
    return slots.some(s => {
      if (s.dayIdx !== dayIdx) return false;
      const from = parseInt(s.from);
      const to = parseInt(s.to);
      return hour >= from && hour < to;
    });
  }

  function getSlotAt(dayIdx, hour) {
    return slots.find(s => {
      if (s.dayIdx !== dayIdx) return false;
      const from = parseInt(s.from);
      const to = parseInt(s.to);
      return hour >= from && hour < to;
    });
  }

  function handleCellClick(dayIdx, hour) {
    const existing = getSlotAt(dayIdx, hour);
    if (existing) return; // don't overlap

    if (!selecting) {
      setSelecting({ dayIdx, startHour: hour });
    } else if (selecting.dayIdx === dayIdx) {
      const from = Math.min(selecting.startHour, hour);
      const to = Math.max(selecting.startHour, hour) + 1;
      setPendingSlot({ dayIdx, from: formatHour(from), to: formatHour(to), type: selectedType, label: "" });
      setShowForm(true);
      setSelecting(null);
    } else {
      setSelecting({ dayIdx, startHour: hour });
    }
  }

  function confirmSlot() {
    const newSlot = { ...pendingSlot, label: labelInput || t("pl.occupied") };
    // Also keep old day/from/to string format for backward compat
    newSlot.day = DAYS[newSlot.dayIdx];
    onChange([...blockedSlots, newSlot]);
    setPendingSlot(null);
    setLabelInput("");
    setShowForm(false);
  }

  function removeSlot(idx) {
    const arr = [...blockedSlots];
    arr.splice(idx, 1);
    onChange(arr);
  }

  // Determine highlight during selection
  function isInSelection(dayIdx, hour) {
    if (!selecting || selecting.dayIdx !== dayIdx) return false;
    const min = Math.min(selecting.startHour, hoverHour ?? selecting.startHour);
    const max = Math.max(selecting.startHour, hoverHour ?? selecting.startHour);
    return hour >= min && hour <= max;
  }

  return (
    <div className="rounded-2xl bg-white border-2 border-pink-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-pink-50 to-amber-50 border-b border-pink-100 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-heading font-bold text-pink-800 flex items-center gap-2">
            <Lock className="w-4 h-4" /> {t("pl.myUnavailability")}
          </h3>
          <p className="text-xs text-pink-500 mt-0.5">{t("pl.blockedHint")}</p>
        </div>
        {/* Type selector */}
        <div className="flex gap-1.5 flex-wrap">
          {SLOT_TYPES.map(st => (
            <button
              key={st.value}
              onClick={() => setSelectedType(st.value)}
              className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-all ${
                selectedType === st.value
                  ? `${st.color} border-transparent text-white shadow-md scale-105`
                  : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {t(st.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          {/* Day headers */}
          <div className="grid grid-cols-[40px_repeat(7,1fr)] border-b border-pink-100">
            <div />
            {DAYS.map((d, di) => (
              <div key={d} className="py-2 text-center text-xs font-bold text-pink-700 border-l border-pink-100 first:border-l-0">
                {dayLabels[di]}
              </div>
            ))}
          </div>

          {/* Hour rows */}
          {HOURS.map(hour => (
            <div key={hour} className="grid grid-cols-[40px_repeat(7,1fr)] border-b border-pink-50 last:border-b-0">
              <div className="py-1 text-right pr-2 text-[10px] text-gray-400 font-mono self-center">{formatHour(hour)}</div>
              {DAYS.map((_, dayIdx) => {
                const blocked = isHourBlocked(dayIdx, hour);
                const slotHere = getSlotAt(dayIdx, hour);
                const inSel = isInSelection(dayIdx, hour);
                const cfg = slotHere ? getTypeConfig(slotHere.type) : getTypeConfig(selectedType);

                return (
                  <div
                    key={dayIdx}
                    onClick={() => handleCellClick(dayIdx, hour)}
                    onMouseEnter={() => { if (selecting?.dayIdx === dayIdx) setHoverHour(hour); }}
                    onMouseLeave={() => setHoverHour(null)}
                    className={`h-7 border-l border-pink-50 cursor-pointer transition-all relative ${
                      blocked
                        ? `${cfg.color} opacity-80`
                        : inSel
                        ? "bg-pink-300 opacity-50"
                        : "hover:bg-green-50"
                    }`}
                  >
                    {/* Show label at start of slot */}
                    {blocked && slotHere && parseInt(slotHere.from) === hour && (
                      <div className="absolute inset-0 flex items-center justify-between px-1 z-10">
                        <span className="text-[9px] text-white font-bold truncate">{slotHere.label}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); removeSlot(slotHere._idx); }}
                          className="text-white/80 hover:text-white"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Slot confirmation form */}
      <AnimatePresence>
        {showForm && pendingSlot && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-5 py-4 bg-pink-50 border-t-2 border-pink-200"
          >
            <p className="text-sm font-bold text-pink-800 mb-2">
              {dayLabels[pendingSlot.dayIdx]} · {pendingSlot.from} → {pendingSlot.to}
            </p>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={labelInput}
                onChange={e => setLabelInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && confirmSlot()}
                placeholder={t("pl.slotLabelPlaceholder")}
                className="flex-1 text-sm px-3 py-1.5 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none bg-white"
                autoFocus
              />
              <button onClick={confirmSlot} className="px-4 py-1.5 rounded-xl bg-pink-500 text-white text-sm font-bold hover:bg-pink-600 transition">
                <Plus className="w-4 h-4" />
              </button>
              <button onClick={() => { setShowForm(false); setPendingSlot(null); setSelecting(null); }}
                className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-sm hover:bg-gray-200 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex gap-3 flex-wrap">
        {SLOT_TYPES.map(st => (
          <span key={st.value} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className={`w-3 h-3 rounded-sm ${st.color}`} /> {t(st.labelKey)}
          </span>
        ))}
        <span className="text-xs text-gray-400 ml-auto">{t("pl.blockedCount2", { n: blockedSlots.length })}</span>
      </div>
    </div>
  );
}