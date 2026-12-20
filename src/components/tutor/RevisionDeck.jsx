// RevisionDeck — révision espacée des notions fragiles.
// Les questions créées depuis une séance (erreurs, notions à retravailler)
// reviennent ici le jour prévu : une question à la fois, correction immédiate,
// puis la carte est replanifiée côté serveur.
// Rendu sans cadre : il s'insère dans la carte unique du tuteur.

import { useState, useEffect } from "react";
import { Loader2, CalendarClock, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MathText from "@/components/matieres/MathText";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const todayStr = () => new Date().toISOString().slice(0, 10);

function formatDay(d) {
  if (!d) return "";
  try {
    return new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  } catch {
    return d;
  }
}

export default function RevisionDeck() {
  const [cards, setCards] = useState(null);
  const [nextDue, setNextDue] = useState(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    const page = await base44.entities.RevisionCard.filter({}, { sort: "due_date", limit: 100 });
    const all = Array.isArray(page) ? page : page?.items || [];
    const t = todayStr();
    setCards(all.filter((c) => (c.due_date || t) <= t));
    const upcoming = all.filter((c) => c.due_date && c.due_date > t).map((c) => c.due_date).sort();
    setNextDue(upcoming[0] || null);
  }

  async function check() {
    const card = cards?.[0];
    if (!card || !answer.trim()) return;
    setSaving(true);
    try {
      const res = await base44.functions.invoke("revisionAnswerCard", { card_id: card.id, answer });
      setResult(res?.data || null);
    } finally {
      setSaving(false);
    }
  }

  function next() {
    setCards((prev) => (prev || []).slice(1));
    setAnswer("");
    setResult(null);
  }

  const card = cards?.[0] || null;

  return (
    <section className="w-full text-left">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EFE7FB]">
          <CalendarClock className="h-3.5 w-3.5 text-[#7C3AED]" />
        </span>
        <p className="font-heading text-sm font-bold text-foreground">Révisions du jour</p>
        {cards && cards.length > 0 && (
          <span className="rounded-full bg-[#EFE7FB] px-2 py-0.5 text-[10px] font-bold text-[#4C1D95]">
            {cards.length} à faire
          </span>
        )}
      </div>

      {cards === null && (
        <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
      )}

      {cards !== null && !card && (
        <div className="mt-1">
          <p className="text-xs text-muted-foreground font-body">Rien à réviser aujourd'hui.</p>
          {nextDue && (
            <p className="text-xs text-muted-foreground font-body mt-1 flex items-center gap-1">
              <CalendarClock className="w-3.5 h-3.5" /> Prochaine révision le {formatDay(nextDue)}
            </p>
          )}
        </div>
      )}

      {card && (
        <div className="mt-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{card.skill}</p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-foreground font-body">
            <MathText>{card.question}</MathText>
          </p>

          {!result ? (
            <div className="mt-2.5 flex items-center gap-2">
              <Input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") check(); }}
                placeholder="Ta réponse…"
                className="h-9 text-sm"
              />
              <Button size="sm" onClick={check} disabled={saving || !answer.trim()}>
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Vérifier"}
              </Button>
            </div>
          ) : (
            <div className="mt-2.5 border-l-2 border-border pl-3">
              <p className={`text-xs font-semibold flex items-center gap-1 ${result.correct ? "text-emerald-700" : "text-amber-700"}`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                {result.correct
                  ? `Bien joué — revient le ${formatDay(result.due_date)}`
                  : "Pas encore — revient demain"}
              </p>
              {!result.correct && (
                <p className="text-xs text-foreground font-body mt-1">
                  Réponse : <MathText>{result.expected}</MathText>
                </p>
              )}
              {result.explanation && (
                <p className="text-xs text-muted-foreground font-body mt-1">
                  <MathText>{result.explanation}</MathText>
                </p>
              )}
              <Button size="sm" variant="ghost" className="mt-1.5 -ml-2 h-7 px-2 text-xs" onClick={next}>
                {cards.length > 1 ? "Question suivante" : "Terminer"}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}