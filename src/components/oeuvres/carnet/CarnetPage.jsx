// CarnetPage — canvas-based page with draggable blocks, inline editing, stickers.
// Each block is a CanvasBlock (draggable/resizable) with inline-editable content.

import { Star, Sparkles } from "lucide-react";
import InlineText from "./InlineText";
import CanvasBlock from "./CanvasBlock";
import TimelineView from "./TimelineView";
import DraggableSticker from "./DraggableSticker";
import { CANVAS_W } from "./CarnetThemes";

// Scale a font size (px) by the theme's custom font scale (1 = default).
const scaleFont = (px, theme) => Math.round(px * (theme?.fontScale || 1));

function StarRating({ value, onChange, accent }) {
  return (
    <div className="flex gap-0.5" role="radiogroup" aria-label="Noter sur 5 étoiles">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} onClick={e => { e.stopPropagation(); onChange(s); }} className="transition hover:scale-125 active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center" role="radio" aria-checked={s <= value} aria-label={`${s} étoile${s > 1 ? "s" : ""}`}>
          <Star className="w-4 h-4" fill={s <= value ? "#F59E0B" : "none"} stroke={s <= value ? "#F59E0B" : "#CBD5E1"} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

function EventsBlock({ data, onChange, theme }) {
  const eventsView = data.eventsView || "list";
  const lineStyle = data.lineStyle || "feutre";
  const events = data.events || Array(7).fill("");

  return (
    <div onClick={e => e.stopPropagation()}>
      {/* Toolbar */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap" role="group" aria-label="Choisir le style d'affichage de la chronologie">
        <button onClick={() => onChange("eventsView", "list")} aria-pressed={eventsView === "list"} aria-label="Afficher en liste" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: eventsView === "list" ? theme.accent : theme.cardBg, color: eventsView === "list" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>📋 Liste</button>
        <button onClick={() => onChange("eventsView", "horizontal")} aria-pressed={eventsView === "horizontal"} aria-label="Afficher en timeline horizontale" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: eventsView === "horizontal" ? theme.accent : theme.cardBg, color: eventsView === "horizontal" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>↔ Horiz.</button>
        <button onClick={() => onChange("eventsView", "zigzag")} aria-pressed={eventsView === "zigzag"} aria-label="Afficher en zigzag" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: eventsView === "zigzag" ? theme.accent : theme.cardBg, color: eventsView === "zigzag" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>⇅ Zigzag</button>
        <button onClick={() => onChange("eventsView", "arrows")} aria-pressed={eventsView === "arrows"} aria-label="Afficher avec flèches liées" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: eventsView === "arrows" ? theme.accent : theme.cardBg, color: eventsView === "arrows" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>→ Flèches</button>
        {eventsView !== "list" && (
          <div className="flex items-center gap-1 ml-1" role="group" aria-label="Style de trait">
            <button onClick={() => onChange("lineStyle", "fine")} aria-pressed={lineStyle === "fine"} aria-label="Trait fin" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: lineStyle === "fine" ? theme.accent : theme.cardBg, color: lineStyle === "fine" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>─ Fin</button>
            <button onClick={() => onChange("lineStyle", "feutre")} aria-pressed={lineStyle === "feutre"} aria-label="Trait feutre" className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 min-h-[36px]" style={{ background: lineStyle === "feutre" ? theme.accent : theme.cardBg, color: lineStyle === "feutre" ? (theme.pageTextOnAccent || "#fff") : theme.textColor }}>╋ Feutre</button>
          </div>
        )}
      </div>

      {/* Content */}
      {eventsView !== "list" ? (
        <TimelineView events={events} onChange={ne => onChange("events", ne)} theme={theme} mode={eventsView} lineStyle={lineStyle} />
      ) : (
        <div className="space-y-2">
          {events.map((ev, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-sm flex-shrink-0" style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont }}>{i + 1}</div>
              <div className="flex-1 rounded-lg px-3 py-1.5" style={{ background: theme.cardBg, border: `1px dashed ${theme.borderColor}66` }}>
                <InlineText value={ev} onChange={v => { const ne = [...events]; ne[i] = v; onChange("events", ne); }} placeholder={`Événement ${i + 1}…`} multiline style={{ color: theme.textColor, fontFamily: theme.font, fontSize: scaleFont(13, theme) }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CharacterBlock({ data, onChange, theme, idx }) {
  const chars = data.personnages || Array(4).fill(null).map(() => ({ nom: "", role: "", desc: "" }));
  const c = chars[idx] || { nom: "", role: "", desc: "" };
  return (
    <div className="relative bg-white p-2 pb-4 shadow-md h-full" style={{ border: `1px solid ${theme.borderColor}88`, borderRadius: 2 }} onClick={e => e.stopPropagation()}>
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-4 opacity-70" style={{ background: theme.accent + "55" }} />
      <div className="w-full h-16 rounded flex items-center justify-center text-2xl mb-2" style={{ background: `${theme.accent}15` }}>
        {["🎭", "👑", "💔", "🌸"][idx] || "👤"}
      </div>
      <InlineText value={c.nom} onChange={v => { const p = [...chars]; p[idx] = { ...p[idx], nom: v }; onChange("personnages", p); }} placeholder="Nom du personnage" style={{ fontSize: scaleFont(14, theme), fontWeight: 700, textAlign: "center", color: theme.titleColor, fontFamily: theme.titleFont }} />
      <InlineText value={c.role} onChange={v => { const p = [...chars]; p[idx] = { ...p[idx], role: v }; onChange("personnages", p); }} placeholder="Rôle / Statut" style={{ fontSize: scaleFont(11, theme), textAlign: "center", opacity: 0.6, color: theme.textColor, fontFamily: theme.font }} />
      <InlineText value={c.desc} onChange={v => { const p = [...chars]; p[idx] = { ...p[idx], desc: v }; onChange("personnages", p); }} placeholder="Description…" multiline style={{ fontSize: scaleFont(11, theme), marginTop: 4, color: theme.textColor, fontFamily: theme.font }} />
    </div>
  );
}

function AxisBlock({ data, onChange, theme, idx }) {
  const axes = data.axes || Array(3).fill(null).map(() => ({ axe: "", idee: "", exemple: "" }));
  const a = axes[idx] || { axe: "", idee: "", exemple: "" };
  return (
    <div className="rounded-lg p-3 relative h-full" style={{ background: theme.cardBg, border: `1.5px solid ${theme.borderColor}66`, borderLeft: `4px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
      <div className="absolute -top-2 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont }}>Axe {idx + 1}</div>
      <div className="grid grid-cols-3 gap-2 mt-1">
        {[
          { key: "axe", label: "Thème / Axe" },
          { key: "idee", label: "Idée principale" },
          { key: "exemple", label: "Exemple du texte" },
        ].map(({ key, label }) => (
          <div key={key}>
            <p className="text-[8px] font-bold mb-0.5 uppercase opacity-50" style={{ color: (theme.accentOnCard || theme.accent) }}>{label}</p>
            <InlineText value={a[key]} onChange={v => { const ax = [...axes]; ax[idx] = { ...ax[idx], [key]: v }; onChange("axes", ax); }} placeholder="…" multiline style={{ fontSize: scaleFont(12, theme), color: theme.textColor, fontFamily: theme.font }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function CitationBlock({ data, onChange, theme, idx }) {
  const cits = data.citations || Array(3).fill(null).map(() => ({ citation: "", page: "", analyse: "" }));
  const c = cits[idx] || { citation: "", page: "", analyse: "" };
  return (
    <div className="rounded-lg p-3 relative h-full" style={{ background: theme.cardBg, border: `1.5px solid ${theme.borderColor}66`, borderLeft: `4px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
      <div className="absolute -top-3 -left-1 text-2xl opacity-40" style={{ color: (theme.accentOnCard || theme.accent) }}>❝</div>
      <InlineText value={c.citation} onChange={v => { const ci = [...cits]; ci[idx] = { ...ci[idx], citation: v }; onChange("citations", ci); }} placeholder="Citation ou extrait…" multiline style={{ fontSize: scaleFont(13, theme), fontStyle: "italic", paddingLeft: 12, color: theme.textColor, fontFamily: theme.font }} />
      <div className="flex gap-3 mt-2 pt-2" style={{ borderTop: `1px dashed ${theme.borderColor}44` }}>
        <div className="flex-1">
          <p className="text-[8px] font-bold uppercase mb-0.5 opacity-50" style={{ color: (theme.accentOnCard || theme.accent) }}>Page / Ligne</p>
          <InlineText value={c.page} onChange={v => { const ci = [...cits]; ci[idx] = { ...ci[idx], page: v }; onChange("citations", ci); }} placeholder="p. …" style={{ fontSize: scaleFont(11, theme), color: theme.textColor, fontFamily: theme.font }} />
        </div>
        <div className="flex-[2]">
          <p className="text-[8px] font-bold uppercase mb-0.5 opacity-50" style={{ color: (theme.accentOnCard || theme.accent) }}>Explication / Analyse</p>
          <InlineText value={c.analyse} onChange={v => { const ci = [...cits]; ci[idx] = { ...ci[idx], analyse: v }; onChange("citations", ci); }} placeholder="Brève analyse…" multiline style={{ fontSize: scaleFont(11, theme), color: theme.textColor, fontFamily: theme.font }} />
        </div>
      </div>
    </div>
  );
}

function getPagePattern(theme) {
  const p = theme.pagePattern;
  if (p === "lined") return `repeating-linear-gradient(0deg, transparent, transparent 27px, ${theme.borderColor}22 27px, ${theme.borderColor}22 28px)`;
  if (p === "grid") return `repeating-linear-gradient(0deg, transparent, transparent 27px, ${theme.borderColor}22 27px, ${theme.borderColor}22 28px), repeating-linear-gradient(90deg, transparent, transparent 27px, ${theme.borderColor}22 27px, ${theme.borderColor}22 28px)`;
  if (p === "dots") return `radial-gradient(${theme.borderColor}33 1px, transparent 1px)`;
  return null;
}

function BlockContent({ block, data, onChange, theme }) {
  switch (block.type) {
    case "title":
      return <InlineText value={data.titre} onChange={v => onChange("titre", v)} placeholder="Titre de l'œuvre" style={{ fontSize: scaleFont(28, theme), fontWeight: 700, textAlign: "center", fontFamily: theme.titleFont, color: theme.titleColor }} />;
    case "author":
      return <InlineText value={data.auteur} onChange={v => onChange("auteur", v)} placeholder="Auteur" style={{ fontSize: scaleFont(16, theme), textAlign: "center", opacity: 0.7, color: theme.textColor, fontFamily: theme.font }} />;
    case "meta":
      return (
        <div className="rounded-lg px-3 py-2 h-full" style={{ background: theme.cardBg, borderLeft: `3px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
          <p className="text-[9px] font-bold uppercase tracking-wide mb-0.5 opacity-60" style={{ color: (theme.accentOnCard || theme.accent) }}>{block.label}</p>
          <InlineText value={data[block.key]} onChange={v => onChange(block.key, v)} placeholder="…" style={{ fontSize: scaleFont(14, theme), color: theme.textColor, fontFamily: theme.font }} />
        </div>
      );
    case "stars":
      return (
        <div className="flex items-center gap-3 justify-center h-full" onClick={e => e.stopPropagation()}>
          <StarRating value={data[block.key] || 0} onChange={v => onChange(block.key, v)} accent={theme.accent} />
        </div>
      );
    case "resume":
      return (
        <div onClick={e => e.stopPropagation()}>
          <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: (theme.accentOnCard || theme.accent), fontFamily: theme.titleFont }}>📋 Résumé global</p>
          <div className="rounded-lg px-3 py-2" style={{ background: theme.cardBg, borderLeft: `3px solid ${theme.accent}` }}>
            <InlineText value={data.resume} onChange={v => onChange("resume", v)} placeholder="Écris ici le résumé de l'œuvre…" multiline style={{ fontSize: scaleFont(14, theme), lineHeight: 1.7, minHeight: 80, color: theme.textColor, fontFamily: theme.font }} />
          </div>
        </div>
      );
    case "events":
      return <EventsBlock data={data} onChange={onChange} theme={theme} />;
    case "character":
      return <CharacterBlock data={data} onChange={onChange} theme={theme} idx={block.idx} />;
    case "axis":
      return <AxisBlock data={data} onChange={onChange} theme={theme} idx={block.idx} />;
    case "citation":
      return <CitationBlock data={data} onChange={onChange} theme={theme} idx={block.idx} />;
    case "bilan":
      return (
        <div className="rounded-lg px-3 py-2 h-full" style={{ background: theme.cardBg, borderLeft: `3px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
          <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: (theme.accentOnCard || theme.accent) }}>{block.label}</p>
          <InlineText value={data[block.key]} onChange={v => onChange(block.key, v)} placeholder="…" multiline style={{ fontSize: scaleFont(13, theme), lineHeight: 1.6, color: theme.textColor, fontFamily: theme.font }} />
        </div>
      );
    default:
      return null;
  }
}

export default function CarnetPage({ pageIndex, data, onChange, theme, stickers, onStickerChange, onStickerRemove, blocks, onBlockChange, selectedBlock, onSelectBlock }) {
  return (
    <div
      className="relative rounded-sm shadow-xl p-8 mx-auto"
      style={{
        width: CANVAS_W + 64,
        background: theme.pageBg,
        backgroundImage: getPagePattern(theme) ? `${theme.paperTexture}, ${getPagePattern(theme)}` : theme.paperTexture,
        backgroundSize: theme.pagePattern === "dots" ? "auto, 16px 16px" : undefined,
        border: theme.decorations?.borderStyle
          ? `${theme.decorations.borderW || 2}px ${theme.decorations.borderStyle} ${theme.borderColor}`
          : `1px solid ${theme.borderColor}55`,
        fontFamily: theme.font,
        boxShadow: `0 10px 30px -8px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.05)`,
        minHeight: 560,
        '--carnet-input-bg': theme.inputBg,
      }}
      onClick={() => onSelectBlock(null)}
    >
      {/* Page number ribbon */}
      <div className="absolute -top-3 left-6 px-3 py-0.5 text-[11px] font-bold shadow-md z-40" style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont, borderRadius: "0 0 6px 6px" }}>
        Page {pageIndex + 1}
      </div>

      {/* Decorative corner fold */}
      <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none z-40" style={{
        background: `linear-gradient(225deg, ${theme.borderColor}44 50%, transparent 50%)`,
        borderRadius: "0 2px 0 100%",
      }} />

      {/* Thematic watermark — faint emoji in background */}
      {theme.decorations?.watermark && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
          <span style={{ fontSize: 180, opacity: 0.05, filter: "blur(1px)", lineHeight: 1 }}>
            {theme.decorations.watermark}
          </span>
        </div>
      )}

      {/* Corner ornaments — 4 corners */}
      {theme.decorations?.corner && (
        <>
          <div className="absolute top-3 left-3 pointer-events-none" style={{ fontSize: 18, opacity: 0.2, zIndex: 1 }}>{theme.decorations.corner}</div>
          <div className="absolute top-3 right-3 pointer-events-none" style={{ fontSize: 18, opacity: 0.2, zIndex: 1 }}>{theme.decorations.corner}</div>
          <div className="absolute bottom-3 left-3 pointer-events-none" style={{ fontSize: 18, opacity: 0.2, zIndex: 1 }}>{theme.decorations.corner}</div>
          <div className="absolute bottom-3 right-3 pointer-events-none" style={{ fontSize: 18, opacity: 0.2, zIndex: 1 }}>{theme.decorations.corner}</div>
        </>
      )}

      {/* Canvas — blocks */}
      <div className="relative" style={{ width: CANVAS_W }}>
        {blocks.map((block, i) => (
          <CanvasBlock
            key={block.id}
            block={block}
            onChange={nb => onBlockChange(i, nb)}
            onSelect={() => onSelectBlock(i)}
            selected={selectedBlock === i}
            theme={theme}
          >
            <BlockContent block={block} data={data} onChange={onChange} theme={theme} />
          </CanvasBlock>
        ))}
      </div>

      {/* Sticker layer — positioned relative to page */}
      {stickers.map((s, i) => (
        <DraggableSticker
          key={i}
          sticker={s}
          onChange={ns => onStickerChange(i, ns)}
          onRemove={() => onStickerRemove(i)}
          themeAccent={theme.accent}
        />
      ))}

      {/* Empty state hint — shown when page has no stickers yet */}
      {stickers.length === 0 && (
        <div className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-bold opacity-50 pointer-events-none" style={{ background: theme.cardBg, color: theme.textColor, border: `1px dashed ${theme.borderColor}` }} role="status">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          Ouvre le tiroir Médias pour ajouter stickers & images
        </div>
      )}
    </div>
  );
}