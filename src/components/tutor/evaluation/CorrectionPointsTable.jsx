// Détail d'un exercice en tableau : à gauche les fragments réellement écrits
// qui posent problème, à droite la raison et la formulation juste. Les couleurs
// pastel portent le sens : rose = ce qui est faux, bleu = ce qu'il faut écrire,
// jaune = la règle à retenir, violet = l'en-tête du tableau.

const P = {
  pink: { bg: "#FCE4EF", border: "#F5B8D0", text: "#8C2F52" },
  blue: { bg: "#E4F1FD", border: "#B6D8F7", text: "#1F4E79" },
  yellow: { bg: "#FFF7CC", border: "#F5E08A", text: "#7A5C00" },
  purple: { bg: "#EFE7FB", border: "#CDB9F0", text: "#4C2A82" },
};

// Les mots décisifs sont entourés de ** par la correction : ils passent en gras.
function Bold({ text }) {
  return (
    <>
      {String(text || "")
        .split(/\*\*/)
        .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part))}
    </>
  );
}

export default function CorrectionPointsTable({ exercice }) {
  const q = exercice || {};
  const points = Array.isArray(q.points) ? q.points.filter((p) => p?.ecrit || p?.juste) : [];
  const rows = points.length
    ? points
    : q.ce_qui_est_ecrit || q.explication || q.correction
      ? [{ ecrit: q.ce_qui_est_ecrit, pourquoi: q.explication, juste: q.correction }]
      : [];

  if (!rows.length) {
    return (
      <p className="rounded-lg px-2 py-1.5 text-[11px] leading-snug font-body" style={{ background: P.blue.bg, color: P.blue.text }}>
        Aucune erreur de fond relevée sur cet exercice.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="overflow-hidden rounded-xl border-2 bg-white" style={{ borderColor: P.purple.border }}>
        <div className="grid grid-cols-1 sm:grid-cols-2" style={{ borderColor: P.purple.border }}>
          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide" style={{ background: P.purple.bg, color: P.purple.text }}>
            Ce que tu as écrit
          </p>
          <p
            className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide"
            style={{ background: P.purple.bg, color: P.purple.text, borderTop: `1px solid ${P.purple.border}` }}
          >
            Pourquoi c'est faux · ce qui est juste
          </p>
        </div>

        {rows.map((r, i) => (
          <div
            key={i}
            className="grid grid-cols-1 sm:grid-cols-2"
            style={{ borderTop: `1px solid ${P.purple.border}` }}
          >
            <div className="flex gap-1 px-2 py-1.5">
              <span className="mt-0.5 shrink-0 text-[11px] leading-none" style={{ color: P.pink.text }}>
                •
              </span>
              <p className="text-[11px] font-bold leading-snug font-body" style={{ color: P.pink.text }}>
                {r.ecrit ? <Bold text={r.ecrit} /> : "Rien n'est écrit"}
              </p>
            </div>
            <div className="space-y-1 px-2 py-1.5" style={{ borderTop: "1px solid #F2ECFB" }}>
              {r.pourquoi && (
                <p className="text-[11px] leading-snug text-[#4B3F63] font-body">
                  <strong className="font-bold text-[#2A1F45]">Pourquoi : </strong>
                  <Bold text={r.pourquoi} />
                </p>
              )}
              {r.juste && (
                <p className="rounded-lg px-1.5 py-1 text-[11px] leading-snug font-body" style={{ background: P.blue.bg, color: P.blue.text }}>
                  <strong className="font-bold">À écrire : </strong>
                  <Bold text={r.juste} />
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {q.regle && (
        <p className="rounded-lg border px-2 py-1 text-[11px] leading-snug font-body" style={{ background: P.yellow.bg, borderColor: P.yellow.border, color: P.yellow.text }}>
          <strong className="font-bold">À retenir : </strong>
          <Bold text={q.regle} />
        </p>
      )}
    </div>
  );
}