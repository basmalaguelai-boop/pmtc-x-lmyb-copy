import WidgetShell, { EditableText, AddRemoveButtons, HighlightedText, HandDrawnCircle } from "./WidgetShell";
import { SpeechBubble, PastelBadge, Pictogram, CurvedArrow } from "./FicheDecor";
import { BookOpen, AlertTriangle, Target, GitBranch } from "lucide-react";

// ── Définitions — commun à toutes les matières (adapte le champ source) ──
export function DefinitionsWidget({ data, card, accent, editable, updateField }) {
  const items = data.definitions || data.definitions_cles || data.concepts || data.notions_definitions || [];
  const field = data.definitions ? "definitions" : data.definitions_cles ? "definitions_cles" : data.concepts ? "concepts" : "notions_definitions";
  const isPhilo = !!data.definitions_cles;

  function updateItem(i, patch) {
    const next = items.map((it, idx) => (idx === i ? { ...it, ...patch } : it));
    updateField(field, next);
  }
  function addItem() {
    const blank = isPhilo ? { notion: "", sens_commun: "", sens_philosophique: "" } : { terme: "", definition: "" };
    updateField(field, [...items, blank]);
  }
  function removeItem(i) {
    updateField(field, items.filter((_, idx) => idx !== i));
  }

  return (
    <WidgetShell title="Définitions" icon="📚" accent={accent} span="half">
      <div className="space-y-3">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune définition générée.</em>}
        {items.map((item, i) => (
          <div key={i}>
            <div className="font-bold text-sm mb-1.5 flex items-center gap-1.5" style={{ color: accent }}>
              <Pictogram emoji={isPhilo ? "💭" : "📌"} bg={`${accent}15`} size="sm" />
              {!editable ? (
                <HighlightedText color={`${accent}40`}>{<EditableText value={isPhilo ? item.notion : item.terme} editable={editable} onChange={(v) => updateItem(i, isPhilo ? { notion: v } : { terme: v })} placeholder="Terme" accent={accent} />}</HighlightedText>
              ) : (
                <EditableText value={isPhilo ? item.notion : item.terme} editable={editable} onChange={(v) => updateItem(i, isPhilo ? { notion: v } : { terme: v })} placeholder="Terme" accent={accent} />
              )}
            </div>
            {isPhilo ? (
              <SpeechBubble color={`${accent}0A`} borderColor={accent} tail="bottom-left" className="ml-2">
                <div className="space-y-1 text-xs text-slate-600">
                  <div><span className="font-semibold text-slate-500">Sens commun : </span><EditableText value={item.sens_commun} editable={editable} onChange={(v) => updateItem(i, { sens_commun: v })} placeholder="…" accent={accent} multiline /></div>
                  <div><span className="font-semibold text-slate-500">Sens philo. : </span><EditableText value={item.sens_philosophique} editable={editable} onChange={(v) => updateItem(i, { sens_philosophique: v })} placeholder="…" accent={accent} multiline /></div>
                </div>
              </SpeechBubble>
            ) : (
              <SpeechBubble color={`${accent}0A`} borderColor={accent} tail="bottom-left" className="ml-2">
                <div className="text-xs text-slate-600 leading-relaxed">
                  <EditableText value={item.definition} editable={editable} onChange={(v) => updateItem(i, { definition: v })} placeholder="Définition…" accent={accent} multiline />
                </div>
              </SpeechBubble>
            )}
            {editable && <div className="mt-1.5"><AddRemoveButtons onAdd={addItem} onRemove={() => removeItem(i)} accent={accent} canRemove={items.length > 1} /></div>}
          </div>
        ))}
        {editable && items.length === 0 && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Erreurs à éviter — commun à toutes les matières ──
export function ErreursWidget({ data, accent, editable, updateField }) {
  const items = data.erreurs_a_eviter || [];
  function updateItem(i, val) { updateField("erreurs_a_eviter", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("erreurs_a_eviter", [...items, ""]); }
  function removeItem(i) { updateField("erreurs_a_eviter", items.filter((_, idx) => idx !== i)); }

  return (
    <WidgetShell title="Erreurs à éviter" icon="⚠️" accent="#EF4444" span="full">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune erreur répertoriée.</em>}
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 rounded-xl p-2.5" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-xs text-red-800 leading-relaxed">
              <EditableText value={item} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Erreur fréquente…" accent="#EF4444" multiline />
            </div>
            {editable && <button onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600 text-xs">✕</button>}
          </div>
        ))}
        {editable && <div className="sm:col-span-2"><AddRemoveButtons onAdd={addItem} accent="#EF4444" canRemove={false} /></div>}
      </div>
    </WidgetShell>
  );
}

