import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, Edit3, Eye, Save } from "lucide-react";
import { getTemplate } from "@/lib/sheetTemplate";
import { getFicheLayout, getBlankTemplate } from "@/lib/ficheWidgets";
import { DoodleUnderline } from "./FicheDecor";
import { toast } from "sonner";
import {
  DefinitionsWidget, ErreursWidget, CompetencesWidget, SchemaWidget, ArgumentsWidget,
} from "./CommonWidgets";
import {
  ProblematiqueWidget, EtymologieWidget, SynAntWidget, AuteursWidget,
  ArgumentsMatrixWidget, ConceptsExemplesWidget, ExemplesOeuvresWidget, MethodeRedactionWidget,
} from "./LitWidgets";
import { TheoremesWidget, FormulesWidget, QuestionsTypesWidget, ProprietesWidget } from "./SciWidgets";
import { TimelineWidget, ActeursWidget, ReperesWidget, LexiqueWidget } from "./HgWidgets";
import IntertwineWidget from "./IntertwineWidget";

// ── Registre des widgets par type ──
const WIDGETS = {
  problematique: ProblematiqueWidget,
  definitions: DefinitionsWidget,
  etymologie: EtymologieWidget,
  synant: SynAntWidget,
  auteurs: AuteursWidget,
  arguments_matrix: ArgumentsMatrixWidget,
  concepts_exemples: ConceptsExemplesWidget,
  exemples_oeuvres: ExemplesOeuvresWidget,
  methode: MethodeRedactionWidget,
  arguments: ArgumentsWidget,
  competences: CompetencesWidget,
  erreurs: ErreursWidget,
  schema: SchemaWidget,
  theoremes: TheoremesWidget,
  formules: FormulesWidget,
  questions_types: QuestionsTypesWidget,
  proprietes: ProprietesWidget,
  timeline: TimelineWidget,
  acteurs: ActeursWidget,
  reperes: ReperesWidget,
  lexique: LexiqueWidget,
  intertwine: IntertwineWidget,
};

export default function FicheDynamique({ card, data: initialData, onSave, saveLabel = "Sauvegarder" }) {
  const tpl = getTemplate(card.subject);
  const layout = getFicheLayout(tpl);
  const accent = layout.accent;

  // mode: "view" = fiche complétée par l'IA ; "edit" = gabarit vierge à remplir
  const [mode, setMode] = useState("view");
  const [data, setData] = useState(initialData || {});
  const [blankData, setBlankData] = useState(() => getBlankTemplate(tpl));

  const activeData = mode === "view" ? data : blankData;
  const setActiveData = mode === "view" ? setData : setBlankData;

  function updateField(field, value) {
    setActiveData((prev) => ({ ...prev, [field]: value }));
  }

  function handleSave() {
    onSave?.(mode === "view" ? data : blankData);
    toast.success(mode === "view" ? "Fiche sauvegardée ! ✅" : "Gabarit sauvegardé ! ✅");
  }

  function switchMode(newMode) {
    setMode(newMode);
  }

  const widgets = layout.widgets;

  return (
    <div className="min-h-full" style={{ 
      background: layout.bg,
      backgroundImage: `repeating-linear-gradient(transparent, transparent 27px, ${accent}08 28px)`,
    }}>
      {/* En-tête de la fiche — titre manuscrit + soulignement doodle */}
      <div className="text-center pt-6 pb-3 px-4">
        <div className="inline-flex items-center gap-2">
          <Sparkles className="w-5 h-5" style={{ color: accent }} />
          <h2 className="font-patrick text-3xl font-bold" style={{ color: accent }}>{card.chapter}</h2>
        </div>
        <DoodleUnderline color={`${accent}60`} className="mx-auto mt-1" width="220px" />
        <p className="text-xs text-slate-400 font-body mt-2">{card.subject} · {card.level}</p>
      </div>

      {/* Barre de mode — Fiche complétée / Gabarit vierge + Sauvegarder */}
      <div className="sticky top-0 z-10 flex items-center justify-center gap-2 py-2 px-4 mb-2" style={{ background: `${layout.bg}ee`, backdropFilter: "blur(6px)" }}>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border-2" style={{ borderColor: `${accent}22` }}>
          <button
            onClick={() => switchMode("view")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === "view" ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            style={mode === "view" ? { background: accent } : {}}
          >
            <Eye className="w-3.5 h-3.5" /> Fiche complétée
          </button>
          <button
            onClick={() => switchMode("edit")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === "edit" ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            style={mode === "edit" ? { background: accent } : {}}
          >
            <Edit3 className="w-3.5 h-3.5" /> Gabarit vierge
          </button>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm transition hover:scale-105"
          style={{ background: accent }}
        >
          <Save className="w-3.5 h-3.5" /> {saveLabel}
        </button>
      </div>

      {/* Grille modulaire des widgets */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-3 px-4 pb-8 max-w-5xl mx-auto">
        {mode === "edit" && (
          <div className="col-span-1 md:col-span-6 rounded-2xl p-3 text-center text-xs text-slate-500 mb-1" style={{ background: `${accent}10`, border: `1px dashed ${accent}40` }}>
            ✏️ Mode gabarit — remplis chaque champ avec tes propres mots, puis sauvegarde.
          </div>
        )}
        {widgets.map((w, i) => {
          const Widget = WIDGETS[w.type];
          if (!Widget) return null;
          return (
            <Widget
              key={`${w.type}-${i}`}
              data={activeData}
              card={card}
              accent={accent}
              editable={mode === "edit"}
              updateField={updateField}
            />
          );
        })}
      </div>
    </div>
  );
}