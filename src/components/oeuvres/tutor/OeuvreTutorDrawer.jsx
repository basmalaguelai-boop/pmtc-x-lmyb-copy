import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, Send, Lock } from "lucide-react";
import { OEUVRES, LEVELS, getOeuvresByLevel } from "@/lib/oeuvresData";
import { useOeuvreTutor } from "@/hooks/useOeuvreTutor";
import TutorThread from "./TutorThread";
import PdfSourceDrawer from "./PdfSourceDrawer";

// Tiroir latéral pastel — le Tuteur IA des Œuvres au Programme.
export default function OeuvreTutorDrawer({ open, onClose, initialBook = null }) {
  const { book, indexing, indexed, messages, sending, excerpt, selectBook, ask, openSource, closeSource } = useOeuvreTutor();
  const [input, setInput] = useState("");
  const autoOpened = useRef(false);

  useEffect(() => {
    if (!open) return;
    if (!autoOpened.current && initialBook) {
      autoOpened.current = true;
      selectBook(initialBook);
    }
  }, [open, initialBook, selectBook]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q) return;
    setInput("");
    ask(q);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ background: "rgba(43,28,66,0.25)", backdropFilter: "blur(2px)" }}
            onClick={onClose}
          />

          <motion.aside
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="relative w-full sm:w-[430px] h-full flex flex-col shadow-2xl"
            style={{ background: "#FBF7FF", borderLeft: "1px solid #EADFF9" }}
          >
            {/* ── En-tête ── */}
            <div className="px-4 pt-4 pb-3 flex-shrink-0" style={{ background: "linear-gradient(135deg,#F1E7FF 0%,#F8F2FF 55%,#FFF7EC 100%)", borderBottom: "1px solid #EADFF9" }}>
              <div className="flex items-start gap-2">
                <span className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#A483E2,#8B6FD1)" }}>
                  <Sparkles className="w-4 h-4 text-white" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-bold text-[15px] leading-tight" style={{ color: "#3B2E52" }}>Tuteur IA ✨</p>
                  <p className="font-body text-[11px] mt-0.5 leading-snug" style={{ color: "#7A6A93" }}>
                    {book ? `${book.title} · ${book.author}` : "Toutes les œuvres, 6ème → Terminale"}
                  </p>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-full transition hover:bg-white/70" style={{ color: "#8E7BAE" }}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <select
                value={book?.id || ""}
                onChange={(e) => selectBook(OEUVRES.find((b) => b.id === e.target.value))}
                className="w-full mt-2.5 px-3 py-2 rounded-xl font-body text-[12px] font-semibold outline-none focus:ring-2"
                style={{ background: "#FFFFFF", border: "1px solid #E8DEF7", color: "#3B2E52" }}
              >
                <option value="">Choisir une œuvre…</option>
                {LEVELS.map((level) => (
                  <optgroup key={level} label={level}>
                    {getOeuvresByLevel(level).map((b) => (
                      <option key={b.id} value={b.id}>{b.title}</option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {book && (
                <div className="flex items-center gap-1.5 mt-2">
                  {indexing ? (
                    <span className="flex items-center gap-1 text-[10px] font-body" style={{ color: "#7A6A93" }}>
                      <Loader2 className="w-3 h-3 animate-spin" /> Indexation des pages…
                    </span>
                  ) : (
                    <span
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: indexed ? "#EAF7EF" : "#FFF4E5", color: indexed ? "#2F7D52" : "#9A6A1E" }}
                    >
                      <Lock className="w-2.5 h-2.5" />
                      {indexed ? "Contexte verrouillé · pages indexées" : "Contexte verrouillé · fiche seule"}
                    </span>
                  )}
                </div>
              )}
            </div>

            <TutorThread
              messages={messages}
              sending={sending}
              book={book}
              indexing={indexing}
              onAsk={send}
              onOpenSource={openSource}
            />


            {/* ── Saisie ── */}
            <div className="flex-shrink-0 px-3 pb-4 pt-1 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") send(); }}
                disabled={!book || sending}
                placeholder={book ? "Pose ta question sur l'œuvre…" : "Choisis d'abord une œuvre"}
                className="flex-1 px-3.5 py-2.5 rounded-2xl font-body text-[13px] outline-none disabled:opacity-60"
                style={{ background: "#FFFFFF", border: "1px solid #E8DEF7", color: "#3B2E52" }}
              />
              <button
                onClick={() => send()}
                disabled={!book || sending || !input.trim()}
                className="w-11 h-11 flex-shrink-0 rounded-2xl flex items-center justify-center text-white transition disabled:opacity-40"
                style={{ background: "linear-gradient(135deg,#A483E2,#8B6FD1)" }}
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </motion.aside>

          {/* Lecteur & Annotations — s'ouvre sur la vraie page du PDF au clic sur [p. X] */}
          <PdfSourceDrawer source={excerpt} onClose={closeSource} />
        </div>
      )}
    </AnimatePresence>
  );
}