import { useState } from "react";
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react";

export default function EssayComposer({
  discipline,
  subject,
  onSubjectChange,
  onGenerate,
  loading,
  error,
  tab,
  onTab,
  highlight,
  onHighlight,
  problematique,
  showProblematique,
  onToggleProblematique,
  hasResult,
}) {
  const [samplesOpen, setSamplesOpen] = useState(false);
  const accent = discipline.accent;
  const tabs = [
    { id: "essay", label: discipline.essayLabel },
    { id: "plan", label: "Plan & Arguments" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onGenerate();
          }}
          placeholder={discipline.placeholder}
          className="flex-1 h-11 px-4 rounded-xl border border-border bg-card text-sm font-body text-foreground outline-none focus:ring-2"
        />

        <div className="flex gap-2">
          <div className="relative">
            <button
              onClick={() => setSamplesOpen((v) => !v)}
              className="h-11 px-3 rounded-xl border border-border bg-card text-xs font-bold text-foreground flex items-center gap-1.5 hover:bg-muted transition"
            >
              Sample <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {samplesOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setSamplesOpen(false)} />
                <div className="absolute right-0 top-12 z-30 w-80 rounded-xl border border-border bg-card shadow-xl p-1.5">
                  {discipline.samples.map((sample) => (
                    <button
                      key={sample}
                      onClick={() => {
                        onSubjectChange(sample);
                        setSamplesOpen(false);
                      }}
                      className="w-full text-left text-xs font-body text-foreground p-2.5 rounded-lg hover:bg-muted transition"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            onClick={onGenerate}
            disabled={loading || !subject.trim()}
            className="h-11 px-5 rounded-xl text-sm font-bold text-white flex items-center gap-2 disabled:opacity-50 transition"
            style={{ background: accent }}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Generate
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-body text-destructive">{error}</p>}

      {hasResult && (
        <button
          onClick={onToggleProblematique}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition"
          style={{ background: `${accent}14`, color: accent }}
        >
          Problématique
          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showProblematique ? "rotate-90" : ""}`} />
        </button>
      )}
      {hasResult && showProblematique && problematique && (
        <p className="text-sm font-body text-foreground pl-3 border-l-2" style={{ borderColor: accent }}>
          {problematique}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        <div className="inline-flex rounded-full bg-muted p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onHighlight(!highlight)}
          className="flex items-center gap-2 text-xs font-body text-muted-foreground"
        >
          Highlight Dates &amp; Terms
          <span
            className="relative w-9 h-5 rounded-full transition-colors"
            style={{ background: highlight ? accent : "hsl(var(--muted))" }}
          >
            <span
              className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all"
              style={{ left: highlight ? 18 : 2 }}
            />
          </span>
        </button>
      </div>
    </div>
  );
}