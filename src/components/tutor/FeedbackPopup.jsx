import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

const REASONS = [
  { id: "info_incorrecte", label: "Information incorrecte" },
  { id: "explication_confuse", label: "Explication confuse" },
  { id: "bug", label: "Bug technique" },
  { id: "autre", label: "Autre" },
];

export default function FeedbackPopup({ messageContent, sessionId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  async function submit() {
    if (!reason) return;
    setSubmitting(true);
    try {
      await base44.entities.Feedback.create({
        session_id: sessionId || "",
        message_content: (messageContent || "").slice(0, 2000),
        reason,
        comment: comment.trim(),
      });
      toast({ title: "Signalement envoyé", description: "Merci ! L'équipe va vérifier.", duration: 3000 });
      setOpen(false);
      setReason(null);
      setComment("");
    } catch {
      toast({ title: "Erreur", description: "Impossible d'envoyer le signalement.", variant: "destructive" });
    }
    setSubmitting(false);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="text-[10px] text-slate-400 hover:text-rose-500 font-bold transition"
      >
        ⚠️ Signaler
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute bottom-full mb-2 right-0 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50"
            >
              <p className="text-xs font-bold text-slate-700 mb-2">Signaler ce message</p>
              <div className="space-y-1.5 mb-2">
                {REASONS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setReason(r.id)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
                      reason === r.id ? "bg-rose-100 text-rose-700 font-bold" : "hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {reason && (
                <>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Précise (optionnel)…"
                    className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-rose-300 resize-none"
                    rows={2}
                  />
                  <button
                    onClick={submit}
                    disabled={submitting}
                    className="w-full mt-2 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition disabled:opacity-50"
                  >
                    {submitting ? "Envoi…" : "Envoyer"}
                  </button>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}