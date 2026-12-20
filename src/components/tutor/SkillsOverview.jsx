// SkillsOverview — suivi des compétences lisible par l'élève.
// Trois familles seulement : maîtrisées, en cours, à revoir. Chaque compétence
// est illustrée par une preuve réelle (une question qu'il a réussie seul) ou par
// l'erreur qui revient — jamais un pourcentage abstrait.
// Rendu compact : trois lignes de compteurs, le détail ne s'ouvre que si l'élève
// le demande. Sans cadre : il s'insère dans la carte unique du tuteur.

import { useState, useEffect } from "react";
import { Loader2, ChevronDown, Target } from "lucide-react";
import { base44 } from "@/api/base44Client";

const GROUPS = [
  { key: "maitrisees", label: "Maîtrisées", states: ["confirme", "reussi_seul"], dot: "bg-emerald-500" },
  { key: "en_cours", label: "En cours", states: ["en_cours"], dot: "bg-sky-500" },
  { key: "a_revoir", label: "À revoir", states: ["a_travailler"], dot: "bg-amber-500" },
];

export default function SkillsOverview() {
  const [skills, setSkills] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [openKey, setOpenKey] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    const [sPage, aPage] = await Promise.all([
      base44.entities.VisualTutorSkill.filter({}, { sort: "-updated_date", limit: 100 }),
      base44.entities.VisualTutorAttempt.filter({}, { sort: "-created_date", limit: 100 }),
    ]);
    setSkills(Array.isArray(sPage) ? sPage : sPage?.items || []);
    setAttempts(Array.isArray(aPage) ? aPage : aPage?.items || []);
  }

  // Preuve concrète : la dernière question réussie seul sur cette compétence.
  function proofFor(skill) {
    const hit = attempts.find(
      (a) => a.skill === skill.skill && a.evaluation === "exacte" && a.question_text,
    );
    return hit?.question_text || "";
  }

  if (skills === null) {
    return (
      <section className="w-full">
        <div className="flex justify-center py-3"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
      </section>
    );
  }

  const tracked = skills.filter((s) => GROUPS.some((g) => g.states.includes(s.state)));

  return (
    <section className="w-full text-left">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#E4F1FD]">
          <Target className="h-3.5 w-3.5 text-[#1D4ED8]" />
        </span>
        <p className="font-heading text-sm font-bold text-foreground">Compétences</p>
        {tracked.length > 0 && (
          <span className="rounded-full bg-[#E4F1FD] px-2 py-0.5 text-[10px] font-bold text-[#1E3A8A]">
            {tracked.length} suivies
          </span>
        )}
      </div>

      {tracked.length === 0 ? (
        <p className="mt-1 text-xs text-muted-foreground font-body">
          Rien de suivi pour l'instant : les compétences apparaissent dès les premières questions du tuteur.
        </p>
      ) : (
        <div className="mt-1.5 divide-y divide-border/60">
          {GROUPS.map((g) => {
            const items = tracked.filter((s) => g.states.includes(s.state));
            const open = openKey === g.key;
            return (
              <div key={g.key}>
                <button
                  type="button"
                  disabled={!items.length}
                  onClick={() => setOpenKey(open ? null : g.key)}
                  className="flex w-full items-center gap-2 py-2 text-left disabled:opacity-45"
                >
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${g.dot}`} />
                  <span className="text-xs font-semibold text-foreground">{g.label}</span>
                  <span className="text-[11px] text-muted-foreground">{items.length}</span>
                  {items.length > 0 && (
                    <ChevronDown
                      className={`ml-auto h-3.5 w-3.5 text-muted-foreground transition ${open ? "rotate-180" : ""}`}
                    />
                  )}
                </button>

                {open && (
                  <ul className="space-y-1.5 pb-2 pl-3.5">
                    {items.slice(0, 4).map((s) => {
                      const proof = proofFor(s);
                      return (
                        <li key={s.id} className="text-[11px] leading-snug font-body text-foreground">
                          <span className="font-semibold">{s.skill}</span>
                          {s.state === "a_travailler" && s.recurring_error ? (
                            <span className="text-muted-foreground"> — {s.recurring_error}</span>
                          ) : proof ? (
                            <span className="text-muted-foreground"> — « {proof} »</span>
                          ) : s.autonomous_success_count > 0 ? (
                            <span className="text-muted-foreground"> — {s.autonomous_success_count} réussite(s) seul</span>
                          ) : null}
                        </li>
                      );
                    })}
                    {items.length > 4 && (
                      <li className="text-[11px] text-muted-foreground font-body">+ {items.length - 4} autre(s)</li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}