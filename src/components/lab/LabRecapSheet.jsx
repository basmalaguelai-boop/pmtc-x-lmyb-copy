// LabRecapSheet — comprehensive structured study sheet for lab recaps.
// Contains 4 sections: Objectif, Protocole, Formules, Takeaways for exams.
// Used both in the in-app modal and the downloadable PDF.

import MathText from "@/components/matieres/MathText";

export default function LabRecapSheet({ title, accentColor = "#8b5cf6", objectif, protocole = [], formules = [], takeaways = [] }) {
  return (
    <div className="p-8 bg-white space-y-5">
      <h1 className="text-2xl font-bold mb-2" style={{ color: accentColor }}>{title}</h1>

      {/* 🎯 Objectif */}
      <div className="p-4 rounded-xl" style={{ background: `${accentColor}08`, border: `1px solid ${accentColor}20` }}>
        <h2 className="font-bold text-sm mb-1.5 flex items-center gap-1.5" style={{ color: accentColor }}>
          🎯 Objectif du Labo
        </h2>
        <p className="text-sm text-slate-700 font-body leading-relaxed">{objectif}</p>
      </div>

      {/* 🧪 Protocole */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <h2 className="font-bold text-sm mb-2.5 text-slate-800 flex items-center gap-1.5">
          🧪 Protocole & Expérience
        </h2>
        <ul className="space-y-2">
          {protocole.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 font-body">
              <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 shrink-0 mt-0.5">{i + 1}</span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 📐 Formules */}
      {formules.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
          <h2 className="font-bold text-sm mb-2.5 text-amber-800 flex items-center gap-1.5">
            📐 Formules & Données Clés
          </h2>
          <div className="space-y-2">
            {formules.map((f, i) => (
              <div key={i} className="flex items-center gap-3 pb-2 border-b border-amber-100 last:border-0">
                <span className="font-code text-base font-bold text-slate-800"><MathText>{f.formula}</MathText></span>
                <span className="text-xs text-slate-500 font-body">— <MathText>{f.meaning}</MathText></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 💡 Takeaways */}
      <div className="p-4 rounded-xl bg-pink-50 border border-pink-200">
        <h2 className="font-bold text-sm mb-2.5 text-pink-800 flex items-center gap-1.5">
          💡 Ce qu'il faut retenir pour le Devoir / Bac / Brevet
        </h2>
        <ul className="space-y-2">
          {takeaways.map((t, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700 font-body">
              <span className="text-pink-500 shrink-0 mt-0.5">▸</span>
              <span className="leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}