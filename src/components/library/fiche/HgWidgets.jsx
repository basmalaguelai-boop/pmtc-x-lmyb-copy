import WidgetShell, { EditableText, AddRemoveButtons, HighlightedText } from "./WidgetShell";
import { Pictogram, PastelBadge } from "./FicheDecor";
import { Users, MapPin, Clock } from "lucide-react";

// ── Frise chronologique (hg) — depuis evenements_majeurs ou schema_data ──
export function TimelineWidget({ data, accent, editable, updateField }) {
  const events = data.evenements_majeurs || (data.schema_data?.etapes || []).map((e) => e.titre + (e.description ? ` — ${e.description}` : ""));
  function updateItem(i, val) { updateField("evenements_majeurs", events.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("evenements_majeurs", [...events, ""]); }

  return (
    <WidgetShell title="Frise chronologique" icon="📅" accent={accent} span="full">
      <div className="relative pl-4">
        <div className="absolute left-1 top-2 bottom-2 w-0.5" style={{ background: `${accent}40` }} />
        <div className="space-y-2.5">
          {events.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun événement.</em>}
          {events.map((ev, i) => (
            <div key={i} className="relative flex items-start gap-3">
              <div className="absolute -left-4 mt-0.5"><Pictogram emoji="📌" bg={`${accent}15`} size="sm" /></div>
              <div className="flex-1 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed" style={{ background: `${accent}08`, border: `1px solid ${accent}1A` }}>
                <EditableText value={ev} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Événement majeur…" accent={accent} multiline />
              </div>
            </div>
          ))}
          {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
        </div>
      </div>
    </WidgetShell>
  );
}

// ── Acteurs / Personnages (hg) ──
export function ActeursWidget({ data, accent, editable, updateField }) {
  const items = data.acteurs || [];
  function updateItem(i, val) { updateField("acteurs", items.map((it, idx) => (idx === i ? val : it))); }
  function addItem() { updateField("acteurs", [...items, ""]); }

  return (
    <WidgetShell title="Acteurs clés" icon="👥" accent={accent} span="half">
      <div className="space-y-2">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun acteur.</em>}
        {items.map((a, i) => (
          <div key={i} className="flex items-center gap-2 rounded-xl p-2.5" style={{ background: `${accent}06`, border: `1px solid ${accent}1A` }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: accent }}>{(a || "?").charAt(0)}</div>
            <div className="flex-1 text-xs text-slate-700">
              <EditableText value={a} editable={editable} onChange={(v) => updateItem(i, v)} placeholder="Acteur ou personnage…" accent={accent} />
            </div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}

// ── Repères spatio-temporels (hg) ──
export function ReperesWidget({ data, accent, editable, updateField }) {
  const spatiaux = data.reperes_spatiaux || [];
  const temporels = data.reperes_temporels || [];
  function updateS(i, v) { updateField("reperes_spatiaux", spatiaux.map((s, idx) => (idx === i ? v : s))); }
  function updateT(i, v) { updateField("reperes_temporels", temporels.map((t, idx) => (idx === i ? v : t))); }

  return (
    <WidgetShell title="Repères spatio-temporels" icon="🧭" accent={accent} span="half">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase mb-1.5" style={{ color: accent }}><MapPin className="w-3 h-3" /> Spatial</div>
          <div className="space-y-1">
            {spatiaux.map((s, i) => <div key={i} className="text-xs text-slate-600 rounded px-2 py-1" style={{ background: `${accent}08` }}><EditableText value={s} editable={editable} onChange={(v) => updateS(i, v)} placeholder="Lieu" accent={accent} /></div>)}
            {editable && <AddRemoveButtons onAdd={() => updateField("reperes_spatiaux", [...spatiaux, ""])} accent={accent} canRemove={false} />}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase mb-1.5" style={{ color: accent }}><Clock className="w-3 h-3" /> Temporel</div>
          <div className="space-y-1">
            {temporels.map((t, i) => <div key={i} className="text-xs text-slate-600 rounded px-2 py-1" style={{ background: `${accent}08` }}><EditableText value={t} editable={editable} onChange={(v) => updateT(i, v)} placeholder="Date" accent={accent} /></div>)}
            {editable && <AddRemoveButtons onAdd={() => updateField("reperes_temporels", [...temporels, ""])} accent={accent} canRemove={false} />}
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

// ── Lexique (langues) ──
export function LexiqueWidget({ data, accent, editable, updateField }) {
  const items = data.lexique || [];
  function updateItem(i, patch) { updateField("lexique", items.map((it, idx) => (idx === i ? { ...it, ...patch } : it))); }
  function addItem() { updateField("lexique", [...items, { mot: "", traduction: "", contexte: "" }]); }

  return (
    <WidgetShell title="Lexique" icon="🔤" accent={accent} span="half">
      <div className="space-y-1.5">
        {items.length === 0 && !editable && <em className="text-slate-300 text-sm">Aucun mot.</em>}
        {items.map((l, i) => (
          <div key={i} className="rounded-lg p-2 text-xs" style={{ background: `${accent}06`, border: `1px solid ${accent}1A` }}>
            <div className="flex gap-2">
              <span className="font-bold flex-1" style={{ color: accent }}><EditableText value={l.mot} editable={editable} onChange={(v) => updateItem(i, { mot: v })} placeholder="Mot" accent={accent} /></span>
              <span className="flex-1 text-slate-500"><EditableText value={l.traduction} editable={editable} onChange={(v) => updateItem(i, { traduction: v })} placeholder="Traduction" accent={accent} /></span>
            </div>
            <div className="italic text-slate-400 mt-0.5"><EditableText value={l.contexte} editable={editable} onChange={(v) => updateItem(i, { contexte: v })} placeholder="Phrase d'exemple" accent={accent} /></div>
          </div>
        ))}
        {editable && <AddRemoveButtons onAdd={addItem} accent={accent} canRemove={false} />}
      </div>
    </WidgetShell>
  );
}