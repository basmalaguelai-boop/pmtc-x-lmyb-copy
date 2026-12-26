import { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, Check, X, RefreshCw, Bot, BookOpen, FlaskConical, Lightbulb, Trophy, Table2, ChevronRight, PenLine, Upload, Loader2 as Spinner, Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ScienceSchemas from "@/components/matieres/ScienceSchemas";
import MathText from "@/components/matieres/MathText";
import AnimatedCorrectionViewer from "@/components/matieres/AnimatedCorrectionViewer";
import SubQuestionInput from "@/components/matieres/SubQuestionInput";
import ExerciseControls from "@/components/matieres/ExerciseControls";
import ExerciseRecapSheet from "@/components/matieres/ExerciseRecapSheet";
import { exportElementToPdf } from "@/lib/exportToPdf";
import { useCoins } from "@/lib/CoinsContext";

const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B"];
const ADVANCED_LEVELS = ["1ère", "Terminale"];

export default function ScienceModulePage() {
  const location = useLocation();
  const { chapter, subject, level } = location.state || {};
  const { awardCoins } = useCoins();
  const [tab, setTab] = useState("course");
  const [course, setCourse] = useState(null);
  const [exercises, setExercises] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [loadingEx, setLoadingEx] = useState(false);
  const [answers, setAnswers] = useState({});
  const [validatedQuestions, setValidatedQuestions] = useState({});
  const [reasoning, setReasoning] = useState({});
  const [photoUrls, setPhotoUrls] = useState({});
  const [exportingPdf, setExportingPdf] = useState(false);
  // Difficulté choisie, exercices supplémentaires, réponses aux sous-questions
  // et récapitulatif de séance.
  const [difficulty, setDifficulty] = useState("moyen");
  const [loadingMore, setLoadingMore] = useState(false);
  const [subAnswers, setSubAnswers] = useState({});
  const [exportingRecap, setExportingRecap] = useState(false);
  const recapRef = useRef(null);
  const courseRef = useRef(null);
  const isAdvanced = ADVANCED_LEVELS.includes(level);

  const SUBJECT_STYLES = {
    "SVT": { color: "#10B981", emoji: "🌿" },
    "SES": { color: "#14B8A6", emoji: "📊" },
    "NSI": { color: "#0F766E", emoji: "💻" },
    "Enseignement scientifique": { color: "#6366F1", emoji: "🔭" },
  };
  const subjectStyle = SUBJECT_STYLES[subject] || { color: "#8B5CF6", emoji: "⚗️" };
  const subjectColor = subjectStyle.color;
  const subjectEmoji = subjectStyle.emoji;

  useEffect(() => {
    if (!chapter) return;
    generateCourse();
  }, [chapter, subject, level]);

  async function generateCourse() {
    setLoadingCourse(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur de ${subject}. Crée une fiche de cours complète pour le chapitre "${chapter}" au niveau ${level}.

Structure obligatoire:
- Définition principale
- Concepts clés (au moins 4 termes avec définitions)
- Exemples concrets (au moins 3)
- Applications pratiques
- Description d'un schéma scientifique (précise les éléments à dessiner et leurs positions)
- Formules importantes (si applicable)
- Tableau de données (si applicable — ex: tableau d'avancement, mesures comparatives)

Sois scientifiquement rigoureux. Adapte au niveau ${level}.
IMPORTANT: Utilise la notation LaTeX pour TOUTES les formules (ex: $U = R \\times I$, $\\frac{m}{V}$, $c = \\frac{n}{V}$). N'utilise JAMAIS ^ ou * en texte brut.

Réponds en JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            definition: { type: "string" },
            keyConcepts: { type: "array", items: { type: "object", properties: { term: { type: "string" }, definition: { type: "string" } } } },
            examples: { type: "array", items: { type: "string" } },
            applications: { type: "array", items: { type: "string" } },
            diagramDescription: { type: "string" },
            keyFormulas: { type: "array", items: { type: "object", properties: { formula: { type: "string" }, meaning: { type: "string" } } } },
            dataTable: { type: "object", properties: { title: { type: "string" }, headers: { type: "array", items: { type: "string" } }, rows: { type: "array", items: { type: "array", items: { type: "string" } } } } },
          },
        },
        add_context_from_internet: true,
      });
      setCourse(result);
      awardCoins(10, "Fiche de cours");
    } catch {
      setCourse(null);
    }
    setLoadingCourse(false);
  }

  const DIFFICULTY_BRIEF = {
    facile: "Niveau FACILE : application directe de la fiche de cours, données simples, calculs guidés.",
    moyen: "Niveau MOYEN : exercices proches de ceux faits en classe, une étape de raisonnement à trouver.",
    difficile: "Niveau DIFFICILE : exercices de type épreuve (Bac/Brevet), plusieurs étapes, justification scientifique attendue.",
  };

  async function generateExercises({ more = false } = {}) {
    if (more) setLoadingMore(true); else setLoadingEx(true);
    const previous = more && Array.isArray(exercises) ? exercises : [];
    if (!more) {
      setValidatedQuestions({});
      setAnswers({});
      setReasoning({});
      setSubAnswers({});
    }
    try {
      const isCollege = ["6ème", "5ème", "4ème", "3ème"].includes(level);
      const prompt = `Crée ${more ? "3" : "5"} exercices pour le chapitre "${chapter}" en ${subject} au niveau ${level}.

${DIFFICULTY_BRIEF[difficulty] || DIFFICULTY_BRIEF.moyen}
${more ? `Ils complètent une série déjà faite : propose des exercices DIFFÉRENTS de ceux-ci (${previous.map((e) => e.question).join(" | ")}).` : ""}

Types d'exercices (VARIE LES TYPES):
- "qcm": question à choix multiples (4 options) — inclus solutionSteps (étapes de résolution détaillées)
- "problem_set": problème multi-étapes type ${isCollege ? "Brevet" : "Bac"} avec sous-questions structurées (Q1a, Q1b, Q2...) — chaque sous-question a ses propres solutionSteps
- "demonstration": démonstration ou raisonnement scientifique guidé — inclus solutionSteps

Règles:
- Au moins 2 exercices doivent être de type "problem_set" ou "demonstration"
- TOUS les exercices doivent avoir solutionSteps (étapes de résolution détaillées pour la correction animée)
- Pour "problem_set": inclure subQuestions (array de {id, question, answer, solutionSteps})
- Adapte le contenu au niveau ${level}
- Difficulté progressive à l'intérieur de la série
IMPORTANT: Utilise EXCLUSIVEMENT la notation LaTeX pour TOUTES les formules:
- Multiplication: $\\times$ (JAMAIS * pour multiplier)
- Exposants: $x^{2}$ (JAMAIS x^2 en texte brut)
- Fractions: $\\frac{a}{b}$ (JAMAIS a/b)
- N'utilise JAMAIS de markdown (** ou *) dans les formules.

Réponds en JSON:`;

      const schema = {
        type: "object",
        properties: {
          exercises: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string" },
                question: { type: "string" },
                options: { type: "array", items: { type: "string" } },
                correct_index: { type: "number" },
                explanation: { type: "string" },
                solutionSteps: { type: "array", items: { type: "string" } },
                subQuestions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      question: { type: "string" },
                      answer: { type: "string" },
                      solutionSteps: { type: "array", items: { type: "string" } },
                    },
                  },
                },
              },
            },
          },
        },
      };

      const result = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: schema });
      const fresh = result?.exercises || [];
      setExercises(more ? [...previous, ...fresh] : fresh);
    } catch {
      if (!more) setExercises([]);
    }
    if (more) setLoadingMore(false); else setLoadingEx(false);
  }

  async function handleExportRecap() {
    if (!recapRef.current) return;
    setExportingRecap(true);
    try {
      await exportElementToPdf(
        recapRef.current,
        `Recapitulatif_${(chapter || "exercices").replace(/\s/g, "_")}.pdf`
      );
      awardCoins(5, "Récapitulatif d'exercices");
    } catch (e) { console.error("Export du récapitulatif impossible", e); }
    setExportingRecap(false);
  }

  function selectAnswer(qIdx, optIdx) {
    if (validatedQuestions[qIdx]) return;
    setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  }

  const score = exercises ? exercises.filter((ex, i) => (ex.type || "qcm") === "qcm" && validatedQuestions[i] && answers[i] === ex.correct_index).length : 0;

  // Per-question validation is handled inline in the QCM block

  async function handleExportPdf() {
    if (!courseRef.current) return;
    setExportingPdf(true);
    try {
      await exportElementToPdf(courseRef.current, `Fiche_${subject}_${chapter.replace(/\s/g, "_")}.pdf`);
      awardCoins(5, "Export PDF");
    } catch { /* let it bubble */ }
    setExportingPdf(false);
  }

  async function handleUploadPhoto(qIdx, file) {
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setPhotoUrls(prev => ({ ...prev, [qIdx]: file_url }));
    } catch { /* let it bubble */ }
  }

  if (!chapter) {
    return (
      <div className="p-10 text-center">
        <p className="text-slate-400">Aucun chapitre sélectionné.</p>
        <Link to="/matieres" className="text-blue-500 font-bold mt-4 inline-block">← Retour aux matières</Link>
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-8 min-h-full bg-background">
      <Link to="/matieres" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: `${subjectColor}15`, color: subjectColor }}>
        <ArrowLeft className="w-4 h-4" /> Matières
      </Link>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{subjectEmoji}</span>
          <div>
            <h1 className="font-heading text-2xl lg:text-3xl font-bold text-slate-800">{chapter}</h1>
            <p className="text-slate-500 font-body text-sm">{subject} · {level}{isAdvanced ? " (Spécialité)" : ""}</p>
          </div>
        </div>
      </motion.div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab("course")} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${tab === "course" ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200"}`} style={tab === "course" ? { background: subjectColor } : {}}>
          <BookOpen className="w-4 h-4" /> Fiche de cours
        </button>
        <button onClick={() => { setTab("exercises"); if (!exercises) generateExercises(); }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${tab === "exercises" ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200"}`} style={tab === "exercises" ? { background: subjectColor } : {}}>
          <FlaskConical className="w-4 h-4" /> Exercices
        </button>
      </div>

      {tab === "course" && (
        loadingCourse ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin mb-4" style={{ color: subjectColor }} />
            <p className="text-slate-500 font-body text-sm">Génération de la fiche de cours…</p>
          </div>
        ) : !course ? (
          <div className="text-center py-20">
            <p className="text-slate-400 mb-4">Impossible de générer la fiche. Réessaie !</p>
            <button onClick={generateCourse} className="px-5 py-2.5 rounded-xl text-white font-bold text-sm transition" style={{ background: subjectColor }}>Réessayer</button>
          </div>
        ) : (
          <motion.div ref={courseRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-4">
            <div className="flex justify-end mb-2">
              <button onClick={handleExportPdf} disabled={exportingPdf} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 text-xs font-bold transition disabled:opacity-50" style={{ borderColor: `${subjectColor}33`, color: subjectColor }}>
                {exportingPdf ? <Spinner className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Télécharger en PDF
              </button>
            </div>
            <div className="rounded-2xl p-5 border-2" style={{ background: `${subjectColor}08`, borderColor: `${subjectColor}33` }}>
              <h3 className="font-heading font-bold text-sm mb-2 flex items-center gap-2" style={{ color: subjectColor }}>📖 Définition</h3>
              <p className="text-sm text-slate-700 font-body leading-relaxed"><MathText>{course.definition}</MathText></p>
            </div>

            {/* Real SVG scientific schema */}
            <ScienceSchemas chapter={chapter} subject={subject} color={subjectColor} description={course.diagramDescription} />

            {course.keyConcepts?.length > 0 && (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200">
                <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700">🔑 Concepts clés</h3>
                <div className="space-y-3">
                  {course.keyConcepts.map((c, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5" style={{ background: subjectColor }}>{i + 1}</span>
                      <div><span className="font-bold text-sm text-slate-800"><MathText>{c.term}</MathText> :</span> <span className="text-sm text-slate-600 font-body"><MathText>{c.definition}</MathText></span></div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {course.keyFormulas?.length > 0 && (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200">
                <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700">🧮 Formules importantes</h3>
                <div className="space-y-2">
                  {course.keyFormulas.map((f, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-base font-bold text-slate-800"><MathText>{f.formula}</MathText></p>
                      <p className="text-xs text-slate-500 font-body mt-1"><MathText>{f.meaning}</MathText></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Data table */}
            {course.dataTable?.headers?.length > 0 && (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200">
                <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700"><Table2 className="w-4 h-4" /> {course.dataTable.title || "Tableau de données"}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-body border-collapse">
                    <thead>
                      <tr style={{ background: `${subjectColor}15` }}>
                        {course.dataTable.headers.map((h, i) => (
                          <th key={i} className="px-3 py-2 text-left font-bold border border-slate-200" style={{ color: subjectColor }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {course.dataTable.rows.map((row, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          {row.map((cell, j) => (
                            <td key={j} className="px-3 py-2 border border-slate-200 text-slate-600"><MathText>{cell}</MathText></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {course.examples?.length > 0 && (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200">
                <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700">💡 Exemples concrets</h3>
                <div className="space-y-2">
                  {course.examples.map((ex, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 mt-0.5 shrink-0" style={{ color: subjectColor }} />
                      <p className="text-sm text-slate-600 font-body"><MathText>{ex}</MathText></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {course.applications?.length > 0 && (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200">
                <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2 text-slate-700">⚡ Applications pratiques</h3>
                <div className="space-y-2">
                  {course.applications.map((app, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5" style={{ background: subjectColor }}>→</span>
                      <p className="text-sm text-slate-600 font-body"><MathText>{app}</MathText></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => { setTab("exercises"); if (!exercises) generateExercises(); }} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-bold transition hover:scale-[1.01]" style={{ background: subjectColor }}>
              <FlaskConical className="w-4 h-4" /> Passer aux exercices
            </button>
          </motion.div>
        )
      )}

      {tab === "exercises" && (
        loadingEx ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin mb-4" style={{ color: subjectColor }} />
            <p className="text-slate-500 font-body text-sm">Génération d'exercices {isAdvanced ? "avancés" : ""}…</p>
          </div>
        ) : !exercises || exercises.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 mb-4">Impossible de générer les exercices.</p>
            <button onClick={generateExercises} className="px-5 py-2.5 rounded-xl text-white font-bold text-sm" style={{ background: subjectColor }}>Réessayer</button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            <ExerciseControls
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              onLoadMore={() => generateExercises({ more: true })}
              loadingMore={loadingMore}
              onExportRecap={handleExportRecap}
              exportingRecap={exportingRecap}
              canExport={exercises.length > 0}
              accentColor={subjectColor}
            />
            {exercises.map((ex, qIdx) => {
              const exType = ex.type || "qcm";
              const isQcm = exType === "qcm";
              return (
                <motion.div key={qIdx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: qIdx * 0.1 }} className="rounded-2xl bg-white border-2 border-slate-200 p-5 shadow-sm">
                  <div className="flex items-start gap-3 mb-4">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: COLORS[qIdx % COLORS.length] }}>{qIdx + 1}</span>
                    <div className="flex-1">
                      <p className="text-sm font-body text-slate-800 font-medium pt-0.5"><MathText>{ex.question}</MathText></p>
                      {!isQcm && <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">{exType === "demonstration" ? "Démonstration" : exType === "analysis" ? "Analyse" : exType === "problem_set" ? "Problème structuré" : "Problème"}</span>}
                    </div>
                  </div>
                  {isQcm ? (
                    <>
                      <div className="grid grid-cols-1 gap-2 ml-10">
                        {ex.options?.map((opt, optIdx) => {
                          const selected = answers[qIdx] === optIdx;
                          const isCorrect = validatedQuestions[qIdx] && optIdx === ex.correct_index;
                          const isWrong = validatedQuestions[qIdx] && selected && optIdx !== ex.correct_index;
                          return (
                            <button key={optIdx} onClick={() => selectAnswer(qIdx, optIdx)} disabled={validatedQuestions[qIdx]}
                              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left text-sm font-body transition border-2 ${isCorrect ? "bg-emerald-50 border-emerald-300 text-emerald-700" : isWrong ? "bg-red-50 border-red-300 text-red-700" : selected ? "bg-blue-50 border-blue-300 text-blue-700" : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"}`}>
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isCorrect ? "bg-emerald-500 text-white" : isWrong ? "bg-red-500 text-white" : selected ? "bg-blue-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                                {isCorrect ? <Check className="w-3 h-3" /> : isWrong ? <X className="w-3 h-3" /> : String.fromCharCode(65 + optIdx)}
                              </span>
                              <MathText>{opt}</MathText>
                            </button>
                          );
                        })}
                      </div>
                      {!validatedQuestions[qIdx] && answers[qIdx] !== undefined && (
                        <button onClick={() => setValidatedQuestions(prev => ({ ...prev, [qIdx]: true }))} className="mt-3 ml-10 flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold transition hover:scale-[1.02]" style={{ background: subjectColor }}>
                          <Bot className="w-4 h-4" /> Valider cette question
                        </button>
                      )}
                      <AnimatePresence>
                        {validatedQuestions[qIdx] && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden mt-3 ml-10">
                            <div className={`p-3 rounded-xl flex items-center gap-2 ${answers[qIdx] === ex.correct_index ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
                              {answers[qIdx] === ex.correct_index ? (
                                <><Check className="w-4 h-4 text-emerald-500" /><span className="text-sm font-bold text-emerald-700">Correct ! Bonne réponse 👏</span></>
                              ) : (
                                <><X className="w-4 h-4 text-red-500" /><span className="text-sm font-bold text-red-700">Pas tout à fait… Voici la correction :</span></>
                              )}
                            </div>
                            <div className="mt-2">
                              <AnimatedCorrectionViewer
                                steps={ex.solutionSteps || [ex.explanation]}
                                subject={subject}
                                level={level}
                                chapter={chapter}
                                explanation={ex.explanation}
                                accentColor={subjectColor}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : exType === "problem_set" ? (
                    <div className="ml-10 space-y-4">
                      {ex.subQuestions?.map((sub, sIdx) => (
                        <SubQuestionInput
                          key={sIdx}
                          sub={sub}
                          subject={subject}
                          level={level}
                          chapter={chapter}
                          accentColor={subjectColor}
                          onAnswer={(text) => setSubAnswers((prev) => ({ ...prev, [`${qIdx}:${sub.id}`]: text }))}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="ml-10 space-y-3">
                      <div className="rounded-xl border-2 border-violet-100 p-3 bg-violet-50/30">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-violet-700 mb-2"><PenLine className="w-3.5 h-3.5" /> Ta zone de rédaction — raisonne ici</label>
                        <textarea
                          value={reasoning[qIdx] || ""}
                          onChange={(e) => setReasoning(prev => ({ ...prev, [qIdx]: e.target.value }))}
                          placeholder="Écris ton raisonnement structuré, tes étapes de démonstration, tes calculs…"
                          className="w-full min-h-[100px] p-3 rounded-lg border border-violet-200 bg-white text-sm font-body text-slate-700 resize-y focus:outline-none focus:border-violet-400"
                        />
                        <div className="flex items-center gap-2 mt-2">
                          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-violet-200 text-xs font-bold text-violet-600 cursor-pointer hover:bg-violet-50 transition">
                            <Upload className="w-3.5 h-3.5" /> Photo de ma copie
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadPhoto(qIdx, f); }} />
                          </label>
                          {photoUrls[qIdx] && <span className="text-xs text-emerald-600 font-bold">✓ Photo téléversée</span>}
                        </div>
                        {photoUrls[qIdx] && <img src={photoUrls[qIdx]} alt="Ma copie" className="mt-2 max-h-40 rounded-lg border border-slate-200" />}
                      </div>
                      <AnimatedCorrectionViewer
                        steps={ex.solutionSteps || []}
                        subject={subject}
                        level={level}
                        chapter={chapter}
                        explanation={ex.explanation}
                        accentColor={subjectColor}
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
            <div className="flex items-center gap-3 pt-2">
              {Object.keys(validatedQuestions).length > 0 && (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex-1 flex items-center justify-center gap-3 py-3 rounded-xl bg-emerald-50 border-2 border-emerald-200">
                  <Trophy className="w-5 h-5 text-emerald-500" />
                  <span className="font-bold text-emerald-700 text-sm">Score QCM : {score}/{Object.keys(validatedQuestions).filter(i => (exercises[i]?.type || "qcm") === "qcm").length} validée(s)</span>
                </motion.div>
              )}
              <button onClick={generateExercises} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-200 transition">
                <RefreshCw className="w-4 h-4" /> Régénérer
              </button>
            </div>
          </div>
        )
      )}

      {/* Récapitulatif de séance — rendu hors écran, exporté en PDF à la demande */}
      {exercises?.length > 0 && (
        <div style={{ position: "fixed", left: -10000, top: 0 }} aria-hidden="true">
          <ExerciseRecapSheet
            ref={recapRef}
            subject={subject}
            chapter={chapter}
            level={level}
            exercises={exercises}
            answers={answers}
            validated={validatedQuestions}
            reasoning={reasoning}
            subAnswers={subAnswers}
          />
        </div>
      )}
    </div>
  );
}