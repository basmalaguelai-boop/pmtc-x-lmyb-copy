import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Upload, Check, Trash2, Plus, Camera, FileImage, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getColorStylesFuzzy } from "@/lib/subjectColors";
import { useLanguage } from "@/lib/LanguageContext";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];

const TIMETABLE_SCHEMA = {
  type: "object",
  properties: {
    weekA: { type: "array", items: { type: "object", properties: {
      day: { type: "string" },
      slots: { type: "array", items: { type: "object", properties: {
        start: { type: "string" }, end: { type: "string" }, subject: { type: "string" }
      } } }
    } } },
    weekB: { type: "array", items: { type: "object", properties: {
      day: { type: "string" },
      slots: { type: "array", items: { type: "object", properties: {
        start: { type: "string" }, end: { type: "string" }, subject: { type: "string" }
      } } }
    } } },
    lunchBreak: { type: "object", properties: { start: { type: "string" }, end: { type: "string" } } },
  },
};

const PASTEL = [
  "bg-rose-50 border-rose-200",
];

function normalizeWeek(week) {
  if (!week) return DAYS.map(day => ({ day, slots: [] }));
  const dayMap = {};
  week.forEach(d => { dayMap[d.day] = d.slots || []; });
  return DAYS.map(day => ({ day, slots: dayMap[day] || [] }));
}

