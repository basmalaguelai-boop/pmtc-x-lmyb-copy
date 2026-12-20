import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Square, Camera, Loader2, Check, X, RefreshCw, Trophy, ChevronRight, Volume2, Mic } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { DICTEE_TEXTS } from "@/lib/dicteeData";

export default function DicteeIA() {
  const [phase, setPhase] = useState("select");
  const [selectedText, setSelectedText] = useState(null);
  const [speed, setSpeed] = useState(0.9);
  const [readingPhase, setReadingPhase] = useState(null);
  const [currentSegment, setCurrentSegment] = useState(-1);
  const [studentText, setStudentText] = useState("");
  const [photoUrl, setPhotoUrl] = useState(null);
  const [correction, setCorrection] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [remediation, setRemediation] = useState(null);
  const [remediationIdx, setRemediationIdx] = useState(0);
  const [remediationScore, setRemediationScore] = useState(0);
  const [remediationFinished, setRemediationFinished] = useState(false);
  const [remediationAnswers, setRemediationAnswers] = useState([]);
  const fileInputRef = useRef(null);
  const segmentedIdxRef = useRef(0);

  function speak(text, onEnd) {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "fr-FR";
    utt.rate = speed;
    const voices = window.speechSynthesis.getVoices();
    const fr = voices.find((v) => v.lang.startsWith("fr"));
    if (fr) utt.voice = fr;
    if (onEnd) utt.onend = onEnd;
    window.speechSynthesis.speak(utt);
  }

  function readGlobal() {
    setReadingPhase("global");
    setCurrentSegment(-1);
    speak(selectedText.fullText, () => setReadingPhase(null));
  }

  function readSegmented() {
    setReadingPhase("segmented");
    segmentedIdxRef.current = 0;
    const phrases = selectedText.phrases;
    function readNext() {
      const idx = segmentedIdxRef.current;
      if (idx >= phrases.length) {
        setReadingPhase(null);
        setCurrentSegment(-1);
        return;
      }
      setCurrentSegment(idx);
      speak(phrases[idx], () => {
        segmentedIdxRef.current = idx + 1;
        setTimeout(readNext, 1200);
      });
    }
    readNext();
  }

  function readFinal() {
    setReadingPhase("final");
    setCurrentSegment(-1);
    speak(selectedText.fullText, () => setReadingPhase(null));
  }

  function stopReading() {
    window.speechSynthesis.cancel();
    setReadingPhase(null);
    setCurrentSegment(-1);
    segmentedIdxRef.current = 999;
  }

  function togglePause() {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    } else {
      window.speechSynthesis.pause();
    }
  }

  function selectText(text) {
    setSelectedText(text);
    setPhase("dictation");
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhase("analyzing");
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setPhotoUrl(file_url);
      await analyzeDictation(file_url, null);
    } catch {
      setPhase("dictation");
    }
  }

  async function analyzeWithText() {
    if (!studentText.trim()) return;
    setPhase("analyzing");
    await analyzeDictation(null, studentText.trim());
  }

  async function analyzeDictation(photoFileUrl, typedText) {
    setAnalyzing(true);
    try {
      const prompt = photoFileUrl
        ? `Tu es un correcteur de dictée bienveillant. Voici le texte officiel de la dictée :\n\n"${selectedText.fullText}"\n\nVoici une photo de la copie de l'élève. Analyse soigneusement l'écriture, extrais le texte, puis compare-le avec l'officiel. Identifie TOUTES les erreurs : orthographe, accords (sujet-verbe, participes passés, adjectifs), ponctuation, mots oubliés/ajoutés. Pour chaque erreur donne : le mot erroné, la correction, une explication bienveillante de la règle, et la catégorie. Réponds en JSON.`
        : `Tu es un correcteur de dictée bienveillant. Voici le texte officiel :\n\n"${selectedText.fullText}"\n\nVoici le texte saisi par l'élève :\n"${typedText}"\n\nCompare et identifie TOUTES les erreurs. Pour chaque erreur donne : le mot erroné, la correction, une explication, et la catégorie. Réponds en JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        file_urls: photoFileUrl ? [photoFileUrl] : undefined,
        response_json_schema: {
          type: "object",
          properties: {
            extractedText: { type: "string" },
            errorCount: { type: "number" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  wrong: { type: "string" },
                  correct: { type: "string" },
                  explanation: { type: "string" },
                  ruleCategory: { type: "string" },
                },
              },
            },
            errorPatterns: { type: "array", items: { type: "string" } },
          },
        },
      });
      setCorrection(result);
      setPhase("correction");
    } catch {
      setPhase("dictation");
    }
    setAnalyzing(false);
  }

  async function generateRemediation() {
    setPhase("remediation-loading");
    try {
      const errorList = correction.errors.map((e) => `${e.wrong} → ${e.correct} (${e.ruleCategory}: ${e.explanation})`).join("\n");
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un tuteur d'orthographe. L'élève a fait ces erreurs lors d'une dictée :\n${errorList}\n\nGénère un quiz personnalisé de ${Math.min(Math.max(correction.errors.length, 5), 10)} questions qui ciblent EXACTEMENT les points faibles de l'élève. Chaque question a 4 options, une bonne réponse et une explication. Réponds en JSON.`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correct_index: { type: "number" },
                  explanation: { type: "string" },
                },
              },
            },
          },
        },
      });
      setRemediation(result.questions || []);
      setRemediationIdx(0);
      setRemediationScore(0);
      setRemediationFinished(false);
      setRemediationAnswers([]);
      setPhase("remediation");
    } catch {
      setPhase("correction");
    }
  }

  function handleRemediationAnswer(idx) {
    const q = remediation[remediationIdx];
    const isCorrect = idx === q.correct_index;
    if (isCorrect) setRemediationScore((s) => s + 1);
    setRemediationAnswers((prev) => [...prev, { question: q.question, selected: q.options[idx], correct: q.options[q.correct_index], isCorrect }]);

    if (remediationIdx + 1 >= remediation.length) {
      setRemediationFinished(true);
    } else {
      setRemediationIdx((i) => i + 1);
    }
  }

  function restart() {
    setPhase("select");
    setSelectedText(null);
    setStudentText("");
    setPhotoUrl(null);
    setCorrection(null);
    setRemediation(null);
    stopReading();
  }

  // ── PHASE: SELECT ──
  if (phase === "select") {
    return (
      <div>
        <div className="text-center mb-5">
          <motion.span animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-4xl block mb-2">🎤</motion.span>
          <h3 className="font-heading font-bold text-lg text-slate-800">Dictée IA de Type Brevet</h3>
          <p className="text-xs text-slate-500 font-body mt-1">Choisis un texte — l'IA te le dictera à voix haute 🎧</p>
        </div>
        <div className="space-y-2.5">
          {DICTEE_TEXTS.map((text, i) => (
            <motion.button
              key={text.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => selectText(text)}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl bg-white border-2 border-pink-100 hover:border-pink-300 shadow-sm transition text-left"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#EC489915" }}>
                <Mic className="w-5 h-5 text-pink-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-sm text-slate-800">{text.title}</p>
                <p className="text-[10px] text-slate-400 font-body">{text.difficulty} · {text.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-pink-300 flex-shrink-0" />
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  // ── PHASE: ANALYZING ──
  if (phase === "analyzing") {
    return (
      <div className="text-center py-12">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="text-5xl mb-4 inline-block">🔍</motion.div>
        <p className="font-heading font-bold text-sm text-slate-700 mb-1">Analyse en cours…</p>
        <p className="text-xs text-slate-400 font-body">{photoUrl ? "L'IA scanne ta photo et traque les fautes" : "L'IA compare ton texte avec l'original"}</p>
      </div>
    );
  }

  // ── PHASE: CORRECTION ──
  if (phase === "correction" && correction) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl p-4 bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-heading font-bold text-sm text-pink-700">📊 Correction</h3>
            <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ background: correction.errorCount === 0 ? "#22C55E15" : "#EF444415", color: correction.errorCount === 0 ? "#22C55E" : "#EF4444" }}>
              {correction.errorCount === 0 ? "Zéro faute ! 🏆" : `${correction.errorCount} erreur${correction.errorCount > 1 ? "s" : ""}`}
            </span>
          </div>
          {correction.extractedText && (
            <p className="text-xs text-slate-500 font-body italic mb-2">Texte extrait de ta copie : « {correction.extractedText.substring(0, 150)}… »</p>
          )}
        </div>

        {correction.errors.length === 0 ? (
          <div className="rounded-2xl p-6 bg-green-50 border-2 border-green-200 text-center">
            <span className="text-4xl block mb-2">🎉</span>
            <p className="font-heading font-bold text-sm text-green-700">Parfait ! Aucune erreur détectée.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {correction.errors.map((err, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-xl p-3 bg-white border-2 border-red-100">
                <div className="flex items-center gap-2 mb-1">
                  <X className="w-3.5 h-3.5 text-red-500" />
                  <span className="text-xs font-bold text-red-600 line-through">{err.wrong}</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                  <Check className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-xs font-bold text-green-600">{err.correct}</span>
                  <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-600">{err.ruleCategory}</span>
                </div>
                <p className="text-[11px] text-slate-500 font-body leading-relaxed">💡 {err.explanation}</p>
              </motion.div>
            ))}
          </div>
        )}

        {correction.errors.length > 0 && (
          <button onClick={generateRemediation} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg bg-gradient-to-r from-violet-500 to-indigo-500 text-white transition hover:scale-[1.01]">
            <Trophy className="w-4 h-4" /> Générer mon quiz de remédiation
          </button>
        )}
        <button onClick={restart} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 text-slate-600 transition hover:bg-slate-200">
          <RefreshCw className="w-3.5 h-3.5" /> Nouvelle dictée
        </button>
      </div>
    );
  }

  // ── PHASE: REMEDIATION LOADING ──
  if (phase === "remediation-loading") {
    return (
      <div className="text-center py-12">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="text-5xl mb-4 inline-block">🎯</motion.div>
        <p className="font-heading font-bold text-sm text-slate-700 mb-1">Création de ton quiz…</p>
        <p className="text-xs text-slate-400 font-body">L'IA génère des questions sur tes points faibles</p>
      </div>
    );
  }

  // ── PHASE: REMEDIATION ──
  if (phase === "remediation" && remediation.length > 0) {
    if (remediationFinished) {
      const pct = Math.round((remediationScore / remediation.length) * 100);
      return (
        <div className="space-y-4">
          <div className="text-center py-4">
            <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-5xl mb-2">
              {pct >= 70 ? "🏆" : "💪"}
            </motion.div>
            <h3 className="font-heading font-bold text-xl text-slate-800">{remediationScore} / {remediation.length}</h3>
            <p className="text-xs text-slate-500 font-body mt-1">{pct >= 70 ? "Tu as progressé sur tes points faibles !" : "Continue de t'entraîner !"}</p>
          </div>
          <button onClick={restart} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg bg-pink-500 hover:bg-pink-600 text-white transition">
            <RefreshCw className="w-4 h-4" /> Recommencer
          </button>
        </div>
      );
    }

    const q = remediation[remediationIdx];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-violet-600">Quiz de remédiation</span>
          <span className="text-xs font-bold text-slate-400">{remediationIdx + 1} / {remediation.length}</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div className="h-full bg-violet-400 rounded-full" animate={{ width: `${((remediationIdx) / remediation.length) * 100}%` }} />
        </div>
        <div className="rounded-2xl p-4 bg-white border-2 border-violet-100">
          <p className="text-sm font-heading font-bold text-slate-800 mb-3">{q.question}</p>
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handleRemediationAnswer(i)} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-body bg-white border-2 border-slate-200 text-slate-700 hover:border-violet-300 transition text-left">
                <span className="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0" />
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── PHASE: DICTATION (default) ──
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-2xl p-4 bg-gradient-to-br from-pink-400 to-rose-500 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <Mic className="w-4 h-4" />
          <h3 className="font-heading font-bold text-sm">{selectedText.title}</h3>
        </div>
        <p className="text-[10px] opacity-80">{selectedText.difficulty} · {selectedText.phrases.length} phrases</p>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase">Vitesse :</span>
        <button onClick={() => setSpeed(0.7)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${speed === 0.7 ? "bg-pink-500 text-white shadow-md" : "bg-white border-2 border-slate-200 text-slate-500"}`}>🐌 Ralenti</button>
        <button onClick={() => setSpeed(1.0)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${speed === 1.0 ? "bg-pink-500 text-white shadow-md" : "bg-white border-2 border-slate-200 text-slate-500"}`}> normal</button>
        <span className="ml-auto text-[10px] text-slate-400">🔊 Clarté: {speed === 0.7 ? "Maximale" : "Standard"}</span>
      </div>

      {/* Reading controls */}
      <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-3">📋 Séquence de dictée officielle</p>
        <div className="grid grid-cols-1 gap-2">
          <button onClick={readGlobal} disabled={!!readingPhase} className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition disabled:opacity-40" style={{ background: readingPhase === "global" ? "#EC4899" : "#EC489915", color: readingPhase === "global" ? "#fff" : "#EC4899" }}>
            <Play className="w-3.5 h-3.5" /> 1. Lecture globale {readingPhase === "global" && "▶️"}
          </button>
          <button onClick={readSegmented} disabled={!!readingPhase} className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition disabled:opacity-40" style={{ background: readingPhase === "segmented" ? "#8B5CF6" : "#8B5CF615", color: readingPhase === "segmented" ? "#fff" : "#8B5CF6" }}>
            <Play className="w-3.5 h-3.5" /> 2. Lecture phrase par phrase {readingPhase === "segmented" && `▶️ Phrase ${currentSegment + 1}`}
          </button>
          <button onClick={readFinal} disabled={!!readingPhase} className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition disabled:opacity-40" style={{ background: readingPhase === "final" ? "#14B8A6" : "#14B8A615", color: readingPhase === "final" ? "#fff" : "#14B8A6" }}>
            <Play className="w-3.5 h-3.5" /> 3. Relecture finale {readingPhase === "final" && "▶️"}
          </button>
        </div>

        {/* Current phrase indicator */}
        {readingPhase === "segmented" && currentSegment >= 0 && (
          <motion.div key={currentSegment} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 p-3 rounded-xl bg-violet-50 border border-violet-100">
            <p className="text-xs font-body text-slate-600 italic">« {selectedText.phrases[currentSegment]} »</p>
          </motion.div>
        )}

        {/* Playback controls */}
        {readingPhase && (
          <div className="flex gap-2 mt-3">
            <button onClick={togglePause} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-100 text-amber-700 transition hover:bg-amber-200">
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
            <button onClick={stopReading} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-100 text-red-600 transition hover:bg-red-200">
              <Square className="w-3.5 h-3.5" /> Stop
            </button>
          </div>
        )}
      </div>

      {/* Text input (optional) */}
      <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-2">📝 Saisie clavier (optionnel — sinon écris sur papier)</p>
        <textarea
          value={studentText}
          onChange={(e) => setStudentText(e.target.value)}
          placeholder="Écris ton texte ici pendant la dictée…"
          className="w-full min-h-[100px] px-3 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm outline-none focus:border-pink-300 transition resize-none font-body"
        />
      </div>

      {/* Submit */}
      <div className="space-y-2">
        <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg bg-gradient-to-r from-pink-500 to-rose-500 text-white transition hover:scale-[1.01]">
          <Camera className="w-4 h-4" /> 📷 Soumettre ma dictée (photo)
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
        {studentText.trim() && (
          <button onClick={analyzeWithText} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-bold bg-violet-100 text-violet-600 transition hover:bg-violet-200">
            <Check className="w-3.5 h-3.5" /> Corriger mon texte saisi
          </button>
        )}
        <button onClick={restart} className="w-full flex items-center justify-center gap-2 py-2 rounded-2xl text-xs font-bold bg-slate-100 text-slate-500 transition hover:bg-slate-200">
          <RefreshCw className="w-3 h-3" /> Changer de texte
        </button>
      </div>
    </div>
  );
}