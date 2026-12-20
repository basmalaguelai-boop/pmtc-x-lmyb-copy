import WidgetShell, { EditableText, AddRemoveButtons, HighlightedText, HandDrawnCircle } from "./WidgetShell";
import { Pictogram, PastelBadge } from "./FicheDecor";
import { Sigma, ListChecks, Calculator } from "lucide-react";

// ── Théorèmes & Propriétés (math) ──
export function TheoremesWidget({ data, accent, editable, updateField }) {
  const items = data.priorites_theoremes || [];
  function updateItem(i, val) { updateField("priorites_theoremes", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("priorites_theoremes", [...items, ""]); }

  return (
    <WidgetShell title="Théorèmes & Propriétés" icon="📐" accent={accent} span="half">
      <div className="space-y-2.5">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun théorème.</em>}
        {items.map((t, i) => (
          <div key={i} className="flex items-start gap-2">
            <Pictogram emoji="📐" bg={`${accent}12`} size="sm" className="mt-0.5" />
            <div className="flex-1 text-xs text-slate-700 leading-relaxed">
              {!editable ? (
                <HandDrawnCircle color={accent}>
                  <EditableText value={t} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Énoncé du théorème…" accent={accent} multiline />
                </HandDrawnCircle>
              ) : (
                <EditableText value={t} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Énoncé du théorème…" accent={accent} multiline />
              )}
            </div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Formules & Applications numériques (math, svt) ──
export function FormulesWidget({ data, accent, editable, updateField }) {
  const items = Array.isArray(data.formules) && data.formules[0]?.nom ? data.formules : [];
  function updateItem(i, patch) { updateField("formules", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("formules", [...items, { nom: "", expression: "", exemple: "" }]); }

  return (
    <WidgetShell title="Formules clés" icon="🔢" accent={accent} span="half">
      <div className="space-y-3">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune formule.</em>}
        {items.map((f, i) => (
          <div key={i} className="rounded-xl overflow-hidden" style={{ border: `1.5px solid ${accent}26`, background: "#FFFEF7" }}>
            <div className="px-3 py-1.5 font-bold text-xs flex items-center gap-1.5" style={{ background: `${accent}12`, color: accent }}>
              <span>🔢</span>
              {!editable ? (
                <HighlightedText color={`${accent}35`}><EditableText value={f.nom} editable={editable} onChange={(v) => updateItem(i, { nom: v })} placeholder="Nom de la formule" accent={accent} /></HighlightedText>
              ) : (
                <EditableText value={f.nom} editable={editable} onChange={(v) => updateItem(i, { nom: v })} placeholder="Nom de la formule" accent={accent} />
              )}
            </div>
            <div className="px-3 py-4 text-center text-base" style={{ background: `${accent}08`, color: accent }}>
              <EditableText value={f.expression} editable={editable} onChange={(v) => updateItem(i, { expression: v })} placeholder="Expression…" accent={accent} />
            </div>
            <div className="px-3 py-2 text-xs" style={{ background: "#CCFBF1", color: "#134E4A" }}>
              <div className="font-bold text-[10px] uppercase mb-0.5 text-teal-700 flex items-center gap-1">💡 Application numérique</div>
              <EditableText value={f.exemple} editable={editable} onChange={(v) => updateItem(i, { exemple: v })} placeholder="Exemple chiffré…" accent={accent} multiline />
            </div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Questions types & Résolution pas-à-pas (math, svt, langues) ──
export function QuestionsTypesWidget({ data, accent, editable, updateField }) {
  const items = data.questions_types || [];
  const isSvt = !!data.notions_definitions;
  function updateItem(i, patch) { updateField("questions_types", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("questions_types", [...items, { question: "", etapes: [""] }]); }

  return (
    <WidgetShell title="Questions types & Résolution" icon="📋" accent={accent} span="full">
      <div className="space-y-3">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune question type.</em>}
        {items.map((q, i) => {
          const etapes = q.etapes || q.etapes_reponse || [];
          const stepField = q.etapes_reponse ? "etapes_reponse" : "etapes";
          function updateStep(j, val) { updateItem(i, { [stepField]: etapes.map((e, idx) => (idx === j ? val : e)) }); }
          return (
            <div key={i} className="rounded-xl p-3" style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderLeft: `4px solid ${accent}` }}>
              <div className="font-bold text-sm mb-2 flex items-start gap-1.5" style={{ color: accent }}>
                <Pictogram emoji="❓" bg={`${accent}15`} size="sm" className="shrink-0" />
                {!editable ? (
                  <HighlightedText color="#FCD34D"><EditableText value={q.question} editable={editable} onChange={(v) => updateItem(i, { question: v })} placeholder="Énoncé de la question…" accent={accent} multiline /></HighlightedText>
                ) : (
                  <EditableText value={q.question} editable={editable} onChange={(v) => updateItem(i, { question: v })} placeholder="Énoncé de la question…" accent={accent} multiline />
                )}
              </div>
              <div className="space-y-1.5">
                {etapes.map((step, j) => (
                  <div key={j} className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: accent }}>{j + 1}</span>
                    <div className="flex-1 text-xs text-slate-600 leading-relaxed">
                      <EditableText value={step} editable={editable} onChange={(v) => updateStep(j, v)} placeholder="Étape de résolution…" accent={accent} multiline />
                    </div>
                  </div>
                ))}
                {editable && <AddRemoveButtons onAdd={() => updateItem(i, { [stepField]: [...etapes, ""] })} accent={accent} canRemove={false} />}
              </div>
            </div>
          );
        })}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Propriétés clés (svt) ──
export function ProprietesWidget({ data, accent, editable, updateField }) {
  const items = data.proprietes_cles || [];
  function updateItem(i, val) { updateField("proprietes_cles", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("proprietes_cles", [...items, ""]); }

  return (
    <WidgetShell title="Propriétés clés" icon="🔬" accent={accent} span="half">
      <div className="space-y-2">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune propriété.</em>}
        {items.map((p, i) => (
          <div key={i} className="flex items-start gap-2 rounded-xl p-2.5" style={{ background: `${accent}06`, border: `1px solid ${accent}1A` }}>
            <Pictogram emoji="🔬" bg={`${accent}12`} size="sm" className="mt-0.5 shrink-0" />
            <div className="flex-1 text-xs text-slate-700 leading-relaxed">
              <EditableText value={p} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Propriété ou mécanisme clé…" accent={accent} multiline />
            </div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}