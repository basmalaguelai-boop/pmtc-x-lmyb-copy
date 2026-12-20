// MascotPlayground — dev-only page to visually test all mascot expressions.
// Route: /mascot-playground
// Not linked in the sidebar — accessible by URL for design validation.

import { useState } from "react";
import BrainMascot from "@/components/brain/BrainMascot";
import { MASCOT_MOODS } from "@/lib/mascotPresets";

const MOOD_LABELS = {
  neutre: "Neutre",
  content: "Content",
  reflechit: "Réfléchit",
  inquiet: "Inquiet",
  endormi: "Endormi",
  surpris: "Surpris",
  victoire: "Victoire",
};

const MOOD_EMOJIS = {
  neutre: "😐",
  content: "😄",
  reflechit: "🤔",
  inquiet: "😰",
  endormi: "😴",
  surpris: "😮",
  victoire: "🎉",
};

const MOOD_COLORS = {
  neutre: "#94A3B8",
  content: "#10B981",
  reflechit: "#8B5CF6",
  inquiet: "#F59E0B",
  endormi: "#6366F1",
  surpris: "#EC4899",
  victoire: "#F43F5E",
};

export default function MascotPlayground() {
  const [mood, setMood] = useState("content");
  const [size, setSize] = useState(240);
  const [tempVictory, setTempVictory] = useState(false);

  const activeMood = tempVictory ? "victoire" : mood;

  function triggerVictory() {
    setTempVictory(true);
    setTimeout(() => setTempVictory(false), 2500);
  }

  return (
    <div className="min-h-screen p-6" style={{ background: "linear-gradient(135deg, #F5F3FF 0%, #FDF2F8 100%)" }}>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">🎭 Mascot Playground</h1>
          <p className="text-sm text-slate-500">
            Mode dev — validez visuellement toutes les expressions du cerveau companion.
          </p>
        </div>

        {/* Display area */}
        <div
          key={activeMood}
          className="rounded-3xl bg-white shadow-xl p-8 mb-5 flex items-center justify-center relative overflow-hidden"
          style={{ minHeight: 340 }}
        >
          {/* Soft background glow */}
          <div
            className="absolute inset-0 opacity-20"
            style={{ background: `radial-gradient(circle at center, ${MOOD_COLORS[activeMood]}, transparent 60%)` }}
          />
          <div className="relative z-10">
            <BrainMascot mood={activeMood} size={size} />
          </div>
          {/* Mood label */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: MOOD_COLORS[activeMood] + "20", color: MOOD_COLORS[activeMood] }}
            >
              {MOOD_EMOJIS[activeMood]} {MOOD_LABELS[activeMood]}
            </span>
          </div>
        </div>

        {/* Mood selector */}
        <div className="rounded-2xl bg-white shadow-lg p-4 mb-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Humeur (Mood)</p>
          <div className="flex flex-wrap gap-2">
            {MASCOT_MOODS.map((m) => (
              <button
                key={m}
                onClick={() => { setMood(m); setTempVictory(false); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105"
                style={{
                  background: mood === m && !tempVictory ? MOOD_COLORS[m] : MOOD_COLORS[m] + "20",
                  color: mood === m && !tempVictory ? "white" : MOOD_COLORS[m],
                }}
              >
                <span>{MOOD_EMOJIS[m]}</span>
                {MOOD_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="rounded-2xl bg-white shadow-lg p-4 mb-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Actions</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={triggerVictory}
              className="px-4 py-2 rounded-xl text-sm font-bold bg-rose-500 text-white transition hover:scale-105"
            >
              🎉 Déclencher Victoire
            </button>
          </div>
        </div>

        {/* Size slider */}
        <div className="rounded-2xl bg-white shadow-lg p-4 mt-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Taille</p>
            <span className="text-sm font-bold text-slate-600">{size}px</span>
          </div>
          <input
            type="range"
            min="48"
            max="300"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>48px (nav)</span>
            <span>120px (Home)</span>
            <span>300px (hero)</span>
          </div>
        </div>

        {/* Info note */}
        <div className="rounded-2xl bg-violet-50 border border-violet-100 p-4 mt-4">
          <p className="text-xs text-violet-700 font-body leading-relaxed">
            💡 Chaque humeur affiche un GIF officiel fixe (fond transparent, <code>object-contain</code>).
            Aucun flottement ni animation parasite — l'image reste statique dans son conteneur.
          </p>
        </div>
      </div>
    </div>
  );
}