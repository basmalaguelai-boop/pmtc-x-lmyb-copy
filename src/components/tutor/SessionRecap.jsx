// SessionRecap — bilan de fin de séance.
// Une courte synthèse, les notions réellement comprises, celles à retravailler,
// une prochaine action concrète, puis une mini-question de vérification qui dit
// si l'élève peut réutiliser la notion seul. Tout est tiré de la conversation :
// rien n'est inventé.

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Target, ArrowRight, ClipboardCheck, RotateCcw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MathText from "@/components/matieres/MathText";
import { gradeExercise } from "@/lib/exerciseGrading";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SCHEMA = {
  type: "object",
  properties: {
    synthese: { type: "string" },
    compris: {
      type: "array",
      items: {
        type: "object",
        properties: { notion: { type: "string" }, preuve: { type: "string" } },
        required: ["notion"],
      },
    },
    a_retravailler: {
      type: "array",
      items: {
        type: "object",
        properties: { notion: { type: "string" }, raison: { type: "string" } },
        required: ["notion"],
      },
    },
    prochaine_action: {
      type: "object",
      properties: {
        titre: { type: "string" },
        detail: { type: "string" },
        duree: { type: "string" },
        consigne: { type: "string" },
      },
      required: ["titre", "consigne"],
    },
    verification: {
      type: "object",
      properties: {
        question: { type: "string" },
        reponse_attendue: { type: "string" },
        accepte: { type: "array", items: { type: "string" } },
        explication: { type: "string" },
      },
      required: ["question", "reponse_attendue"],
    },
  },
  required: ["synthese", "compris", "a_retravailler", "prochaine_action", "verification"],
};

