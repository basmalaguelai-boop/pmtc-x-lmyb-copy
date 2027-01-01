import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import SciBlock from "@/components/tutor/blocks/SciBlock";
import { BLOCK_REGISTRY } from "@/components/tutor/blocks/registry";
import { VisualVariantContext } from "@/components/tutor/blocks/visualVariant";

// Largeur de référence du bloc : c'est la mise en page du Tableau. La carte
// mentale n'écrase jamais le dessin — elle en montre un aperçu à l'échelle.
const BASE_WIDTH = 300;
const PREVIEW_HEIGHT = 148;
const MIN_SCALE = 0.34;
const MAX_SCALE = 0.75;
const MIN_BIG_ZOOM = 0.5;
const MAX_BIG_ZOOM = 2;

// Seuls les blocs réellement compacts restent lisibles dans un nœud étroit.
const INLINE_TYPES = new Set(["delta", "eli5_animation"]);

function Ctrl({ onClick, title, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClick(); }}
      onPointerDown={(e) => e.stopPropagation()}
      className="w-6 h-6 rounded-md bg-white border border-[#E2D9F3] text-[#6D28D9] flex items-center justify-center hover:bg-[#F5F0FF] transition"
    >
      {children}
    </button>
  );
}

/**
 * NodeVisualBlock — bloc visuel (schéma vectoriel, tableau, courbe, KaTeX)
 * attaché à UNE branche de la carte mentale.
 *  - Vue carte : aperçu compact à l'échelle, sans cadre de diapositive, sans
 *    titre répété, sans commande de présentation. Un clic ouvre la vue agrandie.
 *  - Vue agrandie : le MÊME bloc, rendu comme dans le Tableau (zoom, export).
 * Les paramètres du bloc sont identiques dans l'aperçu et dans la vue agrandie.
 * Tous les événements sont stoppés : ni le glissement du nœud, ni le zoom du
 * canevas ne sont déclenchés par une manipulation du bloc.
 */
export default function NodeVisualBlock({ block, accent = "#7C3AED", nodeId = "", size = "preview", onAnswer }) {
  const [scale, setScale] = useState(0.66);
  const [bigZoom, setBigZoom] = useState(1);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const label = BLOCK_REGISTRY[block?.type]?.label || "Schéma";
  // « large » : le schéma est le support principal, il est rendu à taille réelle
  // (aucun écrasement, aucune coupure) et le nœud grandit pour l'accueillir.
  const large = size === "large";
  const inline = INLINE_TYPES.has(block?.type) || large;

  // En aperçu, l'échelle suit la largeur réelle du nœud ; en grand, échelle 1.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (large) { setScale(1); return; }
    if (inline) return;
    const update = () => {
      const w = el.clientWidth || BASE_WIDTH;
      setScale(Math.max(MIN_SCALE, Math.min(MAX_SCALE, w / BASE_WIDTH)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inline, large, block?.type]);

  const stop = (e) => e.stopPropagation();

  return (
    <div
      data-mm-visual="1"
      data-mm-block-node={nodeId || undefined}
      onPointerDown={stop}
      onClick={stop}
      onDoubleClick={stop}
      onWheel={stop}
      className="w-full rounded-xl border bg-white overflow-hidden"
      style={{ borderColor: `${accent}55`, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}
    >
      <div className="flex items-center gap-1 px-2 py-1" style={{ background: `${accent}14` }}>
        <span className="text-[8px] font-bold uppercase tracking-wider mr-auto truncate" style={{ color: accent }}>
          {label}
        </span>
        <Ctrl title="Ouvrir le schéma en grand" onClick={() => setOpen(true)}>
          <Maximize2 className="w-3 h-3" />
        </Ctrl>
      </div>

      {inline ? (
        <div ref={boxRef} className="px-1 pb-1">
          <div style={{ zoom: scale, transformOrigin: "0 0" }}>
            <VisualVariantContext.Provider value="map">
              <SciBlock block={block} onAnswer={onAnswer} />
            </VisualVariantContext.Provider>
          </div>
        </div>
      ) : (
        <div ref={boxRef}>
          <button
            type="button"
            onClick={() => setOpen(true)}
            title="Voir en grand"
            className="relative block w-full overflow-hidden"
            style={{ height: PREVIEW_HEIGHT, background: "#FFFFFF" }}
          >
            <span className="absolute left-0 top-0" style={{ width: BASE_WIDTH, zoom: scale, transformOrigin: "0 0", pointerEvents: "none" }}>
              <VisualVariantContext.Provider value="map">
                <SciBlock block={block} onAnswer={onAnswer} />
              </VisualVariantContext.Provider>
            </span>
            <span
              className="absolute inset-x-0 bottom-0 h-10"
              style={{ background: "linear-gradient(to top, #FFFFFF 25%, rgba(255,255,255,0))" }}
            />
          </button>
          <div className="px-2 py-1 text-[9px] font-bold text-center" style={{ color: accent, background: `${accent}0F` }}>
            Voir en grand
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl w-[94vw] p-0 overflow-hidden">
          <DialogTitle className="sr-only">{label}</DialogTitle>
          <div className="flex items-center gap-1.5 px-3 py-2 border-b" style={{ background: "#F5F3FF" }}>
            <p className="text-xs font-bold text-[#2A1F45] mr-auto">{label}</p>
            <Ctrl title="Réduire" onClick={() => setBigZoom((z) => Math.max(MIN_BIG_ZOOM, +(z - 0.15).toFixed(2)))}>
              <Minus className="w-3 h-3" />
            </Ctrl>
            <Ctrl title="Agrandir" onClick={() => setBigZoom((z) => Math.min(MAX_BIG_ZOOM, +(z + 0.15).toFixed(2)))}>
              <Plus className="w-3 h-3" />
            </Ctrl>
            <Ctrl title="Taille d'origine" onClick={() => setBigZoom(1)}>
              <RotateCcw className="w-2.5 h-2.5" />
            </Ctrl>
          </div>
          <div className="overflow-auto p-3" style={{ maxHeight: "78vh" }}>
            <div style={{ zoom: bigZoom, minWidth: 520 }}>
              <VisualVariantContext.Provider value="board">
                <SciBlock block={block} onAnswer={onAnswer} />
              </VisualVariantContext.Provider>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}