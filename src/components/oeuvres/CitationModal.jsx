// CitationModal — Modal de destination pour envoyer une citation surlignée
// vers le Carnet de Lecture. Le texte est capturé automatiquement (zéro copier-coller).

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookMarked, Plus, Send, Loader2, CheckCircle, Quote } from "lucide-react";
import { listCarnets, createCarnet, addCitationToCarnet } from "@/lib/carnetStorage";
import { PAGE_LABELS } from "./carnet/CarnetThemes";

export default function CitationModal({ book, pageNumber, citationText, accent, style, onClose }) {
  const [carnets, setCarnets] = useState([]);
  const [mode, setMode] = useState("existing");
  const [selectedCarnet, setSelectedCarnet] = useState("default");
  const [selectedPage, setSelectedPage] = useState(4); // Page 5 (index 4) = Citations
  const [newCarnetName, setNewCarnetName] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [loadingCarnets, setLoadingCarnets] = useState(true);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    async function load() {
      setLoadingCarnets(true);
      setSaveError("");
      try {
        const list = await listCarnets(book?.id);
        setCarnets(list);
        if (list.length > 0) setSelectedCarnet(list[0].id);
      } catch (err) {
        setSaveError("Impossible de charger tes carnets. Vérifie ta connexion.");
      }
      setLoadingCarnets(false);
    }
    load();
  }, [book?.id]);

  async function handleSave() {
    if (!citationText) return;
    setSaving(true);
    setSaveError("");
    try {
      const citation = {
        text: citationText,
        page: `Page ${pageNumber}`,
        bookTitle: book?.title || "",
        author: book?.author || "",
      };

      if (mode === "existing") {
        await addCitationToCarnet(book?.id, selectedCarnet, citation, selectedPage, book);
      } else {
        const name = newCarnetName.trim() || `Carnet — ${book?.title || "Œuvre"}`;
        const newId = await createCarnet(book?.id, name);
        await addCitationToCarnet(book?.id, newId, citation, selectedPage, book);
      }
      setDone(true);
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      console.error("Citation save error", err);
      setSaveError("Impossible d'enregistrer la citation. Vérifie ta connexion internet.");
    }
    setSaving(false);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.85, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.85, y: 30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          style={{ border: `2px solid ${accent}55` }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center gap-2.5" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}>
            <BookMarked className="w-5 h-5 text-white" />
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm">📌 Ajouter au Carnet de Lecture</h3>
              <p className="text-white/70 text-[10px]">La citation est capturée automatiquement</p>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition">
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {done ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <CheckCircle className="w-12 h-12" style={{ color: accent }} />
              <p className="text-sm font-bold" style={{ color: style?.text || "#333" }}>Citation ajoutée au carnet !</p>
              <p className="text-xs" style={{ color: style?.subtext || "#888" }}>Tu la retrouveras sur la page « {PAGE_LABELS[selectedPage]} »</p>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Auto-captured citation (read-only) */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wide mb-1.5 flex items-center gap-1" style={{ color: accent }}>
                  <Quote className="w-3 h-3" /> Citation capturée
                </label>
                <div
                  className="w-full p-3 rounded-xl text-sm italic"
                  style={{
                    border: `1px solid ${accent}33`,
                    background: `${accent}08`,
                    color: "#1a1a1a",
                    minHeight: "60px",
                    fontFamily: "Georgia, serif",
                    maxHeight: "120px",
                    overflowY: "auto",
                  }}
                >
                  « {citationText} »
                </div>
                {/* Auto-captured metadata */}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${accent}15`, color: accent }}>
                    📄 Page {pageNumber}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${accent}15`, color: accent }}>
                    📖 {book?.title || "Œuvre"}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${accent}15`, color: accent }}>
                    ✍️ {book?.author || ""}
                  </span>
                </div>
              </div>

              {/* Mode selector */}
              <div className="space-y-2">
                {/* Option A: Existing carnet */}
                <button
                  onClick={() => setMode("existing")}
                  className="w-full flex items-center gap-3 p-3 rounded-xl transition text-left"
                  style={{
                    border: `2px solid ${mode === "existing" ? accent : "#E5E7EB"}`,
                    background: mode === "existing" ? `${accent}08` : "#F9FAFB",
                  }}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ border: `2px solid ${accent}` }}>
                    {mode === "existing" && <div className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold" style={{ color: "#1a1a1a" }}>Ajouter à un carnet existant</p>
                    <p className="text-[10px] text-gray-500">Choisis un carnet et une page</p>
                  </div>
                </button>

                {mode === "existing" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="pl-8 space-y-2.5">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">Carnet</label>
                      <select
                        value={selectedCarnet}
                        onChange={(e) => setSelectedCarnet(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-xs font-bold outline-none"
                        style={{ border: `1px solid ${accent}33`, background: "#fff", color: "#1a1a1a" }}
                      >
                        {carnets.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">Page de destination</label>
                      <select
                        value={selectedPage}
                        onChange={(e) => setSelectedPage(parseInt(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl text-xs font-bold outline-none"
                        style={{ border: `1px solid ${accent}33`, background: "#fff", color: "#1a1a1a" }}
                      >
                        {PAGE_LABELS.map((label, i) => (
                          <option key={i} value={i}>Page {i + 1} — {label}</option>
                        ))}
                      </select>
                    </div>
                  </motion.div>
                )}

                {/* Option B: New carnet */}
                <button
                  onClick={() => setMode("new")}
                  className="w-full flex items-center gap-3 p-3 rounded-xl transition text-left"
                  style={{
                    border: `2px solid ${mode === "new" ? accent : "#E5E7EB"}`,
                    background: mode === "new" ? `${accent}08` : "#F9FAFB",
                  }}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ border: `2px solid ${accent}` }}>
                    {mode === "new" && <div className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold" style={{ color: "#1a1a1a" }}>Créer un nouveau carnet</p>
                    <p className="text-[10px] text-gray-500">Démarre un nouveau carnet avec cette citation</p>
                  </div>
                </button>

                {mode === "new" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="pl-8">
                    <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">Nom du nouveau carnet</label>
                    <div className="flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <input
                        value={newCarnetName}
                        onChange={(e) => setNewCarnetName(e.target.value)}
                        placeholder={`Carnet — ${book?.title || "Œuvre"}`}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-bold outline-none"
                        style={{ border: `1px solid ${accent}33`, background: "#fff", color: "#1a1a1a" }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">La citation sera placée sur la page « {PAGE_LABELS[selectedPage]} »</p>
                  </motion.div>
                )}
              </div>

              {/* Error message */}
              {saveError && (
                <div className="px-3 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 border border-red-200">
                  {saveError}
                </div>
              )}

              {/* Save button */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-bold transition hover:opacity-70"
                  style={{ background: "#F3F4F6", color: "#6B7280" }}
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !citationText}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white transition hover:scale-105 disabled:opacity-50"
                  style={{ background: accent }}
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Envoyer au carnet
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}