import { useState } from "react";
import {
  Loader2,
  ChevronDown,
  PenLine,
  GraduationCap,
  Map as MapIcon,
  Presentation as PresentationIcon,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  DISCIPLINES,
  ESSAY_SCHEMA,
  GRADE_SCHEMA,
  buildEssayPrompt,
  buildGradePrompt,
  buildTutorPrompt,
  essayLanguage,
  getDiscipline,
  isEssayTooShort,
} from "@/lib/essayStudio";
import EssayCanvas from "@/components/essay/EssayCanvas";
import EssayPlanView from "@/components/essay/EssayPlanView";
import EssayGradeView from "@/components/essay/EssayGradeView";
import EssayTutorView from "@/components/essay/EssayTutorView";
import EssayPresentation from "@/components/essay/EssayPresentation";

const TOOLS = [
  { id: "essay", label: "Build & Learn", hint: "copie & plan", Icon: PenLine },
  { id: "grade", label: "Grade My Essay", hint: "correction notée", Icon: GraduationCap },
  { id: "tutor", label: "Tutor & Maps", hint: "questions sur ta copie", Icon: MapIcon },
  { id: "present", label: "Presentation", hint: "lecture en grand", Icon: PresentationIcon },
];

const TITLES = {
  grade: "Correction de ta copie",
  tutor: "Tutor & Maps",
  present: "Presentation",
};

