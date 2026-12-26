import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { ESSAY_SCHEMA, buildEssayPrompt, getDiscipline } from "@/lib/essayStudio";
import EssaySidebar from "@/components/essay/EssaySidebar";
import EssayComposer from "@/components/essay/EssayComposer";
import EssayDocument from "@/components/essay/EssayDocument";
import EssayPlanView from "@/components/essay/EssayPlanView";

export default function EssayStudioPage() {
  const navigate = useNavigate();
  const [disciplineId, setDisciplineId] = useState("hisgeo");
  const [subject, setSubject] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("essay");
  const [highlight, setHighlight] = useState(true);
  const [showProblematique, setShowProblematique] = useState(false);
  const [presenting, setPresenting] = useState(false);

  const discipline = getDiscipline(disciplineId);

  function changeDiscipline(id) {
    if (id === disciplineId) return;
    setDisciplineId(id);
    setSubject("");
    setResult(null);
    setError("");
    setTab("essay");
    setShowProblematique(false);
  }

  async function generate() {
    const question = subject.trim();
    if (!question || loading) return;
    setLoading(true);
    setError("");
    setShowProblematique(false);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: buildEssayPrompt(discipline, question),
        response_json_schema: ESSAY_SCHEMA,
      });
      setResult(response);
      setTab("essay");
    } catch {
      setError("La génération a échoué. Réessaie.");
    }
    setLoading(false);
  }

  function openWorkspace(id) {
    if (id === "build") return;
    if (id === "grade") return navigate("/eval/corriger");
    if (id === "tutor") return navigate("/tutor");
    if (id === "present" && result) setPresenting(true);
  }

  return (
    <div className="min-h-full bg-background flex flex-col lg:flex-row">
      <EssaySidebar
        discipline={discipline}
        onDisciplineChange={changeDiscipline}
        onWorkspace={openWorkspace}
      />

      <div className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 py-6 lg:py-8">
          <button
            onClick={() => navigate("/matieres")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground mb-5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Matières
          </button>

          <h1 className="font-heading text-2xl lg:text-3xl font-bold text-foreground">{discipline.title}</h1>
          <p className="text-sm font-body text-muted-foreground mt-1 mb-6">{discipline.subtitle}</p>

          <EssayComposer
            discipline={discipline}
            subject={subject}
            onSubjectChange={setSubject}
            onGenerate={generate}
            loading={loading}
            error={error}
            tab={tab}
            onTab={setTab}
            highlight={highlight}
            onHighlight={setHighlight}
            problematique={result?.problematique}
            showProblematique={showProblematique}
            onToggleProblematique={() => setShowProblematique((v) => !v)}
            hasResult={!!result}
          />

          <div className="mt-5">
            {tab === "essay" ? (
              <EssayDocument
                result={result}
                highlight={highlight}
                loading={loading}
                discipline={discipline}
              />
            ) : (
              <EssayPlanView result={result} discipline={discipline} />
            )}
          </div>
        </div>
      </div>

      {presenting && result && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
          <button
            onClick={() => setPresenting(false)}
            className="fixed top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
          <div className="max-w-3xl mx-auto px-6 py-16">
            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: discipline.accent }}>
              {discipline.title}
            </p>
            <h2 className="font-heading text-3xl font-bold text-slate-900 mb-8">{result.title || subject}</h2>
            {(result.paragraphs || []).map((paragraph, i) => (
              <p key={i} className="text-lg leading-8 text-slate-800 font-body mb-6">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}