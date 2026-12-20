import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ClipboardPaste, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { getFlatSubjectsForLevel } from "@/lib/plannerSubjects";
import { useLanguage } from "@/lib/LanguageContext";

export default function PronoteImporter({ onSuccess, level }) {
  const { t } = useLanguage();
  const subjectList = getFlatSubjectsForLevel(level);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [preview, setPreview] = useState(null); // array of tasks parsed
  const [importing, setImporting] = useState(false);

  async function handleParse() {
    if (!text.trim()) return;
    setParsing(true);
    setPreview(null);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un assistant scolaire. L'élève a copié-collé du texte depuis Pronote (l'ENT scolaire français). Extrais tous les devoirs/travaux à faire depuis ce texte.
      
Texte Pronote :
"""
${text.slice(0, 4000)}
"""

Pour chaque devoir trouvé, extrait :
- title : description courte du devoir (max 80 chars)
- subject : la matière parmi EXACTEMENT ces valeurs : ${subjectList.join(", ")}. Si la matière dans Pronote ne correspond pas exactement, mappe-la à la plus proche.
- due_date : date limite au format YYYY-MM-DD. Si pas de date, utilise la date d'aujourd'hui + 7 jours (${new Date(Date.now() + 7*86400000).toISOString().slice(0,10)}).
- priority : "haute" si mention de contrôle/éval/devoir sur table, sinon "moyenne"
- duration_minutes : estimation en minutes (30 pour exercices simples, 45 pour devoir long, 60 pour révision contrôle)

Retourne uniquement un tableau JSON de devoirs. Si aucun devoir trouvé, retourne un tableau vide [].`,
      response_json_schema: {
        type: "object",
        properties: {
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                subject: { type: "string" },
                due_date: { type: "string" },
                priority: { type: "string" },
                duration_minutes: { type: "number" },
              }
            }
          }
        }
      }
    });

    const tasks = result?.tasks || [];
    if (tasks.length === 0) {
      toast.error(t("pl.noTaskDetectedPronote"));
    } else {
      setPreview(tasks);
    }
    setParsing(false);
  }

  async function handleImport() {
    if (!preview?.length) return;
    setImporting(true);
    await base44.entities.StudyTask.bulkCreate(
      preview.map(t => ({ ...t, completed: false }))
    );
    toast.success(t("pl.pronoteImported", { n: preview.length }));
    setText("");
    setPreview(null);
    setOpen(false);
    onSuccess();
    setImporting(false);
  }

  function removeTask(idx) {
    setPreview(prev => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 overflow-hidden">
      {/* Toggle button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-violet-100 transition text-left"
      >
        <div className="w-9 h-9 rounded-xl bg-violet-500 flex items-center justify-center shrink-0">
          <ClipboardPaste className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-heading font-bold text-violet-800 text-sm">{t("pl.pronoteTitle")}</p>
          <p className="text-violet-500 text-xs font-body">{t("pl.pronoteDesc")}</p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-violet-400" /> : <ChevronDown className="w-4 h-4 text-violet-400" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-violet-200">

              {/* Step 1: paste */}
              {!preview && (
                <div className="pt-4 space-y-3">
                  <p className="text-xs text-violet-600 font-body bg-violet-100 rounded-xl px-3 py-2">
                    {t("pl.pronoteHowto")}
                  </p>
                  <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder={t("pl.pronotePaste")}
                    rows={6}
                    className="w-full text-sm px-4 py-3 rounded-xl border-2 border-violet-200 focus:border-violet-400 outline-none bg-white resize-none font-body text-slate-700 placeholder-slate-400"
                  />
                  <button
                    onClick={handleParse}
                    disabled={!text.trim() || parsing}
                    className="w-full py-3 rounded-2xl bg-violet-500 hover:bg-violet-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition shadow-md"
                  >
                    {parsing ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> {t("pl.analyseLoading")}</>
                    ) : (
                      <><ClipboardPaste className="w-4 h-4" /> {t("pl.analyseWithAI")}</>
                    )}
                  </button>
                </div>
              )}

              {/* Step 2: preview & confirm */}
              {preview && (
                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-violet-800">{t("pl.detectedCount", { n: preview.length })}</p>
                    <button onClick={() => setPreview(null)} className="text-xs text-violet-400 hover:text-violet-600 underline">
                      {t("pl.restart")}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {preview.map((task, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-3 p-3 rounded-xl bg-white border-2 border-violet-100 hover:border-violet-300 transition"
                      >
                        <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700 truncate">{task.title}</p>
                          <div className="flex gap-2 mt-1 flex-wrap">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-bold">{task.subject}</span>
                            <span className="text-xs text-gray-400">📅 {task.due_date}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${task.priority === "haute" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                              {task.priority}
                            </span>
                            <span className="text-xs text-gray-400">⏱ {task.duration_minutes} min</span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeTask(i)}
                          className="p-1 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-400 transition shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </div>

                  <button
                    onClick={handleImport}
                    disabled={importing || preview.length === 0}
                    className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition shadow-md"
                  >
                    {importing ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> {t("pl.importing")}</>
                    ) : (
                      <><Check className="w-4 h-4" /> {t("pl.importTasks", { n: preview.length })}</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}