// SessionTakeaways — end-of-session recap card.
// Shows "Ce que tu as appris aujourd'hui" with 3-5 key takeaways generated from the conversation.

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MathText from "@/components/matieres/MathText";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export default function SessionTakeaways({ open, onClose, messages }) {
  const [takeaways, setTakeaways] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && messages?.length >= 2 && !takeaways) {
      generateTakeaways();
    }
    if (!open) {
      setTakeaways(null);
    }
  }, [open]);

  async function generateTakeaways() {
    setLoading(true);
    try {
      const conversationText = messages
        .filter(m => m.role === "assistant")
        .map(m => m.content)
        .join("\n\n")
        .slice(0, 4000);

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Voici les explications données par un tuteur IA lors d'une session de tutorat. Synthétise ce que l'élève a appris en 3 à 5 points clés.

Explications du tuteur:
${conversationText}

Règles:
- 3 à 5 points clés courts (1 phrase chacun)
- Chaque point commence par un verbe d'action ou une notion clé
- Utilise du LaTeX pour les formules si nécessaire ($...$)
- Ton positif et encourageant

Réponds en JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            takeaways: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  emoji: { type: "string" },
                  text: { type: "string" },
                },
              },
            },
          },
        },
      });
      setTakeaways(result?.takeaways || []);
    } catch {
      setTakeaways([]);
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-violet-800">✨ Ce que tu as appris aujourd'hui</DialogTitle>
        </DialogHeader>
        <div className="mt-2">
          {loading ? (
            <div className="flex flex-col items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500 mb-3" />
              <p className="text-sm text-slate-500 font-body">Synthèse de ta session…</p>
            </div>
          ) : !takeaways || takeaways.length === 0 ? (
            <p className="text-center text-sm text-slate-400 py-8">Impossible de générer la synthèse.</p>
          ) : (
            <div className="space-y-2.5">
              {takeaways.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-violet-50 border border-violet-100"
                >
                  <span className="text-xl shrink-0">{t.emoji || "✅"}</span>
                  <p className="text-sm text-slate-700 font-body leading-relaxed">
                    <MathText>{t.text}</MathText>
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}