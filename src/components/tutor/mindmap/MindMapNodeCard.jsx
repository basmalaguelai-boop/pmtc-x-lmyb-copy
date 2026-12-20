import { useState } from "react";
import { Check, ChevronDown, ChevronRight, Crosshair, Maximize2, Minimize2, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import MarkdownMath from "@/components/tutor/MarkdownMath";
import NodeVisualBlock from "@/components/tutor/node/NodeVisualBlock";
import { formulaOf, typeLabel } from "./mindmapTheme";
import { NODE_STATES, nodeStateOf } from "./mindmapState";
import { iconForNode } from "@/lib/mindmapIcons";

function IconBtn({ title, onClick, children, tone = "#6B6480", bg = "#FFFFFF" }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClick?.(); }}
      onPointerDown={(e) => e.stopPropagation()}
      className="w-6 h-6 rounded-full flex items-center justify-center border transition hover:scale-105"
      style={{ background: bg, borderColor: "#E7E0F0", color: tone }}
    >
      {children}
    </button>
  );
}

/**
 * Une carte de la carte mentale : sujet central, branche ou sous-branche.
 * La largeur vient du moteur de disposition (jamais écrasée par le zoom) et la
 * hauteur réelle est mesurée pour réserver la bonne place aux voisins.
 */
export default function MindMapNodeCard({
  node,
  depth,
  theme,
  width,
  x,
  y,
  active = false,
  highlighted = false,
  speaking = false,
  highlightParent = false,
  subject = "",
  chapter = "",
  deepening = false,
  mark = null,
  onMark,
  revealed = true,
  editingAllowed = true,
  childCount = 0,
  collapsed = false,
  visualExpanded = true,
  onToggleCollapse,
  onToggleVisual,
  onFocusBranch,
  onAddChild,
  onDelete,
  onEditLabel,
  onExplore,
  onDeepen,
  onBlockAnswer,
  measureRef,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const data = node.data || {};
  const label = data.label || "";
  const isTopic = depth === 0;
  const isBranch = depth === 1;
  const description = data.description || "";
  const formula = formulaOf(node);
  const block = data.block || null;
  const hasMore = Boolean(data.example || data.bullets?.length || description.length > 150);
  const kind = typeLabel(node);
  // État pédagogique : annoncée, expliquée, comprise ou à retravailler.
  const state = nodeStateOf(node, mark);
  const stateMeta = NODE_STATES[state];
  // Pictogramme de la carte : la matière et le chapitre orientent le choix.
  const NodeIcon = iconForNode({ label, type: data.type, subject, chapter });

  function startEdit(e) {
    e.stopPropagation();
    if (!editingAllowed) return;
    setDraft(label);
    setEditing(true);
  }
  function commit() {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== label) onEditLabel?.(node.id, next);
  }

  const ring = highlighted
    ? `0 0 0 5px ${theme.accent}2E, 0 22px 44px -26px ${theme.accent}CC`
    : deepening
      ? `0 0 0 4px #C08FE055, 0 18px 40px -26px #A98FD0AA`
      : active
        ? `0 0 0 4px ${theme.accent}22, 0 18px 40px -28px ${theme.accent}AA`
        : highlightParent
          ? `0 0 0 2px ${theme.accent}2A`
          : null;

  const baseStyle = isTopic
    ? {
        background: "linear-gradient(140deg, #FFFFFF 0%, #FFFBFD 62%, #FDF3F8 100%)",
        border: `2px solid ${theme.accent}55`,
        borderRadius: 30,
        padding: "22px 24px 20px",
        boxShadow: ring || "0 20px 44px -28px rgba(120, 60, 110, 0.55)",
      }
    : isBranch
      ? {
          background: "#FFFFFF",
          border: "1px solid #F0E7F6",
          borderLeft: `6px solid ${theme.accent}`,
          borderRadius: 18,
          padding: "14px 16px",
          boxShadow: ring || "0 12px 30px -22px rgba(70, 40, 80, 0.55)",
        }
      : {
          background: "#FFFFFF",
          border: `1.5px solid ${theme.accent}3D`,
          borderRadius: depth >= 3 ? 14 : 16,
          padding: depth >= 3 ? "10px 12px" : "12px 14px",
          boxShadow: ring || "0 6px 18px -14px rgba(70, 40, 80, 0.5)",
        };

  // Une carte mise en avant reste BLANCHE : le fond rose soutenu rendait le
  // titre illisible. L'accent passe par le contour et l'anneau, jamais le fond.
  const cardStyle = highlighted
    ? { ...baseStyle, background: "#FFFFFF", border: `2px solid ${theme.accent}` }
    : baseStyle;

  return (
    <div
      ref={measureRef}
      data-node-id={node.id}
      className="group absolute select-none"
      style={{
        left: x,
        top: y,
        width,
        zIndex: deepening ? 40 : highlighted ? 35 : active ? 30 : 12,
        opacity: revealed ? 1 : 0,
        pointerEvents: revealed ? "auto" : "none",
        transition: "left 0.42s cubic-bezier(0.4, 0, 0.2, 1), top 0.42s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
      }}
    >
      {/* Repère de la voix : un halo doux autour de l'étape que le tuteur
          explique en ce moment. Il rend le lien voix ↔ carte évident sans
          jamais bouger la carte ni masquer le texte. */}
      {highlighted && speaking && (
        <span
          aria-hidden
          className="mm-voice-halo pointer-events-none absolute"
          style={{
            inset: -7,
            borderRadius: isTopic ? 36 : isBranch ? 24 : 22,
            border: `2px solid ${theme.accent}`,
          }}
        />
      )}

      {/* Actions — n'apparaissent qu'au survol, jamais sur la carte au repos */}
      {!editing && (
        <div className="absolute -top-3.5 right-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
          <IconBtn title="Ajouter une sous-branche" onClick={() => onAddChild?.(node.id, label)} tone={theme.accent}>
            <Plus className="w-3.5 h-3.5" />
          </IconBtn>
          <IconBtn title="Approfondir avec le tuteur" onClick={() => onDeepen?.(node)} tone={theme.accent}>
            <Sparkles className="w-3 h-3" />
          </IconBtn>
          {!isTopic && (
            <IconBtn title="Isoler cette branche" onClick={() => onFocusBranch?.(node.id)}>
              <Crosshair className="w-3 h-3" />
            </IconBtn>
          )}
          {!isTopic && (
            <IconBtn title="Supprimer" onClick={() => onDelete?.(node.id)} tone="#BE4B5E">
              <Trash2 className="w-3 h-3" />
            </IconBtn>
          )}
        </div>
      )}

      <div
        style={{ ...cardStyle, cursor: "pointer", transition: "box-shadow 0.25s ease" }}
        onClick={(e) => { e.stopPropagation(); if (!editing) onExplore?.(node); }}
        onDoubleClick={startEdit}
        title="Cliquer pour voir l'essentiel · double-clic pour renommer"
      >
        {/* Pictogramme du sujet central */}
        {isTopic && !editing && (
          <div className="mb-1 flex justify-center">
            <span
              className="flex items-center justify-center rounded-2xl"
              style={{
                width: 40,
                height: 40,
                background: `${theme.accent}12`,
                border: `1px solid ${theme.accent}33`,
                color: theme.accent,
              }}
            >
              <NodeIcon className="h-5 w-5" />
            </span>
          </div>
        )}

        {/* État pédagogique de l'idée, puis sa nature et l'étape en cours */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          style={{ justifyContent: isTopic ? "center" : "flex-start" }}
        >
          {isTopic ? (
            <span
              className="inline-block rounded-full font-body font-extrabold uppercase"
              style={{
                fontSize: 9.5,
                letterSpacing: "0.14em",
                color: theme.accent,
                background: `${theme.accent}14`,
                padding: "2px 8px",
              }}
            >
              Sujet de la séance
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 rounded-full font-body font-extrabold uppercase"
              style={{
                fontSize: 8.5,
                letterSpacing: "0.12em",
                color: stateMeta.color,
                background: stateMeta.bg,
                border: `1px solid ${stateMeta.border}`,
                padding: "2px 6px",
              }}
              title={stateMeta.hint}
            >
              <span className="inline-block rounded-full" style={{ width: 5, height: 5, background: stateMeta.color }} />
              {stateMeta.label}
            </span>
          )}
          {highlighted && (
            <span
              className="inline-block rounded-full font-body font-extrabold uppercase"
              style={{
                fontSize: 8.5,
                letterSpacing: "0.12em",
                color: theme.ink,
                background: `${theme.accent}22`,
                padding: "2px 6px",
              }}
            >
              Étape en cours
            </span>
          )}
          {kind && !isTopic && (
            <span
              className="font-body font-extrabold uppercase"
              style={{ fontSize: 8.5, letterSpacing: "0.12em", color: theme.accent }}
            >
              {kind}
            </span>
          )}
        </div>

        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commit(); }
              if (e.key === "Escape") setEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="w-full mt-1 rounded-md px-1 py-0.5 outline-none font-heading"
            style={{
              fontSize: isTopic ? 18 : isBranch ? 15.5 : 13.8,
              fontWeight: 600,
              color: theme.ink,
              background: `${theme.accent}14`,
              border: `1px solid ${theme.accent}66`,
            }}
          />
        ) : (
          <div className={isTopic ? "" : "flex items-start gap-2"} style={{ marginTop: isTopic ? 8 : 5 }}>
            {!isTopic && (
              <span
                className="flex shrink-0 items-center justify-center rounded-lg"
                style={{
                  width: isBranch ? 26 : 22,
                  height: isBranch ? 26 : 22,
                  marginTop: 1,
                  background: `${theme.accent}14`,
                  border: `1px solid ${theme.accent}2E`,
                  color: theme.accent,
                }}
              >
                <NodeIcon style={{ width: isBranch ? 14 : 12, height: isBranch ? 14 : 12 }} />
              </span>
            )}
            <p
              className="font-heading"
              style={{
                fontSize: isTopic ? 22 : isBranch ? 17 : depth >= 3 ? 14.8 : 15.8,
                fontWeight: isTopic ? 700 : 600,
                lineHeight: 1.3,
                color: theme.ink,
                margin: 0,
                minWidth: 0,
                textAlign: isTopic ? "center" : "left",
                letterSpacing: isTopic ? "-0.01em" : 0,
                overflowWrap: "break-word",
              }}
            >
              {label}
            </p>
          </div>
        )}

        {description && !editing && (
          <p
            className="font-body"
            style={{
              fontSize: isTopic ? 13 : isBranch ? 13.4 : 12.8,
              lineHeight: 1.6,
              color: isTopic ? "#5F4B5C" : "#514B66",
              marginTop: isTopic ? 9 : 6,
              paddingLeft: isTopic ? 0 : isBranch ? 34 : 30,
              textAlign: isTopic ? "center" : "left",
            }}
          >
            {description}
          </p>
        )}

        {formula && !editing && (
          <div
            className="mt-2 rounded-xl px-2.5 py-1.5"
            style={{ background: `${theme.accent}0F`, border: `1px solid ${theme.accent}2A` }}
          >
            <div style={{ fontSize: isBranch ? 12.5 : 12, color: theme.ink, lineHeight: 1.3 }}>
              <MarkdownMath content={formula} />
            </div>
          </div>
        )}

        {data.schema?.steps?.length > 0 && !editing && (
          <div
            className="mt-2 rounded-xl px-2.5 py-2"
            style={{ background: "#F7F4FB", border: "1px solid #E6DDF2" }}
          >
            <p
              className="font-body font-bold uppercase mb-1"
              style={{ fontSize: 8.5, letterSpacing: "0.1em", color: theme.accent }}
            >
              {data.schema.title || "Schéma"}
            </p>
            <ol className="space-y-0.5">
              {data.schema.steps.slice(0, 6).map((step, i) => (
                <li key={i} className="flex gap-1.5 font-body" style={{ fontSize: 10.8, lineHeight: 1.45, color: "#514A63" }}>
                  <span className="font-bold" style={{ color: theme.accent }}>{i + 1}.</span>
                  <span>{String(step).replace(/\*\*/g, "")}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {block && !editing && (
          <div className="mt-2.5">
            <div className="flex items-center gap-1 mb-1">
              <p
                className="font-body font-bold uppercase mr-auto"
                style={{ fontSize: 8.5, letterSpacing: "0.1em", color: theme.accent }}
              >
                {visualExpanded ? "Schéma développé" : "Schéma replié"}
              </p>
              <IconBtn
                title={visualExpanded ? "Replier le schéma" : "Rouvrir le schéma en grand"}
                onClick={() => onToggleVisual?.(node.id)}
                tone={theme.accent}
              >
                {visualExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              </IconBtn>
            </div>
            {visualExpanded ? (
              <NodeVisualBlock block={block} accent={theme.accent} nodeId={node.id} size="large" onAnswer={onBlockAnswer} />
            ) : (
              <NodeVisualBlock block={block} accent={theme.accent} nodeId={node.id} size="preview" onAnswer={onBlockAnswer} />
            )}
          </div>
        )}

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {hasMore && !editing && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onExplore?.(node); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="text-[10px] font-body font-semibold rounded-full px-2 py-0.5"
              style={{ background: `${theme.accent}16`, color: theme.accent }}
            >
              Détails
            </button>
          )}
          {!isTopic && !editing && onMark && (
            <span className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                title={state === "mastered" ? "Retirer « comprise »" : "Marquer comme comprise"}
                onClick={(e) => { e.stopPropagation(); onMark(node.id, "mastered"); }}
                onPointerDown={(e) => e.stopPropagation()}
                className="flex h-5 w-5 items-center justify-center rounded-full border"
                style={{
                  background: state === "mastered" ? NODE_STATES.mastered.bg : "#FFFFFF",
                  borderColor: state === "mastered" ? NODE_STATES.mastered.border : "#E7E0F0",
                  color: state === "mastered" ? NODE_STATES.mastered.color : "#6B6480",
                }}
              >
                <Check className="h-3 w-3" />
              </button>
              <button
                type="button"
                title={state === "to_review" ? "Retirer « à retravailler »" : "Marquer à retravailler"}
                onClick={(e) => { e.stopPropagation(); onMark(node.id, "to_review"); }}
                onPointerDown={(e) => e.stopPropagation()}
                className="flex h-5 w-5 items-center justify-center rounded-full border"
                style={{
                  background: state === "to_review" ? NODE_STATES.to_review.bg : "#FFFFFF",
                  borderColor: state === "to_review" ? NODE_STATES.to_review.border : "#E7E0F0",
                  color: state === "to_review" ? NODE_STATES.to_review.color : "#6B6480",
                }}
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </span>
          )}
          {childCount > 0 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleCollapse?.(node.id); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="ml-auto inline-flex items-center gap-1 text-[10px] font-body font-semibold rounded-full px-2 py-0.5 transition"
              style={{ background: collapsed ? `${theme.accent}22` : "#F4F1F8", color: collapsed ? theme.accent : "#6B6480" }}
              title={collapsed ? `Déplier (${childCount})` : "Replier cette branche"}
            >
              {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {collapsed ? `${childCount} replié${childCount > 1 ? "s" : ""}` : ""}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}