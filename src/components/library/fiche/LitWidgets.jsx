import WidgetShell, { EditableText, AddRemoveButtons, HighlightedText } from "./WidgetShell";
import { SpeechBubble, PastelBadge, Pictogram } from "./FicheDecor";
import { HelpCircle, BookA, ArrowLeftRight, Users, Table, Lightbulb } from "lucide-react";

// ── Problématique & Paradoxe (philo, hg) ──
export function ProblematiqueWidget({ data, accent, editable, updateField }) {
  return (
    <WidgetShell title="Problématique" icon="❓" accent={accent} span="full">
      <SpeechBubble color={`${accent}0A`} borderColor={accent} tail="bottom-left">
        <div className="text-center p-2">
          <Pictogram emoji="❓" bg={`${accent}15`} size="md" className="mx-auto mb-2" />
          <p className="font-patrick text-lg font-bold leading-snug" style={{ color: accent }}>
            <EditableText value={data.problematique} editable={editable} onChange={(v) => updateField("problematique", v)} placeholder="Quelle question centrale pose ce chapitre ?" accent={accent} multiline />
          </p>
          {data.enjeu !== undefined && (
            <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-2xl mx-auto">
              <span className="font-semibold">Enjeu : </span>
              <EditableText value={data.enjeu} editable={editable} onChange={(v) => updateField("enjeu", v)} placeholder="Pourquoi cette question est-elle cruciale ?" accent={accent} multiline />
            </p>
          )}
        </div>
      </SpeechBubble>
    </WidgetShell>
  );
}

// ── Étymologie (philo, fr) ──
export function EtymologieWidget({ data, accent, editable, updateField }) {
  const items = data.etymologie || [];
  function updateItem(i, patch) { updateField("etymologie", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("etymologie", [...items, { terme: "", origine: "" }]); }
  function removeItem(i) { updateField("etymologie", items.filter((_, idx) => idx !== i)); }

  if (!editable && items.length === 0) return null;

  return (
    <WidgetShell title="Étymologie" icon="📖" accent={accent} span="half">
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 rounded-lg p-2" style={{ background: "#FEF9C3" }}>
            <BookA className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold text-sm text-amber-800">
                <EditableText value={item.terme} editable={editable} onChange={(v) => updateItem(i, { terme: v })} placeholder="Terme" accent={accent} />
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                <EditableText value={item.origine} editable={editable} onChange={(v) => updateItem(i, { origine: v })} placeholder="Origine latine/grecque…" accent={accent} multiline />
              </div>
            </div>
            {editable && <button onClick={() => removeItem(i)} className="text-slate-400 hover:text-red-500 text-xs">✕</button>}
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} onRemove={() => items.length > 1 && removeItem(items.length - 1)} accent={accent} canRemove={items.length > 0} />}
      </div>
    </WidgetShell>
  );
}

