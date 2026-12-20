import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { QUICK_QUESTIONS } from "@/hooks/useOeuvreTutor";
import AnswerBubble from "./AnswerBubble";

// Fil de discussion du tuteur (pastel, aéré, style carnet).
export default function TutorThread({ messages, sending, book, indexing, onAsk, onOpenSource }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto merci-scroll px-3 py-3 space-y-2.5">
      {messages.length === 0 && (
        <div className="space-y-2 pt-1">
          <div className="rounded-2xl px-3.5 py-3" style={{ background: "#F6EFFF", border: "1px dashed #DCCBF5" }}>
            <p className="flex items-center gap-1.5 font-heading font-bold text-[13px]" style={{ color: "#5B4C78" }}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: "#A483E2" }} />
              {book ? `Tout sur « ${book.title} »` : "Choisis une œuvre pour commencer"}
            </p>
            <p className="font-body text-[11.5px] mt-1 leading-relaxed" style={{ color: "#7A6A93" }}>
              {indexing
                ? "J'indexe les pages de l'œuvre, un instant…"
                : book
                ? "Je réponds page par page : clique sur une puce [p. 14] pour ouvrir le passage source."
                : "Le tuteur verrouille son contexte sur l'œuvre choisie, de la 6ème à la Terminale."}
            </p>
          </div>

          {book && (
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => onAsk(q)}
                  disabled={sending}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-body font-semibold transition hover:scale-[1.03] disabled:opacity-50"
                  style={{ background: "#FFFFFF", color: "#5B4C78", border: "1px solid #EADFF9" }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <AnimatePresence initial={false}>
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "user" ? (
              <div
                className="max-w-[85%] rounded-2xl px-3.5 py-2.5 font-body text-[13px] leading-relaxed"
                style={{ background: "#A483E2", color: "#FFFFFF" }}
              >
                {m.content}
              </div>
            ) : (
              <div className="w-full">
                <AnswerBubble message={m} onOpenSource={onOpenSource} />
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {sending && (
        <div className="rounded-2xl px-3.5 py-3 flex items-center gap-1.5 w-fit" style={{ background: "#FFFFFF", border: "1px solid #EADFF9" }}>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-1.5 h-1.5 rounded-full block"
              style={{ background: "#A483E2" }}
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
            />
          ))}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}