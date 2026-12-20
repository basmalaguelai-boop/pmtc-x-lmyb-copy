import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Upload, Check, X, ChevronDown, ChevronUp, FileText, Calendar, Trash2, Bus } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];

const SLOT_SCHEMA = {
  type: "object",
  properties: {
    start: { type: "string" },
    end: { type: "string" },
    subject: { type: "string" },
  },
};

const DAY_SCHEMA = {
  type: "object",
  properties: {
    day: { type: "string" },
    slots: { type: "array", items: SLOT_SCHEMA },
  },
};

const TIMETABLE_SCHEMA = {
  type: "object",
  properties: {
    weekA: { type: "array", items: DAY_SCHEMA },
    weekB: { type: "array", items: DAY_SCHEMA },
    lunchBreak: {
      type: "object",
      properties: {
        start: { type: "string" },
        end: { type: "string" },
      },
    },
  },
};

function TimetablePreview({ week, label }) {
  if (!week?.length) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-violet-700 flex items-center gap-1">
        <Calendar className="w-3 h-3" /> {label}
      </p>
      {week.map((d, i) => (
        <div key={i} className="text-[11px] bg-violet-50 rounded-lg px-2.5 py-1.5">
          <span className="font-bold text-violet-600">{d.day} :</span>{" "}
          <span className="text-slate-600">
            {(d.slots || []).map((s) => `${s.start}-${s.end} ${s.subject}`).join(" · ") || "libre"}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function TimetableImporter({ timetable, onChange }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      toast.error(t("pl.pdfRequired"));
      return;
    }
    setUploading(true);
    try {
      const uploadRes = await base44.integrations.Core.UploadFile({ file });
      const fileUrl = uploadRes?.file_url;
      if (!fileUrl) throw new Error("Upload failed");
      setUploading(false);
      setAnalyzing(true);

      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: fileUrl,
        json_schema: TIMETABLE_SCHEMA,
      });

      if (result?.status !== "success" || !result?.output) {
        throw new Error(result?.details || "Extraction failed");
      }

      const data = result.output;
      // Ensure at least weekA exists
      if (!data.weekA && !data.weekB) {
        // Try to interpret as a single week
        if (Array.isArray(data)) {
          data.weekA = data;
        } else {
          throw new Error("No timetable data found in PDF");
        }
      }

      onChange(data);
      toast.success(t("pl.pdfAnalysed"));
    } catch (err) {
      console.error("Timetable analysis failed", err);
      toast.error(t("pl.pdfFailed"));
    }
    setAnalyzing(false);
    e.target.value = "";
  }

  function handleDelete() {
    onChange(null);
    toast.success(t("pl.timetableDeleted"));
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-indigo-100 transition text-left"
      >
        <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-heading font-bold text-indigo-800 text-sm">
            {t("pl.importTimetablePdf")}
          </p>
          <p className="text-indigo-500 text-xs font-body">
            {t("pl.importTimetableDesc")}
          </p>
        </div>
        {timetable && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
        {open ? <ChevronUp className="w-4 h-4 text-indigo-400" /> : <ChevronDown className="w-4 h-4 text-indigo-400" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-indigo-200">
              {/* Upload zone */}
              {!timetable && (
                <div className="pt-4">
                  <label className="flex flex-col items-center justify-center gap-3 py-8 rounded-2xl border-2 border-dashed border-indigo-300 bg-white hover:bg-indigo-50 cursor-pointer transition">
                    {uploading || analyzing ? (
                      <>
                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                        <p className="text-sm font-body text-indigo-600">
                          {uploading ? t("pl.uploading") : t("pl.analysingPdf")}
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-indigo-400" />
                        <p className="text-sm font-bold text-indigo-700">{t("pl.clickToUploadPdf")}</p>
                        <p className="text-xs text-indigo-400">{t("pl.pdfOnlyAI")}</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleFile}
                      className="hidden"
                      disabled={uploading || analyzing}
                    />
                  </label>
                  <div className="mt-3 flex items-start gap-2 px-3 py-2 bg-indigo-100 rounded-xl">
                    <Bus className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-indigo-600 font-body">
                      {t("pl.timetableSteps")}
                    </p>
                  </div>
                </div>
              )}

              {/* Preview */}
              {timetable && (
                <div className="pt-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-indigo-800">{t("pl.timetableAnalysed")}</p>
                    <button
                      onClick={handleDelete}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> {t("pl.delete")}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TimetablePreview week={timetable.weekA} label={t("pl.weekA")} />
                    <TimetablePreview week={timetable.weekB} label={t("pl.weekB")} />
                  </div>

                  {timetable.lunchBreak && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-amber-100 rounded-xl">
                      <span className="text-sm">🍽️</span>
                      <p className="text-xs text-amber-700 font-body">
                        {t("pl.lunchBreak", { range: `${timetable.lunchBreak.start}–${timetable.lunchBreak.end}` })}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}