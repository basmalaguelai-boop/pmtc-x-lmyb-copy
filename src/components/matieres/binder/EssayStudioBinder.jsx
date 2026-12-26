import { useState } from "react";
import {
  X,
  Loader2,
  ChevronDown,
  PenLine,
  GraduationCap,
  Map as MapIcon,
  Presentation as PresentationIcon,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { NOISE, PAPER, RULED } from "@/lib/binderTextures";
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

export default function EssayStudioBinder({ onClose }) {
  const [disciplineId, setDisciplineId] = useState("hisgeo");
  const [language, setLanguage] = useState("fr");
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
    <div className="flex-1 flex flex-col sm:flex-row min-w-0 overflow-y-auto sm:overflow-hidden">
      {/* Page gauche — sujet et outils du studio */}
      <div
        className="sm:w-[336px] sm:shrink-0 sm:overflow-y-auto merci-scroll px-5 py-5 rounded-t-[14px] sm:rounded-t-none sm:rounded-l-[14px]"
        style={{
          background: `${NOISE}, linear-gradient(to left, rgba(120,80,60,0.08), transparent 40px), ${PAPER}`,
        }}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-patrick text-2xl text-slate-700 leading-none">Essay Studio</p>
            <p className="font-body text-[10px] text-slate-400 mt-1">HisGeo · English Literature</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/70 transition" title="Refermer">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="inline-flex w-full rounded-full bg-white/70 p-1 mb-3" style={{ boxShadow: "inset 0 1px 2px rgba(80,50,60,0.08)" }}>
          {DISCIPLINES.map((d) => {
            const active = d.id === discipline.id;
            return (
              <button
                key={d.id}
                onClick={() => resetForDiscipline(d.id)}
                className={`flex-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition ${
                  active ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
                style={active ? { background: d.accent } : {}}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="font-body text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {canSwitchLanguage ? "Langue de la copie" : "Copie en anglais"}
          </span>
          {canSwitchLanguage && (
            <div className="inline-flex rounded-full bg-white/70 p-0.5">
              {[
                { id: "fr", label: "Français" },
                { id: "en", label: "English" },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => changeLanguage(l.id)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition ${
                    lang === l.id ? "bg-white text-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600"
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
          rows={3}
          placeholder={lang === "en" && discipline.placeholderEn ? discipline.placeholderEn : discipline.placeholder}
          className="w-full p-2.5 rounded-xl bg-white/85 border border-slate-200 font-body text-[11.5px] leading-snug text-slate-700 resize-none focus:outline-none focus:ring-2"
        />

        <div className="flex gap-1.5 mt-2">
          <div className="relative flex-1">
            <button
              onClick={() => setSamplesOpen((v) => !v)}
              className="w-full h-9 rounded-xl bg-white/85 border border-slate-200 text-[11px] font-bold text-slate-600 flex items-center justify-center gap-1 hover:bg-white transition"
            >
              Sample <ChevronDown className="w-3 h-3" />
            </button>
            {samplesOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setSamplesOpen(false)} />
                <div className="absolute left-0 bottom-11 z-30 w-64 rounded-xl border border-slate-200 bg-white shadow-xl p-1.5">
                  {sampleList.map((sample) => (
                    <button
                      key={sample}
                      onClick={() => {
                        setSubject(sample);
                        setSamplesOpen(false);
                      }}
                      className="w-full text-left font-body text-[11px] text-slate-600 p-2 rounded-lg hover:bg-slate-50 transition"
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
            className="h-9 px-4 rounded-xl text-[11px] font-bold text-white flex items-center gap-1.5 disabled:opacity-50 transition"
            style={{ background: accent }}
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Generate
          </button>
        </div>

        {error && <p className="font-body text-[10.5px] text-rose-500 mt-2">{error}</p>}

        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400 mt-4 mb-1.5">Workspace</p>
        <div className="space-y-1">
          {TOOLS.map((tool) => {
            const active = tool.id === "essay" ? buildMode : view === tool.id;
            const Icon = tool.Icon;
            return (
              <button
                key={tool.id}
                onClick={() => selectTool(tool.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition ${
                  active ? "text-white" : "text-slate-600 hover:bg-white/70"
                }`}
                style={active ? { background: accent, boxShadow: `0 3px 10px ${accent}30` } : {}}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 font-patrick text-[15px] leading-none">{tool.label}</span>
                <span className={`font-body text-[9px] ${active ? "text-white/70" : "text-slate-400"}`}>{tool.hint}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/70 bg-white/60 p-2.5">
          <p className="font-body text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
            {discipline.dossier.label}
          </p>
          <p className="font-body text-[10.5px] leading-snug text-slate-500">{discipline.dossier.text}</p>
        </div>
      </div>

      <div
        className="hidden sm:block w-px shrink-0"
        style={{ background: "linear-gradient(to bottom, transparent, rgba(120,80,60,0.25), transparent)" }}
      />

      {/* Page droite — la copie */}
      <div
        className="flex-1 min-w-0 relative overflow-hidden rounded-b-[14px] sm:rounded-b-none"
        style={{
          background: `${NOISE}, linear-gradient(to right, rgba(120,80,60,0.08), transparent 40px), ${RULED}, ${PAPER}`,
        }}
      >
        <span className="absolute top-0 bottom-0 left-8 w-px bg-rose-200/70" />
        <div className="h-full overflow-y-auto merci-scroll pl-12 pr-6 py-5">
          {buildMode ? (
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <div className="inline-flex rounded-full bg-white/70 p-1">
                {[
                  { id: "essay", label: essayLabel },
                  { id: "plan", label: "Plan & Arguments" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1 rounded-full text-[10.5px] font-bold transition ${
                      tab === t.id ? "bg-white text-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setHighlight((v) => !v)}
                className="flex items-center gap-1.5 font-body text-[10px] text-slate-500"
              >
                Highlight Dates &amp; Terms
                <span
                  className="relative w-8 h-4 rounded-full transition-colors"
                  style={{ background: highlight ? accent : "rgba(15,23,42,0.15)" }}
                >
                  <span
                    className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all"
                    style={{ left: highlight ? 17 : 2 }}
                  />
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="font-patrick text-xl text-slate-600">{TITLES[view]}</p>
              <button
                onClick={() => setView("essay")}
                className="font-body text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-white/70 text-slate-500 hover:text-slate-700 transition"
              >
                ← Ma copie
              </button>
            </div>
          )}

          {view === "essay" && tab === "essay" && (
            <EssayCanvas essay={essay} highlight={highlight} loading={loading} discipline={discipline} />
          )}
          {view === "essay" && tab === "plan" && (
            <EssayPlanView result={essay} discipline={discipline} />
          )}
          {view === "grade" && (
            <EssayGradeView grade={grade} loading={grading} discipline={discipline} />
          )}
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
        </div>
      </div>
    </div>
  );
}