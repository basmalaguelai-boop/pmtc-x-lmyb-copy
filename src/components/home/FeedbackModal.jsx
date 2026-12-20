// FeedbackModal — students rate the app and share ideas.
// Saves to the Feedback entity with reason="autre".

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Send, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function FeedbackModal({ open, onClose }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSubmit() {
    if (rating === 0 || sending) return;
    setSending(true);
    try {
      await base44.entities.Feedback.create({
        reason: "autre",
        comment: `Note: ${rating}/5\n${comment || ""}`,
        status: "pending",
      });
      setSubmitted(true);
    } catch (e) { console.error(e); }
    setSending(false);
  }

  function handleClose() {
    onClose();
    setTimeout(() => { setSubmitted(false); setRating(0); setComment(""); }, 300);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-card rounded-3xl border-2 shadow-2xl p-6 max-w-sm w-full relative"
            style={{ borderColor: "hsl(var(--primary) / 0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={handleClose} className="absolute top-3 right-3 p-1.5 rounded-xl hover:bg-muted text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
            {submitted ? (
              <div className="text-center py-6">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }} className="text-5xl mb-3">🌸</motion.div>
                <p className="font-heading font-bold text-lg mb-1" style={{ color: "hsl(var(--primary))" }}>Merci !</p>
                <p className="text-sm text-muted-foreground font-body">Ton feedback nous aide à améliorer l'app pour tous les élèves.</p>
              </div>
            ) : (
              <>
                <div className="text-center mb-4">
                  <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-4xl mb-2">💬</motion.div>
                  <h3 className="font-heading font-bold text-lg" style={{ color: "hsl(var(--primary))" }}>Ton avis compte !</h3>
                  <p className="text-xs text-muted-foreground font-body mt-1">Note l'app et partage tes idées pour l'améliorer.</p>
                </div>
                <div className="flex justify-center gap-1.5 mb-4">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
                      className="transition hover:scale-125">
                      <Star className="w-8 h-8" style={{ fill: (hover || rating) >= n ? "hsl(var(--primary))" : "transparent", color: (hover || rating) >= n ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))" }} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tes idées, suggestions, ce que tu aimes, ce qui manque…"
                  className="w-full rounded-2xl bg-muted/50 border-2 p-3 text-sm font-body outline-none resize-none"
                  style={{ borderColor: "hsl(var(--primary) / 0.2)" }}
                  rows={3}
                />
                <button
                  onClick={handleSubmit}
                  disabled={rating === 0 || sending}
                  className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-white text-sm font-bold transition disabled:opacity-40"
                  style={{ background: "hsl(var(--primary))" }}>
                  {sending ? <><Loader2 className="w-4 h-4 animate-spin" /> Envoi…</> : <>Envoyer <Send className="w-4 h-4" /></>}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}