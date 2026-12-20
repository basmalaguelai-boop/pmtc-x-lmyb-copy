import { Search, EyeOff, Eye, X } from "lucide-react";
import { SUBJECTS } from "@/lib/formulaCards";

// Barre de recherche, sélecteur de matière, pastilles de chapitres et mode test.
export default function FormulaFilterBar({
  query, onQuery, subject, onSubject, theme, onTheme,
  themes, selfTest, onSelfTest, resultCount,
}) {
  return (
    <div className="space-y-3 mb-6">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Chercher une formule ou une variable… (Pythagore, ondes, dérivée)"
            className="w-full h-11 pl-10 pr-9 rounded-full bg-card border border-border text-sm font-body text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/15 transition"
          />
          {query && (
            <button onClick={() => onQuery("")} aria-label="Effacer" className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-muted flex items-center justify-center hover:bg-muted/70">
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          )}
        </div>

        <button
          onClick={() => onSelfTest(!selfTest)}
          aria-pressed={selfTest}
          className={`h-11 shrink-0 inline-flex items-center gap-2 px-4 rounded-full text-sm font-body font-semibold border transition ${
            selfTest
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-card text-foreground border-border hover:border-primary/40"
          }`}
        >
          {selfTest ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          Auto-évaluation
        </button>
      </div>

      {/* Matières */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            onClick={() => { onSubject(s.id); onTheme(null); }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-body font-semibold transition border ${
              subject === s.id
                ? "bg-foreground text-background border-foreground"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            <span className="mr-1">{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* Chapitres — pastilles pastel */}
      {themes.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => onTheme(null)}
            className={`px-3 py-1 rounded-full text-[11px] font-body font-semibold transition ${
              theme === null ? "bg-muted text-foreground" : "bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            Tous les chapitres
          </button>
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => onTheme(theme === t.id ? null : t.id)}
              className="px-3 py-1 rounded-full text-[11px] font-body font-semibold transition border"
              style={{
                background: t.pastel.paper,
                borderColor: theme === t.id ? t.pastel.ink : t.pastel.line,
                color: t.pastel.ink,
                boxShadow: theme === t.id ? `inset 0 0 0 1px ${t.pastel.ink}55` : "none",
              }}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}

      <p className="text-[11px] font-body text-muted-foreground">
        {resultCount} fiche{resultCount > 1 ? "s" : ""}
        {selfTest && " · équations masquées, clique une fiche pour révéler"}
      </p>
    </div>
  );
}