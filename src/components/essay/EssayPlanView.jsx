export default function EssayPlanView({ result, discipline }) {
  if (!result) {
    return (
      <div className="rounded-2xl bg-card border border-border p-10 text-center">
        <p className="text-sm font-body text-muted-foreground">
          Le plan et les arguments apparaîtront après la génération.
        </p>
      </div>
    );
  }

  const parts = result.parts || [];

  return (
    <div className="space-y-3">
      {result.problematique && (
        <div className="rounded-2xl bg-card border border-border p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Problématique</p>
          <p className="text-sm font-body text-foreground">{result.problematique}</p>
        </div>
      )}

      {parts.map((part, pi) => (
        <div key={pi} className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ background: discipline.accent }}
            >
              {pi + 1}
            </span>
            <p className="font-heading font-bold text-sm text-foreground">{part.title}</p>
          </div>
          <div className="space-y-2.5">
            {(part.arguments || []).map((arg, ai) => (
              <div key={ai} className="pl-3 border-l-2" style={{ borderColor: `${discipline.accent}33` }}>
                <p className="text-sm font-body text-foreground">{arg.claim}</p>
                {arg.evidence && (
                  <p className="text-xs font-body text-muted-foreground mt-0.5">{arg.evidence}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}