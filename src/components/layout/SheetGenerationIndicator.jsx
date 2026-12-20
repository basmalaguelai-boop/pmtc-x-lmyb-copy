import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, X, ChevronUp, Eye, Trash2 } from "lucide-react";
import { useSheetGeneration, requestOpenSheet, clearSheetState } from "@/lib/sheetGeneration";

export default function SheetGenerationIndicator() {
  const queue = useSheetGeneration();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  if (!queue || queue.length === 0) return null;

  const loadingCount = queue.filter((q) => q.status === "loading").length;
  const doneCount = queue.filter((q) => q.status === "done").length;
  const allDone = loadingCount === 0;

  return (
    <div className="fixed bottom-4 left-4 z-[200] flex flex-col gap-2 items-start">
      {/* Expanded popover — list of all items */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-3 w-72 max-h-[50vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-gray-700">
                File de génération ({queue.length})
              </p>
              <button onClick={() => setExpanded(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl transition ${item.status === "done" ? "bg-emerald-50 hover:bg-emerald-100 cursor-pointer" : "bg-violet-50"}`}
                  onClick={() => {
                    if (item.status === "done") {
                      requestOpenSheet(item.card, item.data);
                      setExpanded(false);
                      navigate("/library");
                    }
                  }}
                >
                  {item.status === "loading" ? (
                    <Loader2 className="w-4 h-4 animate-spin text-violet-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-700 truncate">{item.card?.chapter}</p>
                    <p className="text-[10px] text-gray-400">
                      {item.status === "loading" ? "Génération en cours…" : "Prête — clique pour ouvrir"}
                    </p>
                  </div>
                  {item.status === "done" && (
                    <Eye className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  )}
                </div>
              ))}
            </div>

            {doneCount > 0 && (
              <button
                onClick={() => clearSheetState()}
                className="w-full mt-2 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-xs font-semibold hover:bg-gray-200 transition flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3 h-3" /> Effacer la file
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact pill */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        className="flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl cursor-pointer"
        style={{
          background: allDone
            ? "linear-gradient(135deg, #059669, #10B981)"
            : "linear-gradient(135deg, #7C3AED, #6D28D9)",
          color: "white",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        {allDone ? (
          <CheckCircle2 className="w-5 h-5 shrink-0" />
        ) : (
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
        )}
        <div>
          <p className="text-xs font-bold">
            {loadingCount > 0
              ? `${loadingCount} fiche${loadingCount > 1 ? "s" : ""} en cours…`
              : `${doneCount} fiche${doneCount > 1 ? "s" : ""} prête${doneCount > 1 ? "s" : ""} ! 👏`}
          </p>
          <p className="text-[10px] text-white/75 flex items-center gap-1">
            <ChevronUp className="w-2.5 h-2.5" /> {expanded ? "Réduire" : "Voir les détails"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}