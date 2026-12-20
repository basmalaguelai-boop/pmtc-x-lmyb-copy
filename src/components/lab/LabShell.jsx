// LabShell — beautiful wrapper for interactive lab simulators with Light/Dark toggle.
// Now includes LabFramework: guided steps, SOS hints, dual recap buttons.
// All labs automatically get the framework — custom steps/recap can be passed as props.

import { useState } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import LabFramework from "./LabFramework";
import LabRecapSheet from "./LabRecapSheet";

export default function LabShell({ title, description, legend, onBack, children, defaultDark = true, subject, steps, recapContent, recapData, recapTitle }) {
  const [dark, setDark] = useState(defaultDark);
  const bg = dark ? "bg-slate-900" : "bg-slate-50";
  const cardBg = dark ? "bg-slate-800/60" : "bg-white";
  const border = dark ? "border-slate-700" : "border-slate-200";
  const text = dark ? "text-white" : "text-slate-900";
  const subtext = dark ? "text-slate-400" : "text-slate-500";
  const accentColor = subject === "svt" ? "#10b981" : subject === "physique" ? "#8b5cf6" : "#f59e0b";

  const effectiveRecapTitle = recapTitle || title;
  const defaultRecapData = {
    objectif: description || `Comprendre et appliquer les concepts du labo « ${title} ».`,
    protocole: [
      "Observe le schéma et identifie les composants du montage.",
      "Manipule les curseurs pour modifier les paramètres.",
      "Analyse les résultats et la courbe obtenue.",
      "Réponds au quiz de validation.",
    ],
    formules: [],
    takeaways: [
      "Comprends la relation entre les grandeurs physiques du labo.",
      "Sache lire et interpréter la courbe ou les mesures.",
      "Mémorise les unités de chaque grandeur.",
    ],
  };

  const effectiveRecapContent = recapContent || (
    <LabRecapSheet
      title={recapTitle || title}
      accentColor={accentColor}
      {...(recapData || defaultRecapData)}
    />
  );

  return (
    <div className={`h-full flex flex-col ${bg} transition-colors duration-300`}>
      {/* Header — glassmorphism */}
      <div className={`flex items-center justify-between px-4 py-3 ${cardBg} border-b ${border} flex-shrink-0 backdrop-blur-md`}>
        <button onClick={onBack} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition ${dark ? "text-slate-200 hover:bg-slate-700" : "text-slate-700 hover:bg-slate-100"}`}>
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
        <div className="flex-1 text-center px-2">
          <h1 className={`font-heading font-bold text-sm sm:text-base ${text} truncate`}>{title}</h1>
          {description && <p className={`text-[10px] ${subtext} truncate hidden sm:block`}>{description}</p>}
        </div>
        <button onClick={() => setDark(!dark)} className={`w-9 h-9 rounded-xl flex items-center justify-center transition flex-shrink-0 ${dark ? "bg-slate-700 text-amber-400 hover:bg-slate-600" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Legend */}
      {legend && legend.length > 0 && (
        <div className={`flex flex-wrap gap-3 px-4 py-2 justify-center flex-shrink-0 ${dark ? "bg-slate-800/30" : "bg-slate-100/50"}`}>
          {legend.map((l, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: l.color }} />
              <span className={`text-[10px] font-body ${dark ? "text-slate-300" : "text-slate-600"}`}>{l.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Content — LabFramework wraps children with guidance + recap */}
      <div className="flex-1 overflow-hidden min-h-0">
        <LabFramework
          steps={steps}
          recapContent={effectiveRecapContent}
          recapTitle={effectiveRecapTitle}
          chapter={description}
          concept={title}
          subject={subject}
        >
          {typeof children === "function" ? children({ dark }) : children}
        </LabFramework>
      </div>
    </div>
  );
}