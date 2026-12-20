import { useState, useRef } from "react";
import { Minus, Plus, RotateCcw, Download, FileDown, Loader2 } from "lucide-react";
import { downloadSchemaPng, downloadSchemaPdf } from "@/lib/svgExport";
import { useVisualVariant } from "./visualVariant";

// Carte graphique d'un schéma : le dessin SVG (zoomable) + export PNG / PDF.
// Dans la carte mentale ("map"), la barre de commandes de présentation est
// retirée : le dessin s'adapte à la largeur du nœud, sans cadre de diapositive.
export default function SchemaFrame({ viewBox, title, fileName = "schema", children }) {
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(null);
  const svgRef = useRef(null);
  const variant = useVisualVariant();

  const exportAs = async (kind) => {
    if (!svgRef.current || busy) return;
    setBusy(kind);
    try {
      if (kind === "png") await downloadSchemaPng(svgRef.current, fileName);
      else await downloadSchemaPdf(svgRef.current, fileName);
    } finally {
      setBusy(null);
    }
  };

  const btn = "w-6 h-6 rounded-md flex items-center justify-center transition hover:bg-white";

  if (variant === "map") {
    return (
      <div className="overflow-hidden bg-white">
        <svg
          ref={svgRef}
          viewBox={viewBox}
          className="block w-full h-auto"
          role="img"
          aria-label={title || "Schéma scientifique"}
        >
          {children}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="rounded-xl overflow-auto merci-scroll" style={{ background: "#FFFFFF", maxHeight: 460 }}>
        <svg
          ref={svgRef}
          viewBox={viewBox}
          className="block h-auto"
          style={{ width: `${zoom * 100}%`, minWidth: 280 }}
          role="img"
          aria-label={title || "Schéma scientifique"}
        >
          {children}
        </svg>
      </div>

      <div className="flex items-center justify-end gap-1 mt-1.5">
        <div className="flex items-center gap-0.5 rounded-lg px-1 py-0.5" style={{ background: "#F5F3FF" }}>
          <button type="button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} className={btn} title="Réduire" aria-label="Réduire">
            <Minus className="w-3.5 h-3.5" style={{ color: "#7C3AED" }} />
          </button>
          <span className="text-[10px] font-bold w-9 text-center" style={{ color: "#7C3AED" }}>{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))} className={btn} title="Agrandir" aria-label="Agrandir">
            <Plus className="w-3.5 h-3.5" style={{ color: "#7C3AED" }} />
          </button>
          <button type="button" onClick={() => setZoom(1)} className={btn} title="Taille d'origine" aria-label="Taille d'origine">
            <RotateCcw className="w-3.5 h-3.5" style={{ color: "#7C3AED" }} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => exportAs("pdf")}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition hover:scale-[1.03]"
          style={{ background: "#7C3AED", color: "#FFFFFF" }}
        >
          {busy === "pdf" ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileDown className="w-3 h-3" />} PDF
        </button>
        <button
          type="button"
          onClick={() => exportAs("png")}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition hover:scale-[1.03]"
          style={{ background: "#EDE9FE", color: "#6D28D9" }}
        >
          {busy === "png" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />} PNG
        </button>
      </div>
    </div>
  );
}