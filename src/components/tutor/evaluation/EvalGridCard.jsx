import { Target, TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";

const NIVEAUX = {
  acquis: { label: "Acquis", color: "#15803D", bg: "#DCFCE7", bar: "#22C55E" },
  en_cours: { label: "En cours", color: "#B45309", bg: "#FEF3C7", bar: "#F59E0B" },
  a_retravailler: { label: "À retravailler", color: "#B91C1C", bg: "#FEE2E2", bar: "#EF4444" },
  non_evalue: { label: "Non évalué", color: "#6B7280", bg: "#F3F4F6", bar: "#D1D5DB" },
};

const FACTEUR = { acquis: 100, en_cours: 55, a_retravailler: 12, non_evalue: 0 };

// La note estimée vient de la grille de la matière et du niveau : elle dit où en
// est l'élève, compétence par compétence, et non « combien de points ».
export default function EvalGridCard({ grille }) {
  if (!grille?.competences?.length || grille.note === null) return null;
  const sur100 = grille.bareme === 100;
  const note = sur100 ? `${grille.note} / 100` : `${String(grille.note).replace(".", ",")} / 20`;

  return (
    <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white p-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#9575E8]">
            <Target className="h-3 w-3" /> Note estimée sur la grille
          </p>
          <p className="mt-0.5 font-heading text-2xl font-bold text-[#2A1F45]">{note}</p>
          <p className="text-[9px] leading-snug text-[#8B7FA8] font-body">
            {grille.intitule} · {grille.evaluated}/{grille.total} compétences évaluées
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#F5F0FF] px-2 py-0.5 text-[9px] font-bold text-[#7251b8]">
          estimation
        </span>
      </div>

      <div className="mt-2 space-y-1.5">
        {grille.competences.map((c) => {
          const n = NIVEAUX[c.niveau] || NIVEAUX.non_evalue;
          return (
            <div key={c.nom}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-bold text-[#2A1F45] font-body">{c.nom}</p>
                <span
                  className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                  style={{ color: n.color, background: n.bg }}
                >
                  {n.label}
                </span>
              </div>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-[#F1EDF9]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${FACTEUR[c.niveau] || 0}%`, background: n.bar }}
                />
              </div>
              {c.preuve && <p className="mt-0.5 text-[10px] leading-snug text-[#6B6480] font-body">{c.preuve}</p>}
            </div>
          );
        })}
      </div>

      {(grille.points_forts?.length > 0 || grille.points_a_travailler?.length > 0 || grille.conseils?.length > 0) && (
        <div className="mt-2 space-y-1">
          {grille.points_forts?.length > 0 && (
            <p className="flex items-start gap-1 text-[10px] leading-snug text-[#15803D] font-body">
              <TrendingUp className="mt-[1px] h-3 w-3 shrink-0" />
              <span>
                <strong>Points forts :</strong> {grille.points_forts.join(" · ")}
              </span>
            </p>
          )}
          {grille.points_a_travailler?.length > 0 && (
            <p className="flex items-start gap-1 text-[10px] leading-snug text-[#B45309] font-body">
              <AlertTriangle className="mt-[1px] h-3 w-3 shrink-0" />
              <span>
                <strong>À travailler :</strong> {grille.points_a_travailler.join(" · ")}
              </span>
            </p>
          )}
          {grille.conseils?.length > 0 && (
            <p className="flex items-start gap-1 text-[10px] leading-snug text-[#4B3F63] font-body">
              <Lightbulb className="mt-[1px] h-3 w-3 shrink-0 text-[#A685E2]" />
              <span>{grille.conseils.join(" · ")}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}