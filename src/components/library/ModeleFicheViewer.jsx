// ModeleFicheViewer — shows the teacher's real modèle de fiche for a subject.
// Opens PDF in-app via iframe. Download is optional (user choice).

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Download, ExternalLink, FileText, Eye } from "lucide-react";
import { getSubjectModel } from "@/lib/subjectModels";

export default function ModeleFicheViewer({ card, onClose, activeTab = "modele", onTabChange, hasModel = true }) {
  const model = getSubjectModel(card.subject);
  const [viewMode, setViewMode] = useState("preview"); // "preview" | "pdf"

  if (!model) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col overflow-hidden"
        style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-gray-800 text-base leading-tight">{model.label}</h2>
              <p className="text-xs text-gray-400 font-body mt-0.5">{card.subject} · {card.level} · {card.chapter}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Tab switcher — Modèle vs Fiche complète */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100">
              <button onClick={() => onTabChange?.("modele")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === "modele" ? "bg-white shadow-sm text-amber-700" : "text-gray-500 hover:text-gray-700"}`}>📋 Modèle</button>
              <button onClick={() => onTabChange?.("fiche")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === "fiche" ? "bg-white shadow-sm text-violet-700" : "text-gray-500 hover:text-gray-700"}`}>✨ Fiche complète</button>
            </div>
            {/* Toggle between preview hint and full PDF */}
            <button
              onClick={() => setViewMode(v => v === "pdf" ? "preview" : "pdf")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition"
              style={
                viewMode === "pdf"
                  ? { background: "#FEF3C7", color: "#92400E", borderColor: "#FDE68A" }
                  : { background: "#F3F4F6", color: "#374151", borderColor: "#E5E7EB" }
              }
            >
              <Eye className="w-3.5 h-3.5" />
              {viewMode === "pdf" ? "Voir l'intro" : "Ouvrir le PDF"}
            </button>
            {/* Download button */}
            <a
              href={model.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition"
              onClick={(e) => e.stopPropagation()}
            >
              <Download className="w-3.5 h-3.5" />
              Télécharger
            </a>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden min-h-0">
          {viewMode === "preview" ? (
            // Intro / teaser card — explains what the modèle is before they open it
            <div className="h-full flex flex-col items-center justify-center gap-6 p-8 text-center bg-gradient-to-br from-amber-50 to-orange-50">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="w-24 h-24 rounded-3xl bg-amber-100 flex items-center justify-center text-5xl shadow-lg"
              >
                📋
              </motion.div>
              <div>
                <h3 className="font-heading font-bold text-xl text-gray-800 mb-2">
                  Modèle de fiche officiel
                </h3>
                <p className="text-sm text-gray-500 font-body max-w-md leading-relaxed">
                  Ce modèle a été conçu par ton professeur pour <strong>{card.subject}</strong>. 
                  Il te montre exactement comment structurer ta fiche de révision pour le chapitre{" "}
                  <strong>« {card.chapter} »</strong>.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                <button
                  onClick={() => setViewMode("pdf")}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-lg transition hover:scale-[1.02]"
                >
                  <Eye className="w-4 h-4" />
                  Voir le modèle
                </button>
                <a
                  href={model.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-amber-300 text-amber-700 font-bold text-sm hover:bg-amber-50 transition hover:scale-[1.02]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Download className="w-4 h-4" />
                  Télécharger
                </a>
              </div>
              <p className="text-[11px] text-gray-400 font-body">
                Visualise d'abord, télécharge seulement si tu veux l'imprimer ou l'annoter hors-ligne.
              </p>
            </div>
          ) : (
            // Full PDF in-app iframe
            <iframe
              src={model.url}
              title={model.label}
              className="w-full h-full"
              style={{ border: "none", minHeight: "60vh" }}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}