export default function SessionRecap({ open, onClose, messages, subject, level, chapter, onNextAction }) {
  const [recap, setRecap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [answer, setAnswer] = useState("");
  const [check, setCheck] = useState(null);
  const [revisionsSaved, setRevisionsSaved] = useState(false);
  const [revisionsSaving, setRevisionsSaving] = useState(false);
  const [revisionError, setRevisionError] = useState("");

  useEffect(() => {
    if (!open) {
      setRecap(null);
      setAnswer("");
      setCheck(null);
      setError(null);
      return;
    }
    if (!recap && !loading && (messages?.length || 0) >= 2) generate();
  }, [open]);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const transcript = (messages || [])
        .map((m) => `${m.role === "user" ? "Élève" : "Tuteur"} : ${m.content || ""}`)
        .join("\n\n")
        .slice(-6000);

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Voici la fin d'une séance de tutorat${subject ? ` en ${subject}` : ""}${chapter ? ` (chapitre : ${chapter})` : ""}${level ? `, niveau ${level}` : ""}.

Séance :
"""${transcript}"""

Prépare le bilan de fin de séance, STRICTEMENT à partir de ce qui s'est passé dans la séance :
- "synthese" : 2 à 3 phrases qui résument ce qui a été travaillé et ce qui a progressé. Pas de formule creuse, pas de compliment générique.
- "compris" : 1 à 4 notions que l'élève a réellement comprises, chacune avec "preuve" (ce qu'il a dit ou réussi qui le montre). Si rien n'est démontré, renvoie une liste vide.
- "a_retravailler" : 0 à 3 notions restées fragiles, confondues ou non justifiées, chacune avec "raison" (l'erreur ou l'hésitation observée). Ne mets rien par politesse.
- "prochaine_action" : UNE action concrète à faire ensuite, avec "titre" (3 à 6 mots), "detail" (une phrase qui dit quoi faire), "duree" (ex. « 10 min ») et "consigne" (la demande exacte à envoyer au tuteur pour la commencer).
- "verification" : une seule mini-question qui oblige à RÉUTILISER une notion de la séance seul, avec "reponse_attendue" (réponse courte et exacte), "accepte" (2 à 3 formulations équivalentes acceptées) et "explication" (une phrase qui rappelle la règle).
La question de vérification ne doit pas être une question déjà posée pendant la séance et doit être faisable en une ligne. Utilise du LaTeX entre $...$ pour les formules. Réponds uniquement en JSON.`,
        response_json_schema: SCHEMA,
      });

      if (!res?.synthese || !res?.verification?.question) throw new Error("Bilan incomplet");
      setRecap(res);
    } catch (e) {
      setError("Le bilan n'a pas pu être préparé.");
    }
    setLoading(false);
  }

  function checkAnswer() {
    const v = recap?.verification;
    if (!v || !answer.trim()) return;
    const result = gradeExercise(
      { type: "courte", answer: v.reponse_attendue, accepted: v.accepte || [] },
      answer,
    );
    setCheck(result);
  }

  // Les notions à retravailler deviennent des cartes de révision espacée :
  // elles seront reproposées au bon moment, pas seulement affichées ici.
  async function createRevisions() {
    if (revisionsSaving || revisionsSaved) return;
    setRevisionsSaving(true);
    setRevisionError("");
    try {
      const res = await base44.functions.invoke("revisionBuildCards", {
        subject,
        level,
        chapter,
        notions: recap?.a_retravailler || [],
        source: "notion_fragile",
      });
      setRevisionsSaved(true);
      return res?.data;
    } catch (e) {
      setRevisionError("Les révisions n'ont pas pu être créées.");
    } finally {
      setRevisionsSaving(false);
    }
  }

  const v = recap?.verification;
  const action = recap?.prochaine_action;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto merci-scroll">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-heading font-bold text-[#2A1F45]">
            <ClipboardCheck className="w-5 h-5 text-[#A685E2]" /> Bilan de séance
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex flex-col items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#A685E2] mb-3" />
            <p className="text-sm text-muted-foreground font-body">Je prépare ton bilan…</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 py-10">
            <p className="text-sm text-muted-foreground font-body">{error}</p>
            <Button variant="outline" onClick={generate}>
              <RotateCcw className="w-4 h-4 mr-1.5" /> Réessayer
            </Button>
          </div>
        )}

        {!loading && recap && (
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-2xl bg-[#F5F0FF] border border-[#DCD6F7]"
            >
              <p className="text-sm text-[#2A1F45] font-body leading-relaxed">
                <MathText>{recap.synthese}</MathText>
              </p>
            </motion.div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Compris
                </p>
                {(recap.compris || []).length === 0 ? (
                  <p className="text-xs text-emerald-700/70 font-body">Rien de démontré seul pour l'instant.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {recap.compris.map((c, i) => (
                      <li key={i} className="text-xs text-emerald-900 font-body leading-snug">
                        <span className="font-bold">{c.notion}</span>
                        {c.preuve ? <span className="text-emerald-800/80"> — {c.preuve}</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-2">
                  <Target className="w-3.5 h-3.5" /> À retravailler
                </p>
                {(recap.a_retravailler || []).length === 0 ? (
                  <p className="text-xs text-amber-700/70 font-body">Rien de fragile repéré cette fois.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {recap.a_retravailler.map((c, i) => (
                      <li key={i} className="text-xs text-amber-900 font-body leading-snug">
                        <span className="font-bold">{c.notion}</span>
                        {c.raison ? <span className="text-amber-800/80"> — {c.raison}</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
                {(recap.a_retravailler || []).length > 0 && (
                  <button
                    onClick={createRevisions}
                    disabled={revisionsSaving || revisionsSaved}
                    className="mt-2.5 w-full text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 transition disabled:opacity-70"
                  >
                    {revisionsSaved
                      ? "Questions de révision créées ✓"
                      : revisionsSaving
                        ? "Création des questions…"
                        : "Transformer en questions de révision"}
                  </button>
                )}
                {revisionError && <p className="text-[11px] text-red-600 font-body mt-1">{revisionError}</p>}
              </div>
            </div>

            {action && (
              <div className="p-3.5 rounded-2xl bg-card border-2 border-[#DCD6F7]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#A685E2] mb-1">Prochaine action</p>
                <p className="text-sm font-bold text-[#2A1F45] font-heading">{action.titre}</p>
                {action.detail && <p className="text-xs text-muted-foreground font-body mt-1">{action.detail}</p>}
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  {action.duree && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF8C9] text-[#7C5A00]">
                      {action.duree}
                    </span>
                  )}
                  <Button
                    size="sm"
                    className="ml-auto bg-[#A685E2] hover:bg-[#9575E8] text-white"
                    onClick={() => onNextAction?.(action.consigne || action.titre)}
                  >
                    Travailler maintenant <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {v && (
              <div className="p-3.5 rounded-2xl bg-[#FFF8C9]/70 border border-[#FFE169]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#7C5A00] mb-1.5">
                  Vérifie que tu peux le refaire seul
                </p>
                <p className="text-sm text-[#2A1F45] font-body leading-relaxed">
                  <MathText>{v.question}</MathText>
                </p>

                {!check ? (
                  <div className="flex items-center gap-2 mt-2.5">
                    <Input
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") checkAnswer(); }}
                      placeholder="Ta réponse…"
                      className="bg-white"
                    />
                    <Button size="sm" onClick={checkAnswer} disabled={!answer.trim()}>Vérifier</Button>
                  </div>
                ) : (
                  <div className={`mt-2.5 p-2.5 rounded-xl border ${check.correct ? "bg-emerald-50 border-emerald-200" : "bg-white border-amber-200"}`}>
                    <p className={`text-xs font-bold ${check.correct ? "text-emerald-800" : "text-amber-800"}`}>
                      {check.correct
                        ? "Bien joué : tu peux réutiliser cette notion seul."
                        : "Pas encore seul : la réponse attendue est ci-dessous."}
                    </p>
                    {!check.correct && (
                      <p className="text-xs text-[#2A1F45] font-body mt-1">
                        Réponse : <MathText>{v.reponse_attendue}</MathText>
                      </p>
                    )}
                    {v.explication && (
                      <p className="text-xs text-muted-foreground font-body mt-1">
                        <MathText>{v.explication}</MathText>
                      </p>
                    )}
                    {!check.correct && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => onNextAction?.(`Je veux retravailler : ${v.question}`)}
                      >
                        Revoir cette notion
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}