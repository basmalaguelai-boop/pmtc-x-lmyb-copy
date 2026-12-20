import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Dumbbell, Loader2, Sparkles, RotateCcw } from "lucide-react";
import ExerciseCard from "@/components/tutor/ExerciseCard";

const LEVELS = [
  { id: "facile", label: "Facile" },
  { id: "moyen", label: "Moyen" },
  { id: "difficile", label: "Difficile" },
];

// Exercices générés à la demande : questions adaptées au chapitre et au niveau,
// difficulté réglable, correction et explication après chaque réponse.
export default function ExerciseTrainer({ open, onClose, sessionKey, subject, level, chapter }) {
  const [difficulty, setDifficulty] = useState("moyen");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);

  async function generate() {
    setLoading(true);
    setError(null);
    setExercises([]);
    setIndex(0);
    setScore(0);
    try {
      const res = await base44.functions.invoke("tutorGenerateExercises", {
        session_key: sessionKey || "",
        subject: subject || "",
        level: level || "",
        chapter: chapter || "",
        difficulty,
        count: 5,
      });
      const list = res?.data?.exercises || [];
      if (!list.length) throw new Error(res?.data?.error || "Aucun exercice généré");
      setExercises(list);
    } catch (e) {
      setError(e?.response?.data?.error || "Je n'ai pas pu générer les exercices. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  const current = exercises[index];
  const finished = exercises.length > 0 && index >= exercises.length;
  const context = [subject, level, chapter].filter(Boolean).join(" · ");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto merci-scroll">
        <DialogHeader>
          <DialogTitle className="font-heading text-[#2A1F45] flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#7C3AED]" /> Exercices du chapitre
          </DialogTitle>
        </DialogHeader>

        {context && <p className="text-[11px] text-[#9575E8] font-body -mt-1">{context}</p>}

        <div className="flex gap-1.5">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => setDifficulty(l.id)}
              disabled={loading}
              className={`flex-1 px-2 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                difficulty === l.id
                  ? "bg-[#7C3AED] text-white border-[#7C3AED]"
                  : "bg-white text-[#2A1F45] border-[#DCD6F7] hover:bg-[#F5F0FF]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {!exercises.length && (
          <button
            onClick={generate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#2A1F45] text-white text-xs font-bold hover:bg-[#3B2C63] transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? "Je prépare tes exercices…" : "Générer 5 exercices"}
          </button>
        )}

        {error && <p className="text-[11px] text-rose-600 font-body">{error}</p>}

        {current && (
          <ExerciseCard
            key={current.id}
            exercise={current}
            index={index}
            total={exercises.length}
            onNext={(correct) => {
              if (correct) setScore((s) => s + 1);
              setIndex((i) => i + 1);
            }}
          />
        )}

        {finished && (
          <div className="space-y-2 text-center py-2">
            <p className="font-heading font-bold text-[#2A1F45]">
              {score} / {exercises.length} réponses justes
            </p>
            <p className="text-xs text-[#9575E8] font-body">
              {score === exercises.length
                ? "Sans faute : tu peux passer à une difficulté supérieure."
                : "Refais une série pour consolider, ou demande au tuteur de reprendre ce qui a bloqué."}
            </p>
            <button
              onClick={generate}
              disabled={loading}
              className="mx-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Nouvelle série
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}