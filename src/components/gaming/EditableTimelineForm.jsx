// EditableTimelineForm — modal glassmorphism pour ajouter un événement à la frise.
// Champs : Année/Date, Titre, Description courte, Catégorie/Matière.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Tag, FileText, Type } from "lucide-react";

const CATEGORIES = [
  { id: "histoire", label: "Histoire", color: "#A685E2" },
  { id: "geo", label: "Géographie", color: "#9575E8" },
  { id: "francais", label: "Français", color: "#F9A8D4" },
  { id: "sciences", label: "Sciences", color: "#90CAF9" },
  { id: "perso", label: "Personnel", color: "#FFB7C5" },
];

export default function EditableTimelineForm({ onAdd, onClose }) {
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("histoire");

  function handleSubmit(e) {
    e.preventDefault();
    if (!date.trim() || !title.trim()) return;
    onAdd({
      date: date.trim(),
      event: title.trim(),
      description: description.trim(),
      category,
    });
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(42, 31, 69, 0.4)", backdropFilter: "blur(4px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl border border-white/30 shadow-2xl overflow-hidden"
          style={{
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(20px)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/30" style={{ background: "rgba(167, 133, 226, 0.12)" }}>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" style={{ color: "#7C3AED" }} />
              <h3 className="font-heading font-bold text-base" style={{ color: "#2A1F45" }}>Ajouter une date</h3>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/40 transition">
              <X className="w-4 h-4" style={{ color: "#6D5BA8" }} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Date */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: "#6D5BA8" }}>
                <Calendar className="w-3.5 h-3.5" /> Année / Date
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="ex: 1789, 1945, ou « Vers 50 av. J.-C. »"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body border transition focus:outline-none"
                style={{
                  background: "rgba(255, 255, 255, 0.7)",
                  borderColor: "rgba(167, 133, 226, 0.3)",
                  color: "#2A1F45",
                }}
              />
            </div>

            {/* Titre */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: "#6D5BA8" }}>
                <Type className="w-3.5 h-3.5" /> Titre de l'événement
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex: Chute du mur de Berlin"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body border transition focus:outline-none"
                style={{
                  background: "rgba(255, 255, 255, 0.7)",
                  borderColor: "rgba(167, 133, 226, 0.3)",
                  color: "#2A1F45",
                }}
              />
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: "#6D5BA8" }}>
                <FileText className="w-3.5 h-3.5" /> Description courte
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ex: Le 9 novembre 1989, le mur séparant Berlin tombe…"
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body border transition focus:outline-none resize-none"
                style={{
                  background: "rgba(255, 255, 255, 0.7)",
                  borderColor: "rgba(167, 133, 226, 0.3)",
                  color: "#2A1F45",
                }}
              />
            </div>

            {/* Catégorie */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: "#6D5BA8" }}>
                <Tag className="w-3.5 h-3.5" /> Catégorie / Matière
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold transition border-2"
                    style={{
                      background: category === cat.id ? cat.color : "rgba(255, 255, 255, 0.6)",
                      color: category === cat.id ? "#fff" : "#6D5BA8",
                      borderColor: category === cat.id ? cat.color : "rgba(167, 133, 226, 0.2)",
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold transition hover:scale-[1.02]"
                style={{ background: "rgba(255, 255, 255, 0.6)", color: "#6D5BA8", border: "1px solid rgba(167, 133, 226, 0.2)" }}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={!date.trim() || !title.trim()}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)", boxShadow: "0 4px 14px rgba(124, 58, 237, 0.3)" }}
              >
                + Ajouter
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}