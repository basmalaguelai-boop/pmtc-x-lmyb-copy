import { useState } from "react";
import { Moon, Gamepad2, Clock, Plus, X, Bus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/LanguageContext";

const DEFAULT_CONSTRAINTS = {
  sleepTime: "22:00",
  wakeTime: "07:00",
  hobbies: [],
  blockedSlots: [],
  maxStudyPerDay: 3,
  transportMode: "",
  morningDeparture: "",
  eveningReturns: {},
};

export default function ConstraintsForm({ constraints, onChange }) {
  const { t } = useLanguage();
  const [hobbyInput, setHobbyInput] = useState("");
  const [blockedDay, setBlockedDay] = useState("Lundi");
  const [blockedFrom, setBlockedFrom] = useState("17:00");
  const [blockedTo, setBlockedTo] = useState("19:00");

  const data = constraints || DEFAULT_CONSTRAINTS;

  function update(field, value) {
    onChange({ ...data, [field]: value });
  }

  function addHobby() {
    if (!hobbyInput.trim()) return;
    update("hobbies", [...(data.hobbies || []), hobbyInput.trim()]);
    setHobbyInput("");
  }

  function removeHobby(i) {
    const arr = [...(data.hobbies || [])];
    arr.splice(i, 1);
    update("hobbies", arr);
  }

  function addBlocked() {
    update("blockedSlots", [...(data.blockedSlots || []), {
      day: blockedDay, from: blockedFrom, to: blockedTo
    }]);
  }

  function removeBlocked(i) {
    const arr = [...(data.blockedSlots || [])];
    arr.splice(i, 1);
    update("blockedSlots", arr);
  }

  const DAYS = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];

  return (
    <div className="rounded-2xl bg-white border-2 border-violet-200 p-5 space-y-5 shadow-sm">
      <h3 className="font-heading font-bold text-violet-800 flex items-center gap-2">
        <span className="text-lg">⚙️</span> {t("pl.myConstraints")}
      </h3>

      {/* Sleep */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs text-gray-500 flex items-center gap-1 mb-1">
            <Moon className="w-3 h-3" /> {t("pl.sleep")}
          </Label>
          <Input type="time" value={data.sleepTime} onChange={e => update("sleepTime", e.target.value)}
            className="border-violet-200 focus:border-violet-400 text-sm" />
        </div>
        <div>
          <Label className="text-xs text-gray-500 flex items-center gap-1 mb-1">
            ☀️ {t("pl.wake")}
          </Label>
          <Input type="time" value={data.wakeTime} onChange={e => update("wakeTime", e.target.value)}
            className="border-violet-200 focus:border-violet-400 text-sm" />
        </div>
      </div>

      {/* Max study hours */}
      <div>
        <Label className="text-xs text-gray-500 flex items-center gap-1 mb-1">
          <Clock className="w-3 h-3" /> {t("pl.maxStudy")}
        </Label>
        <input
          type="range" min={1} max={8} value={data.maxStudyPerDay}
          onChange={e => update("maxStudyPerDay", Number(e.target.value))}
          className="w-full accent-violet-500"
        />
        <p className="text-xs text-violet-700 font-semibold mt-1">{t("pl.maxPerDay", { n: data.maxStudyPerDay })}</p>
      </div>

      {/* Transport & trajets */}
      <div className="space-y-3">
        <Label className="text-xs text-gray-500 flex items-center gap-1 mb-1">
          <Bus className="w-3 h-3" /> {t("pl.transport")}
        </Label>
        <div className="flex gap-2 flex-wrap">
          <select
            value={data.transportMode || ""}
            onChange={(e) => update("transportMode", e.target.value)}
            className="text-sm border-2 border-violet-200 rounded-xl px-3 py-2 bg-white"
          >
            <option value="">{t("pl.transportMode")}</option>
            <option value="bus">{t("pl.bus")}</option>
            <option value="voiture">{t("pl.car")}</option>
            <option value="autre">{t("pl.other")}</option>
          </select>
          <div>
            <Input
              type="time"
              value={data.morningDeparture || ""}
              onChange={(e) => update("morningDeparture", e.target.value)}
              className="border-violet-200 text-sm w-32"
            />
            <p className="text-[10px] text-gray-400 mt-0.5">{t("pl.morningDeparture")}</p>
          </div>
        </div>
        <div>
          <p className="text-[10px] text-gray-500 mb-1.5 font-body">{t("pl.eveningReturn")}</p>
          <div className="grid grid-cols-5 gap-1.5">
            {DAYS.map((day) => (
              <div key={day}>
                <p className="text-[9px] text-gray-400 mb-0.5 text-center">{day.slice(0, 3)}</p>
                <Input
                  type="time"
                  value={data.eveningReturns?.[day] || ""}
                  onChange={(e) => update("eveningReturns", { ...(data.eveningReturns || {}), [day]: e.target.value })}
                  className="border-violet-200 text-[11px] px-1 py-1.5"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hobbies */}
      <div>
        <Label className="text-xs text-gray-500 flex items-center gap-1 mb-1">
          <Gamepad2 className="w-3 h-3" /> {t("pl.hobbies")}
        </Label>
        <div className="flex gap-2 mb-2">
          <Input
            value={hobbyInput}
            onChange={e => setHobbyInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addHobby()}
            placeholder={t("pl.hobbyPlaceholder")}
            className="border-violet-200 text-sm flex-1"
          />
          <button onClick={addHobby}
            className="px-3 py-1.5 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 border border-violet-200 transition">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(data.hobbies || []).map((h, i) => (
            <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-100 border border-pink-200 text-pink-700 text-xs font-semibold">
              🎮 {h}
              <button onClick={() => removeHobby(i)} className="hover:text-red-500 transition">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Blocked slots */}
      <div>
        <Label className="text-xs text-gray-500 mb-1 block">{t("pl.blockedSlotsTitle")}</Label>
        <div className="flex flex-wrap gap-2 mb-2">
          <select value={blockedDay} onChange={e => setBlockedDay(e.target.value)}
            className="text-xs border-2 border-violet-200 rounded-xl px-2 py-1.5 bg-white">
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </select>
          <input type="time" value={blockedFrom} onChange={e => setBlockedFrom(e.target.value)}
            className="text-xs border-2 border-violet-200 rounded-xl px-2 py-1.5" />
          <span className="text-xs text-gray-400 self-center">→</span>
          <input type="time" value={blockedTo} onChange={e => setBlockedTo(e.target.value)}
            className="text-xs border-2 border-violet-200 rounded-xl px-2 py-1.5" />
          <button onClick={addBlocked}
            className="px-3 py-1.5 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 border border-violet-200 text-xs font-semibold transition">
            {t("pl.addBtn")}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(data.blockedSlots || []).map((s, i) => (
            <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 border border-red-200 text-red-700 text-xs font-semibold">
              🚫 {s.day} {s.from}–{s.to}
              <button onClick={() => removeBlocked(i)} className="hover:text-red-800 transition">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}