// ── Synonymes & Antonymes (philo, fr) ──
export function SynAntWidget({ data, accent, editable, updateField }) {
  const sa = data.synonymes_antonymes || { synonymes: [], antonymes: [] };
  function updateList(side, val) { updateField("synonymes_antonymes", { ...sa, [side]: val }); }

  return (
    <WidgetShell title="Synonymes & Antonymes" icon="🔀" accent={accent} span="full">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl p-3" style={{ background: "#EDE9FE", border: "1px solid #C4B5FD" }}>
          <div className="font-bold text-xs text-violet-700 mb-2 flex items-center gap-1"><ArrowLeftRight className="w-3.5 h-3.5" /> Proches / Synonymes</div>
          <div className="space-y-1.5">
            {(sa.synonymes || []).map((s, i) => (
              <div key={i} className="flex items-start gap-1 text-xs text-slate-700">
                <span className="text-violet-500">→</span>
                <EditableText value={s} editable={editable} onChange={(v) => updateList("synonymes", (sa.synonymes || []).map((x, idx) => (idx === i ? v : x)))} placeholder="Synonyme…" accent="#7C3AED" multiline />
              </div>
            ))}
            {editable && <AddRemoveButtons onAdd={() => updateList("synonymes", [...(sa.synonymes || []), ""])} accent="#7C3AED" canRemove={false} />}
          </div>
        </div>
        <div className="rounded-xl p-3" style={{ background: "#DBEAFE", border: "1px solid #93C5FD" }}>
          <div className="font-bold text-xs text-blue-700 mb-2 flex items-center gap-1"><ArrowLeftRight className="w-3.5 h-3.5" /> Antonymes / Opposés</div>
          <div className="space-y-1.5">
            {(sa.antonymes || []).map((s, i) => (
              <div key={i} className="flex items-start gap-1 text-xs text-slate-700">
                <span className="text-blue-500">→</span>
                <EditableText value={s} editable={editable} onChange={(v) => updateList("antonymes", (sa.antonymes || []).map((x, idx) => (idx === i ? v : x)))} placeholder="Antonyme…" accent="#2563EB" multiline />
              </div>
            ))}
            {editable && <AddRemoveButtons onAdd={() => updateList("antonymes", [...(sa.antonymes || []), ""])} accent="#2563EB" canRemove={false} />}
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

// ── Blocs Auteurs (philo) — citation, thèse, argument ──
export function AuteursWidget({ data, accent, editable, updateField }) {
  const auteurs = data.auteurs || [];
  function updateAuteur(i, patch) { updateField("auteurs", auteurs.map((a, idx) => (idx === i ? { ...a, ...patch } : a))); }
  function addItem() { updateField("auteurs", [...auteurs, { nom: "", oeuvre: "", these: "", citation: "" }]); }
  function removeItem(i) { updateField("auteurs", auteurs.filter((_, idx) => idx !== i)); }

  return (
    <WidgetShell title="Auteurs, Thèses & Citations" icon="🏛️" accent={accent} span="full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {auteurs.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun auteur.</em>}
        {auteurs.map((a, i) => (
          <div key={i} className="rounded-xl p-3" style={{ background: `${accent}06`, border: `1px solid ${accent}26`, borderLeft: `4px solid ${accent}` }}>
            <div className="flex items-center gap-2 mb-2">
              <Pictogram emoji="🏛️" bg={`${accent}15`} size="md" />
              <div className="flex-1">
                <div className="font-bold text-sm" style={{ color: accent }}>
                  {!editable ? <HighlightedText color={`${accent}35`}><EditableText value={a.nom} editable={editable} onChange={(v) => updateAuteur(i, { nom: v })} placeholder="Nom de l'auteur" accent={accent} /></HighlightedText> : <EditableText value={a.nom} editable={editable} onChange={(v) => updateAuteur(i, { nom: v })} placeholder="Nom de l'auteur" accent={accent} />}
                </div>
                <div className="text-[10px] text-slate-400 italic"><EditableText value={a.oeuvre} editable={editable} onChange={(v) => updateAuteur(i, { oeuvre: v })} placeholder="Œuvre" accent={accent} /></div>
              </div>
              {editable && <button onClick={() => removeItem(i)} className="text-slate-400 hover:text-red-500 text-xs">✕</button>}
            </div>
            <div className="space-y-1.5 text-xs">
              <SpeechBubble color={`${accent}0A`} borderColor={accent} tail="bottom-left" className="ml-1">
                <span className="font-semibold" style={{ color: accent }}>Thèse : </span>
                <EditableText value={a.these} editable={editable} onChange={(v) => updateAuteur(i, { these: v })} placeholder="Ce qu'il soutient…" accent={accent} multiline />
              </SpeechBubble>
              {a.citation && !editable && (
                <SpeechBubble color="#FEF3C7" borderColor="#D97706" tail="bottom-right" className="ml-1">
                  <span className="italic" style={{ color: "#92400E" }}>« {a.citation} »</span>
                </SpeechBubble>
              )}
              {editable && <div className="rounded-lg p-2 italic" style={{ background: "#FEF3C7" }}><EditableText value={a.citation} editable={editable} onChange={(v) => updateAuteur(i, { citation: v })} placeholder="Citation clé…" accent={accent} multiline /></div>}
            </div>
          </div>
        ))}
        {editable && <div className="md:col-span-2"><AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} /></div>}
      </div>
    </WidgetShell>
  );
}

// ── Matrice d'Arguments (philo) — 3 colonnes : Axes / Sous-parties / Exemples ──
export function ArgumentsMatrixWidget({ data, accent, editable, updateField }) {
  const raisonnement = data.raisonnement || [];
  function updateRow(i, patch) { updateField("raisonnement", raisonnement.map((r, idx) => (idx === i ? { ...r, ...patch } : r))); }
  function addItem() { updateField("raisonnement", [...raisonnement, { these_a: "", these_b: "" }]); }

  return (
    <WidgetShell title="Matrice d'Arguments" icon="⚖️" accent={accent} span="full">
      <div className="space-y-2">
        {raisonnement.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun raisonnement.</em>}
        {raisonnement.map((r, i) => (
          <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="rounded-xl p-3" style={{ background: "#DBEAFE", border: "1px solid #93C5FD" }}>
              <PastelBadge color="#2563EB" icon="🔵" className="mb-1.5">Thèse A</PastelBadge>
              <EditableText value={r.these_a} editable={editable} onChange={(v) => updateRow(i, { these_a: v })} placeholder="D'un côté…" accent="#2563EB" multiline />
            </div>
            <div className="rounded-xl p-3" style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}>
              <PastelBadge color="#DC2626" icon="🔴" className="mb-1.5">MAIS… Thèse B</PastelBadge>
              <EditableText value={r.these_b} editable={editable} onChange={(v) => updateRow(i, { these_b: v })} placeholder="D'un autre côté…" accent="#DC2626" multiline />
            </div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Concepts & Exemples (philo) — exemples illustrés liés aux concepts ──
export function ConceptsExemplesWidget({ data, accent, editable, updateField }) {
  const items = data.exemples_couples || [];
  function updateItem(i, patch) { updateField("exemples_couples", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("exemples_couples", [...items, { nom: "", partie1: "", partie2: "" }]); }
  function removeItem(i) { updateField("exemples_couples", items.filter((_, idx) => idx !== i)); }

  if (!editable && items.length === 0) return null;

  return (
    <WidgetShell title="Concepts & Exemples" icon="💡" accent={accent} span="full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((ex, i) => (
          <div key={i} className="rounded-xl p-3" style={{ background: "#FFF8E1", border: "1px solid #FDE68A", borderLeft: "4px solid #F59E0B" }}>
            <div className="font-bold text-sm text-amber-800 mb-1.5 flex items-center gap-1.5">
              <Pictogram emoji="💡" bg="#FEF3C7" size="sm" />
              {!editable ? <HighlightedText color="#FCD34D"><EditableText value={ex.nom} editable={editable} onChange={(v) => updateItem(i, { nom: v })} placeholder="Nom du concept" accent={accent} /></HighlightedText> : <EditableText value={ex.nom} editable={editable} onChange={(v) => updateItem(i, { nom: v })} placeholder="Nom du concept" accent={accent} />}
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              <div className="rounded p-1.5" style={{ background: "#FEF3C7" }}><EditableText value={ex.partie1} editable={editable} onChange={(v) => updateItem(i, { partie1: v })} placeholder="Partie 1…" accent={accent} multiline /></div>
              <div className="rounded p-1.5" style={{ background: "#FEF3C7" }}><EditableText value={ex.partie2} editable={editable} onChange={(v) => updateItem(i, { partie2: v })} placeholder="Partie 2…" accent={accent} multiline /></div>
            </div>
            {editable && <button onClick={() => removeItem(i)} className="text-slate-400 hover:text-red-500 text-xs mt-1">✕ Retirer</button>}
          </div>
        ))}
        {editable && <div className="md:col-span-2"><AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} /></div>}
      </div>
    </WidgetShell>
  );
}

// ── Exemples d'œuvres (fr) ──
export function ExemplesOeuvresWidget({ data, accent, editable, updateField }) {
  const items = data.exemples_oeuvres || [];
  function updateItem(i, patch) { updateField("exemples_oeuvres", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("exemples_oeuvres", [...items, { titre: "", auteur: "", pertinence: "" }]); }

  return (
    <WidgetShell title="Exemples d'œuvres" icon="📖" accent={accent} span="half">
      <div className="space-y-2">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucune œuvre.</em>}
        {items.map((o, i) => (
          <div key={i} className="rounded-xl p-2.5" style={{ background: `${accent}06`, border: `1px solid ${accent}1A` }}>
            <div className="font-bold text-sm" style={{ color: accent }}><EditableText value={o.titre} editable={editable} onChange={(v) => updateItem(i, { titre: v })} placeholder="Titre" accent={accent} /></div>
            <div className="text-[10px] text-slate-400 italic mb-1"><EditableText value={o.auteur} editable={editable} onChange={(v) => updateItem(i, { auteur: v })} placeholder="Auteur" accent={accent} /></div>
            <div className="text-xs text-slate-600"><EditableText value={o.pertinence} editable={editable} onChange={(v) => updateItem(i, { pertinence: v })} placeholder="Pertinence…" accent={accent} multiline /></div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Méthode de rédaction (fr) ──
export function MethodeRedactionWidget({ data, accent, editable, updateField }) {
  const items = data.methode_redaction || [];
  function updateItem(i, val) { updateField("methode_redaction", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("methode_redaction", [...items, ""]); }

  return (
    <WidgetShell title="Méthode de rédaction" icon="✍️" accent={accent} span="half">
      <div className="space-y-1.5">
        {items.map((step, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: accent }}>{i + 1}</span>
            <EditableText value={step} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Étape…" accent={accent} multiline />
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}