export default function EssayStudioWorkspace({ initialDiscipline = "hisgeo" }) {
  const [disciplineId, setDisciplineId] = useState(initialDiscipline);
  const [language, setLanguage] = useState(initialDiscipline === "hisgeo" ? "fr" : "en");
  const [subject, setSubject] = useState("");
  const [essay, setEssay] = useState(null);
  const [view, setView] = useState("essay");
  const [tab, setTab] = useState("essay");
  const [highlight, setHighlight] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [grade, setGrade] = useState(null);
  const [grading, setGrading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [tutorLoading, setTutorLoading] = useState(false);

  const discipline = getDiscipline(disciplineId);
  const accent = discipline.accent;
  // HisGeo se travaille en français ou en anglais ; English Literature toujours en anglais.
  const canSwitchLanguage = discipline.id === "hisgeo";
  const lang = essayLanguage(discipline, canSwitchLanguage ? language : undefined);
  const essayLabel = lang === "en" && discipline.essayLabelEn ? discipline.essayLabelEn : discipline.essayLabel;
  const sampleList = lang === "en" && discipline.samplesEn ? discipline.samplesEn : discipline.samples;

  function resetForDiscipline(id) {
    if (id === disciplineId) return;
    setDisciplineId(id);
    setLanguage(id === "hisgeo" ? "fr" : "en");
    setSubject("");
    setEssay(null);
    setGrade(null);
    setMessages([]);
    setError("");
    setView("essay");
    setTab("essay");
  }

  function changeLanguage(next) {
    if (next === language) return;
    setLanguage(next);
    setEssay(null);
    setGrade(null);
    setMessages([]);
    setError("");
    setView("essay");
    setTab("essay");
  }

  async function generate() {
    const question = subject.trim();
    if (!question || loading) return;
    setLoading(true);
    setError("");
    setGrade(null);
    setMessages([]);
    try {
      let response = await base44.integrations.Core.InvokeLLM({
        prompt: buildEssayPrompt(discipline, question, false, lang),
        response_json_schema: ESSAY_SCHEMA,
      });
      if (isEssayTooShort(response)) {
        const longer = await base44.integrations.Core.InvokeLLM({
          prompt: buildEssayPrompt(discipline, question, true, lang),
          response_json_schema: ESSAY_SCHEMA,
        });
        if (!isEssayTooShort(longer) || (longer?.paragraphs || []).length > (response?.paragraphs || []).length) {
          response = longer;
        }
      }
      setEssay(response);
      setView("essay");
      setTab("essay");
    } catch {
      setError("La génération a échoué. Réessaie.");
    }
    setLoading(false);
  }

  async function gradeEssay() {
    if (!essay || grading) return;
    setGrading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: buildGradePrompt(discipline, subject, essay, lang),
        response_json_schema: GRADE_SCHEMA,
      });
      setGrade(response);
    } catch {
      setError("La correction a échoué. Réessaie.");
    }
    setGrading(false);
  }

  async function askTutor(question) {
    if (!essay || tutorLoading) return;
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setTutorLoading(true);
    try {
      const answer = await base44.integrations.Core.InvokeLLM({
        prompt: buildTutorPrompt(discipline, subject, essay, question, lang),
      });
      setMessages((prev) => [...prev, { role: "assistant", content: String(answer || "").trim() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Je n'ai pas pu répondre. Réessaie." }]);
    }
    setTutorLoading(false);
  }

  function selectTool(id) {
    setView(id);
    if (id === "grade" && essay && !grade) gradeEssay();
  }

  const buildMode = view === "essay" || view === "plan";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
      {/* Sujet et outils du studio */}
      <aside className="rounded-3xl bg-card border border-border shadow-sm p-5 h-fit">
        <div className="inline-flex w-full rounded-full bg-muted p-1 mb-4">
          {DISCIPLINES.map((d) => {
            const active = d.id === discipline.id;
            return (
              <button
                key={d.id}
                onClick={() => resetForDiscipline(d.id)}
                className={`flex-1 px-3 py-2 rounded-full text-[11.5px] font-bold transition ${
                  active ? "text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
                style={active ? { background: d.accent } : {}}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="font-body text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {canSwitchLanguage ? "Langue de la copie" : "Copie en anglais"}
          </span>
          {canSwitchLanguage && (
            <div className="inline-flex rounded-full bg-muted p-0.5">
              {[
                { id: "fr", label: "Français" },
                { id: "en", label: "English" },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => changeLanguage(l.id)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition ${
                    lang === l.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          rows={4}
          placeholder={lang === "en" && discipline.placeholderEn ? discipline.placeholderEn : discipline.placeholder}
          className="w-full p-3 rounded-2xl bg-background border border-border font-body text-[12.5px] leading-relaxed text-foreground resize-none focus:outline-none focus:ring-2"
          style={{ ["--tw-ring-color"]: `${accent}55` }}
        />

        <div className="flex gap-2 mt-2">
          <div className="relative flex-1">
            <button
              onClick={() => setSamplesOpen((v) => !v)}
              className="w-full h-10 rounded-xl bg-background border border-border text-[11.5px] font-bold text-muted-foreground flex items-center justify-center gap-1 hover:text-foreground transition"
            >
              Sample <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {samplesOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setSamplesOpen(false)} />
                <div className="absolute left-0 bottom-12 z-30 w-72 rounded-2xl border border-border bg-card shadow-xl p-1.5">
                  {sampleList.map((sample) => (
                    <button
                      key={sample}
                      onClick={() => {
                        setSubject(sample);
                        setSamplesOpen(false);
                      }}
                      className="w-full text-left font-body text-[11.5px] text-muted-foreground p-2 rounded-lg hover:bg-muted transition"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            onClick={generate}
            disabled={loading || !subject.trim()}
            className="h-10 px-5 rounded-xl text-[11.5px] font-bold text-white flex items-center gap-1.5 disabled:opacity-50 transition"
            style={{ background: accent }}
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Generate
          </button>
        </div>

        {error && <p className="font-body text-[11px] text-rose-500 mt-2">{error}</p>}

        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground mt-5 mb-2">Workspace</p>
        <div className="space-y-1">
          {TOOLS.map((tool) => {
            const active = tool.id === "essay" ? buildMode : view === tool.id;
            const Icon = tool.Icon;
            return (
              <button
                key={tool.id}
                onClick={() => selectTool(tool.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${
                  active ? "text-white" : "text-muted-foreground hover:bg-muted"
                }`}
                style={active ? { background: accent, boxShadow: `0 4px 12px ${accent}30` } : {}}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 font-heading font-semibold text-[13px]">{tool.label}</span>
                <span className={`font-body text-[9.5px] ${active ? "text-white/70" : "text-muted-foreground"}`}>
                  {tool.hint}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-background p-3">
          <p className="font-body text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
            {discipline.dossier.label}
          </p>
          <p className="font-body text-[11px] leading-relaxed text-muted-foreground">{discipline.dossier.text}</p>
        </div>
      </aside>

      {/* La copie, en grand */}
      <section className="rounded-3xl bg-card border border-border shadow-lg p-5 lg:p-7 min-h-[72vh]">
        {buildMode ? (
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div className="inline-flex rounded-full bg-muted p-1">
              {[
                { id: "essay", label: essayLabel },
                { id: "plan", label: "Plan & Arguments" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-1.5 rounded-full text-[11.5px] font-bold transition ${
                    tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setHighlight((v) => !v)}
              className="flex items-center gap-2 font-body text-[11px] text-muted-foreground"
            >
              Highlight Dates &amp; Terms
              <span
                className="relative w-9 h-5 rounded-full transition-colors"
                style={{ background: highlight ? accent : "hsl(var(--border))" }}
              >
                <span
                  className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all"
                  style={{ left: highlight ? 19 : 2 }}
                />
              </span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 mb-4">
            <p className="font-heading text-lg font-bold text-foreground">{TITLES[view]}</p>
            <button
              onClick={() => setView("essay")}
              className="font-body text-[11px] font-bold px-3 py-1.5 rounded-full bg-muted text-muted-foreground hover:text-foreground transition"
            >
              ← Ma copie
            </button>
          </div>
        )}

        {view === "essay" && tab === "essay" && (
          <EssayCanvas essay={essay} highlight={highlight} loading={loading} discipline={discipline} />
        )}
        {view === "essay" && tab === "plan" && <EssayPlanView result={essay} discipline={discipline} />}
        {view === "grade" && <EssayGradeView grade={grade} loading={grading} discipline={discipline} />}
        {view === "tutor" && (
          <EssayTutorView
            messages={messages}
            onAsk={askTutor}
            loading={tutorLoading}
            discipline={discipline}
            disabled={!essay}
          />
        )}
        {view === "present" && <EssayPresentation essay={essay} discipline={discipline} />}
      </section>
    </div>
  );
}