// ── Compétences — commun ──
export function CompetencesWidget({ data, accent, editable, updateField }) {
  const items = data.competences || [];
  function updateItem(i, val) { updateField("competences", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("competences", [...items, ""]); }
  function removeItem(i) { updateField("competences", items.filter((_, idx) => idx !== i)); }

  return (
    <WidgetShell title="Compétences" icon="🎯" accent={accent} span="full">
      <div className="flex flex-wrap gap-2">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune compétence.</em>}
        {items.map((item, i) => (
          <PastelBadge key={i} color={accent} icon="🎯">
            <EditableText value={item} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Compétence…" accent={accent} />
            {editable && <button onClick={() => removeItem(i)} className="text-slate-400 hover:text-red-500 ml-1">✕</button>}
          </PastelBadge>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Schéma visuel — mindmap / flowchart / chronologie / tableau ──
export function SchemaWidget({ data, card, accent, editable, updateField }) {
  const sd = data.schema_data || {};
  const type = (data.schema_type || "").toLowerCase();

  if (type === "flowchart" && sd.etapes?.length) {
    return (
      <WidgetShell title="Logigramme" icon="🔄" accent={accent} span="full">
        <div className="flex flex-col items-center gap-2">
          {sd.etapes.map((etape, i) => (
            <div key={i} className="w-full max-w-md">
              <div className="rounded-xl p-3 text-center" style={{ background: `${accent}10`, border: `2px solid ${accent}33` }}>
                <div className="font-bold text-sm" style={{ color: accent }}>{i + 1}. {etape.titre}</div>
                {etape.description && <div className="text-xs text-slate-500 mt-1">{etape.description}</div>}
              </div>
              {i < sd.etapes.length - 1 && <div className="flex justify-center my-1"><CurvedArrow color={accent} direction="down" width={24} height={24} /></div>}
            </div>
          ))}
        </div>
      </WidgetShell>
    );
  }
  if (type === "chronologie" && sd.etapes?.length) {
    return (
      <WidgetShell title="Frise chronologique" icon="📅" accent={accent} span="full">
        <div className="flex items-center flex-wrap justify-center gap-1">
          {sd.etapes.map((etape, i) => (
            <div key={i} className="flex items-center">
              <div className="rounded-xl p-2.5 text-center min-w-[100px] max-w-[180px]" style={{ background: `${accent}10`, border: `2px solid ${accent}33` }}>
                <div className="font-bold text-xs" style={{ color: accent }}>{etape.titre}</div>
                {etape.description && <div className="text-[10px] text-slate-500 mt-0.5">{etape.description}</div>}
              </div>
              {i < sd.etapes.length - 1 && <span className="text-lg mx-1" style={{ color: accent }}>→</span>}
            </div>
          ))}
        </div>
      </WidgetShell>
    );
  }
  if (type === "tableau" && sd.colonnes?.length) {
    return (
      <WidgetShell title="Tableau comparatif" icon="📊" accent={accent} span="full">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead><tr style={{ background: `${accent}18`, color: accent }}>{sd.colonnes.map((c, i) => <th key={i} className="p-2 text-left border" style={{ borderColor: `${accent}33` }}>{c}</th>)}</tr></thead>
            <tbody>{(sd.lignes || []).map((row, i) => <tr key={i} style={{ background: i % 2 ? `${accent}06` : "#fff" }}>{row.map((cell, j) => <td key={j} className="p-2 border" style={{ borderColor: `${accent}22` }}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </WidgetShell>
    );
  }
  // mindmap fallback
  if (sd.branches?.length || sd.central) {
    return (
      <WidgetShell title="Carte mentale" icon="🗺️" accent={accent} span="full">
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-full px-5 py-2 text-white font-bold text-sm shadow-md" style={{ background: accent }}>{sd.central || data.sequence || card?.chapter}</div>
          <div className="text-lg" style={{ color: accent }}>↕</div>
          <div className="flex flex-wrap gap-2 justify-center">
            {sd.branches.map((b, i) => (
              <div key={i} className="rounded-xl p-2.5 max-w-[170px]" style={{ background: `${accent}10`, border: `2px solid ${accent}33` }}>
                <div className="font-bold text-xs" style={{ color: accent }}>↳ {b.titre}</div>
                {b.description && <div className="text-[10px] text-slate-500 mt-0.5">{b.description}</div>}
              </div>
            ))}
          </div>
        </div>
      </WidgetShell>
    );
  }
  return null;
}

// ── Arguments principaux (fr, hg axes_arguments) ──
export function ArgumentsWidget({ data, accent, editable, updateField }) {
  const axes = data.axes_arguments || data.arguments_principaux?.map((a, i) => ({ axe: `Axe ${i + 1}`, arguments: [a] })) || [];
  const isAxes = !!data.axes_arguments;

  function updateAxe(i, patch) { updateField("axes_arguments", axes.map((a, idx) => (idx === i ? { ...a, ...patch } : a))); }

  return (
    <WidgetShell title={isAxes ? "Axes & Arguments" : "Arguments principaux"} icon="💭" accent={accent} span="full">
      <div className="space-y-2.5">
        {axes.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun argument.</em>}
        {axes.map((axe, i) => (
          <div key={i} className="rounded-xl p-3" style={{ background: `${accent}06`, border: `1px solid ${accent}1A` }}>
            <div className="font-bold text-sm mb-1.5" style={{ color: accent }}>
              {!editable ? <HighlightedText color={`${accent}40`}><EditableText value={axe.axe} editable={editable} onChange={(v) => updateAxe(i, { axe: v })} placeholder="Axe…" accent={accent} /></HighlightedText> : <EditableText value={axe.axe} editable={editable} onChange={(v) => updateAxe(i, { axe: v })} placeholder="Axe…" accent={accent} />}
            </div>
            <div className="space-y-1">
              {(axe.arguments || []).map((arg, j) => (
                <div key={j} className="flex items-start gap-1.5 text-xs text-slate-600">
                  <span style={{ color: accent }}>→</span>
                  <EditableText value={arg} editable={editable} onChange={(v) => { const args = (axe.arguments || []).map((a, idx) => (idx === j ? v : a)); updateAxe(i, { arguments: args }); }} placeholder="Argument…" accent={accent} multiline />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </WidgetShell>
  );
}