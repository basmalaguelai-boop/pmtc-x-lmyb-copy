import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, Loader2, Clipboard, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES = {
  haute: "bg-red-100 text-red-700 border-red-200",
  moyenne: "bg-amber-100 text-amber-700 border-amber-200",
  basse: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const PRIORITY_EMOJI = { haute: "🔴", moyenne: "🟡", basse: "🟢" };

export default function QuickAnalysis() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);

    const data = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un assistant scolaire intelligent. Voici le texte copié depuis Pronote ou un agenda scolaire d'un élève :

"""
${text}
"""

Analyse ce texte et extrait tous les devoirs, évaluations, et tâches scolaires. 
Pour chaque tâche :
- Identifie la matière
- Détermine le type (évaluation/contrôle/devoir/exercice/leçon à apprendre)
- Attribue une priorité : "haute" si c'est une évaluation/contrôle/interrogation, "moyenne" si c'est un devoir rendu, "basse" si c'est un exercice ou leçon
- Extrait la date ou le jour si mentionné, sinon "À définir"
- Donne un titre court et clair de la tâche

Organise le résultat par jour. Réponds en français.`,
      response_json_schema: {
        type: "object",
        properties: {
          days: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day: { type: "string" },
                tasks: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      subject: { type: "string" },
                      type: { type: "string" },
                      priority: { type: "string", enum: ["haute", "moyenne", "basse"] },
                    },
                  },
                },
              },
            },
          },
          summary: { type: "string" },
        },
      },
    });

    setResult(data);
    setLoading(false);
  }

  return (
    <div className="rounded-2xl bg-card border border-border p-5 mb-6">
      <h2 className="font-heading font-semibold text-base mb-1 flex items-center gap-2">
        <Clipboard className="w-4 h-4 text-primary" />
        Analyse rapide de la semaine
      </h2>
      <p className="text-xs text-muted-foreground mb-4">
        Colle ici ton texte depuis Pronote ou ton agenda. L'IA identifiera les matières et les priorités automatiquement.
      </p>

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Exemple :\nLundi 7 avril — Maths : contrôle sur les fonctions\nMardi 8 avril — Français : rendre la fiche de lecture\nMercredi — Physique : exercices p.52"}
        rows={6}
        className="mb-3 text-sm font-mono bg-background resize-none"
      />

      <Button onClick={handleAnalyze} disabled={loading || !text.trim()} className="gap-2 w-full sm:w-auto">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Analyser avec l'IA
      </Button>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-4">
          {result.summary && (
            <p className="text-sm text-muted-foreground italic border-l-2 border-primary/30 pl-3">{result.summary}</p>
          )}
          {result.days?.map((day, i) => (
            <div key={i} className="rounded-xl border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 border-b border-border">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">{day.day}</span>
                <span className="ml-auto text-xs text-muted-foreground">{day.tasks?.length} tâche{day.tasks?.length > 1 ? "s" : ""}</span>
              </div>
              <div className="divide-y divide-border">
                {day.tasks?.map((task, j) => (
                  <div key={j} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors">
                    <span className="text-base">{PRIORITY_EMOJI[task.priority] || "⚪"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge variant="secondary" className="text-xs">{task.subject}</Badge>
                        {task.type && <span className="text-xs text-muted-foreground">{task.type}</span>}
                      </div>
                    </div>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium capitalize", PRIORITY_STYLES[task.priority])}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}