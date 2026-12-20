import { useState, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

function BlockMath({ math }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, { displayMode: true, throwOnError: false }),
      }}
    />
  );
}

function InlineMath({ math }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, { displayMode: false, throwOnError: false }),
      }}
    />
  );
}
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Calculator, Volume2, Loader2, Lightbulb, BookOpen, FlaskConical } from "lucide-react";
import { base44 } from "@/api/base44Client";
import FormulaCalculator from "./FormulaCalculator";

export default function FormulaCard({ formula }) {
  const [expanded, setExpanded] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioRef = useRef(null);

  const subjectColor = formula.subject === "Mathématiques"
    ? "bg-violet-100 text-violet-700 border-violet-200"
    : "bg-teal-100 text-teal-700 border-teal-200";

  const levelColor = {
    "6ème": "bg-blue-100 text-blue-700",
    "5ème": "bg-cyan-100 text-cyan-700",
    "4ème": "bg-green-100 text-green-700",
    "3ème": "bg-yellow-100 text-yellow-700",
    "2nde": "bg-orange-100 text-orange-700",
    "1ère": "bg-red-100 text-red-700",
  }[formula.level] || "bg-gray-100 text-gray-700";

  async function handleSpeak() {
    const text = `${formula.name}. ${formula.usage} ${formula.anecdote}`;
    setAudioLoading(true);
    try {
      const response = await base44.functions.invoke("elevenLabsTTS", { text });
      // response.data is the audio blob URL
      const blob = new Blob([response.data], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
      }
    } catch (e) {
      console.error(e);
    }
    setAudioLoading(false);
  }

  return (
    <Card className="border border-border hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-1.5 mb-2">
              <Badge variant="outline" className={`text-xs ${subjectColor}`}>
                {formula.subject === "Mathématiques" ? "📐 Maths" : "⚗️ SPC"}
              </Badge>
              <Badge variant="outline" className={`text-xs ${levelColor}`}>
                {formula.level}
              </Badge>
              <Badge variant="outline" className="text-xs bg-muted text-muted-foreground">
                {formula.chapter}
              </Badge>
            </div>
            <h3 className="font-heading font-bold text-base leading-tight">{formula.name}</h3>
          </div>
        </div>

        {/* LaTeX Formula */}
        <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10 text-center overflow-x-auto">
          <BlockMath math={formula.latex} />
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="gap-1.5 text-xs flex-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {expanded ? "Réduire" : "Fiche complète"}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCalc(!showCalc)}
            className="gap-1.5 text-xs flex-1"
          >
            <Calculator className="w-3.5 h-3.5" />
            Calculer
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSpeak}
            disabled={audioLoading}
            className="gap-1.5 text-xs"
          >
            {audioLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
          </Button>
        </div>
        <audio ref={audioRef} className="hidden" />
      </CardHeader>

      {/* Expanded details */}
      {expanded && (
        <CardContent className="pt-0 px-5 pb-5 space-y-4 border-t border-border mt-1">
          {/* Mode d'emploi */}
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-3">
            <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Mode d'emploi
            </p>
            <p className="text-sm text-blue-900">{formula.usage}</p>
          </div>

          {/* Variables */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
              <FlaskConical className="w-3.5 h-3.5" /> Légende & Unités
            </p>
            <div className="space-y-1.5">
              {formula.variables.map((v, i) => (
                <div key={i} className="flex items-start gap-2 text-sm bg-muted/50 rounded-lg px-3 py-2">
                  <span className="font-mono font-bold text-primary min-w-[3rem] shrink-0">
                    <InlineMath math={v.symbol} />
                  </span>
                  <span className="text-foreground flex-1">{v.desc}</span>
                  <span className="text-xs text-muted-foreground bg-background border border-border rounded px-1.5 py-0.5 shrink-0">
                    {v.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Anecdote */}
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-3">
            <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5" /> Culture & Histoire
            </p>
            <p className="text-sm text-amber-900 italic">{formula.anecdote}</p>
          </div>
        </CardContent>
      )}

      {/* Calculator */}
      {showCalc && (
        <div className="border-t border-border">
          <FormulaCalculator formula={formula} />
        </div>
      )}
    </Card>
  );
}