function EditableDay({ day, slots, colorIdx, onChange }) {
  function updateSlot(idx, field, value) {
    const next = [...slots];
    next[idx] = { ...next[idx], [field]: value };
    onChange(next);
  }
  function deleteSlot(idx) {
    onChange(slots.filter((_, i) => i !== idx));
  }
  function addSlot() {
    onChange([...slots, { start: "", end: "", subject: "" }]);
  }

  return (
    <div className={`rounded-2xl border-2 p-3 ${PASTEL[colorIdx % PASTEL.length]}`}>
      <p className="font-heading font-bold text-sm text-slate-700 mb-2">{day}</p>
      <div className="space-y-1.5">
        {slots.map((slot, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              type="text" value={slot.start || ""} onChange={e => updateSlot(idx, "start", e.target.value)}
              placeholder="08:00" className="w-14 px-1.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-center font-body focus:border-violet-400 outline-none"
            />
            <span className="text-slate-300 text-xs">→</span>
            <input
              type="text" value={slot.end || ""} onChange={e => updateSlot(idx, "end", e.target.value)}
              placeholder="09:00" className="w-14 px-1.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-center font-body focus:border-violet-400 outline-none"
            />
            {(() => {
              const c = getColorStylesFuzzy(slot.subject || "");
              return (
                <input
                  type="text" value={slot.subject || ""} onChange={e => updateSlot(idx, "subject", e.target.value)}
                  placeholder="Matière"
                  className="flex-1 min-w-0 px-2 py-1 rounded-lg border-2 text-xs font-body font-semibold outline-none transition"
                  style={{ background: c.bg, borderColor: c.border, color: c.text }}
                />
              );
            })()}
            <button onClick={() => deleteSlot(idx)} className="p-1 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-500 transition shrink-0">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
        {slots.length === 0 && <p className="text-xs text-slate-400 italic py-1">Libre</p>}
        <button onClick={addSlot} className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:text-violet-700 transition">
          <Plus className="w-3 h-3" /> Créneau
        </button>
      </div>
    </div>
  );
}

export default function PhotoTimetableImporter({ onConfirm }) {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [reviewData, setReviewData] = useState(null);
  const [error, setError] = useState("");

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
    if (!isImage && !isPdf) {
      toast.error(t("pl.photoUnsupported"));
      return;
    }

    setError("");
    setUploading(true);
    try {
      const uploadRes = await base44.integrations.Core.UploadFile({ file });
      const fileUrl = uploadRes?.file_url;
      if (!fileUrl) throw new Error("Upload failed");
      setUploading(false);
      setAnalyzing(true);

      // Photo ET PDF passent tous les deux par la vision (le PDF est une grille
      // visuelle — l'extraction de texte brut casse l'alignement jours/heures).
      // Pas de response_json_schema : il permettrait au modèle de renvoyer des
      // tableaux vides (valides mais inutiles). On demande du JSON libre, parsé
      // manuellement, avec un modèle de vision fort pour fiabiliser la grille.
      const raw = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un expert en lecture de grilles d'emploi du temps scolaires. Analyse ce document (Pronote, École Directe, Google Calendar, calendrier papier, PDF export Index Education, etc.). C'est un TABLEAU/GRILLE : les colonnes sont les jours (Lundi à Vendredi, + Samedi/Dimanche si présents) et les lignes sont des créneaux horaires fixes (ex: 7h45-8h40, 8h45-9h40, 9h45-10h40...).

Exécute un scan visuel profond (Vision OCR) de la grille et pour CHAQUE case remplie, extrais : le jour (colonne), l'heure de début et de fin du créneau (ligne), et la matière/le cours indiqué dans la case (ignore les noms de profs et numéros de salle).

RÈGLE ABSOLUE — TU REMPLIS TOI-MÊME LES CRÉNEAUX :
- Tu DOIS lister TOUS les créneaux de cours visibles sur la grille, pour CHAQUE jour où il y a des cours. Un jour qui contient des cours dans la grille NE DOIT JAMAIS avoir un tableau "slots" vide.
- Les périodes libres (cases vides entre deux cours, ou en début/fin de journée) NE sont PAS des créneaux : ne les crée pas. Seules les cases contenant un cours deviennent un slot. Le système déduira automatiquement que le reste est libre.
- La pause méridienne = la plus grande case vide au milieu de journée (souvent des pointillés colorés), commune à plusieurs jours.
- Si Semaine A / Semaine B sont différenciées (lettres A/B dans les cases), sépare dans weekA et weekB. Sinon, tout dans weekA et weekB = [].

Réponds UNIQUEMENT par un objet JSON valide (aucun texte avant/après), exactement de cette forme :
{
  "weekA": [
    { "day": "Lundi", "slots": [ { "start": "07:45", "end": "08:40", "subject": "Mathématiques" }, ... ] },
    { "day": "Mardi", "slots": [ ... ] },
    { "day": "Mercredi", "slots": [ ... ] },
    { "day": "Jeudi", "slots": [ ... ] },
    { "day": "Vendredi", "slots": [ ... ] }
  ],
  "weekB": [],
  "lunchBreak": { "start": "12:50", "end": "13:25" }
}
Les heures au format HH:MM. Remplis TOUS les slots visibles, n'en omet aucun.`,
        file_urls: [fileUrl],
        model: "gemini_3_1_pro",
      });

      // Parse le JSON libre (le modèle peut l'entourer de ```json ou de prose).
      let data;
      const text = typeof raw === "string" ? raw : JSON.stringify(raw);
      const cleaned = text.replace(/```json|```/g, "").trim();
      try {
        data = JSON.parse(cleaned);
      } catch {
        const first = cleaned.indexOf("{");
        const last = cleaned.lastIndexOf("}");
        if (first !== -1 && last > first) {
          data = JSON.parse(cleaned.slice(first, last + 1));
        } else {
          throw new Error("Réponse illisible");
        }
      }

      if (!data.weekA && !data.weekB) {
        if (Array.isArray(data)) data = { weekA: data };
        else throw new Error("Aucun emploi du temps détecté");
      }

      data.weekA = normalizeWeek(data.weekA);
      data.weekB = normalizeWeek(data.weekB);
      if (!data.lunchBreak) data.lunchBreak = { start: "", end: "" };

      setReviewData(data);
      toast.success(t("pl.photoScanned"));
    } catch (err) {
      console.error("Import failed", err);
      setError(t("pl.photoFailed"));
    }
    setAnalyzing(false);
    e.target.value = "";
  }

  function updateWeek(weekKey, dayIdx, slots) {
    setReviewData(prev => {
      const week = [...(prev[weekKey] || [])];
      week[dayIdx] = { ...week[dayIdx], slots };
      return { ...prev, [weekKey]: week };
    });
  }

  function updateLunch(field, value) {
    setReviewData(prev => ({ ...prev, lunchBreak: { ...prev.lunchBreak, [field]: value } }));
  }

  function handleConfirm() {
    onConfirm(reviewData);
  }

  const hasWeekB = reviewData?.weekB?.some(d => d.slots?.length > 0);

  return (
    <div className="space-y-4">
      {!reviewData && (
        <label className="flex flex-col items-center justify-center gap-3 py-10 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 hover:bg-violet-100 cursor-pointer transition">
          {uploading || analyzing ? (
            <>
              <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
              <p className="text-sm font-body text-violet-600 font-bold">
                {uploading ? t("pl.uploading") : t("pl.scanning")}
              </p>
              <p className="text-xs text-violet-400">{t("pl.photoUploadLoading")}</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Camera className="w-8 h-8 text-violet-400" />
                <FileImage className="w-8 h-8 text-violet-400" />
              </div>
              <p className="text-sm font-bold text-violet-700">{t("pl.photoOrPdf")}</p>
              <p className="text-xs text-violet-400 text-center max-w-xs">
                Pronote · École Directe · Google Calendar<br />
                {t("pl.photoFormats")}
              </p>
            </>
          )}
          <input
            type="file"
            accept="image/*,application/pdf,.pdf"
            onChange={handleFile}
            className="hidden"
            disabled={uploading || analyzing}
          />
        </label>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 font-body">
          {error}
        </div>
      )}

      {reviewData && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <p className="text-xs text-emerald-700 font-body">
              <strong>{t("pl.scanDone")}</strong> {t("pl.scanDoneHint")}
            </p>
          </div>

          {/* Week A */}
          <div>
            <p className="font-heading font-bold text-sm text-slate-700 mb-2 flex items-center gap-1.5">
              <span className="text-base">📅</span> {t("pl.weekA")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {reviewData.weekA.map((d, idx) => (
                <EditableDay key={idx} day={d.day} slots={d.slots} colorIdx={idx} onChange={(slots) => updateWeek("weekA", idx, slots)} />
              ))}
            </div>
          </div>

          {/* Week B */}
          {hasWeekB && (
            <div>
              <p className="font-heading font-bold text-sm text-slate-700 mb-2 flex items-center gap-1.5">
                <span className="text-base">📅</span> {t("pl.weekB")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {reviewData.weekB.map((d, idx) => (
                  <EditableDay key={idx} day={d.day} slots={d.slots} colorIdx={idx + 2} onChange={(slots) => updateWeek("weekB", idx, slots)} />
                ))}
              </div>
            </div>
          )}

          {/* Lunch break */}
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3 flex items-center gap-3">
            <span className="text-lg">🍽️</span>
            <p className="text-xs font-bold text-amber-700 shrink-0">{t("pl.lunchBreakLabel")}</p>
            <input type="text" value={reviewData.lunchBreak?.start || ""} onChange={e => updateLunch("start", e.target.value)} placeholder="12:00" className="w-16 px-2 py-1 rounded-lg border border-amber-200 bg-white text-xs text-center font-body focus:border-amber-400 outline-none" />
            <span className="text-amber-400 text-xs">→</span>
            <input type="text" value={reviewData.lunchBreak?.end || ""} onChange={e => updateLunch("end", e.target.value)} placeholder="13:30" className="w-16 px-2 py-1 rounded-lg border border-amber-200 bg-white text-xs text-center font-body focus:border-amber-400 outline-none" />
          </div>

          {/* Confirm */}
          <button
            onClick={handleConfirm}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-heading font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all"
          >
            <Check className="w-5 h-5" /> {t("pl.confirmAndSave")}
          </button>
          <p className="text-center text-xs text-slate-400 font-body">
            {t("pl.storedOnAccount")}
          </p>
        </motion.div>
      )}
    </div>
  );
}