import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Loader2, Sparkles, X } from "lucide-react";
import DiagramPanel from "@/components/tutor/DiagramPanel";
import NodeVisualBlock from "@/components/tutor/node/NodeVisualBlock";

// Panneau de détails d'un nœud : le complément de l'explication reste ici,
// jamais en long paragraphe sur la carte.
function renderInlineBold(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function MindMapExplorerPanel({ node, onClose, cache, courseText, accent = "#C08FE0", onDeepen }) {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState(null);

  useEffect(() => {
    if (!node) return;
    if (node.description || node.formula || node.example || node.bullets?.length || node.block) {
      const direct = {
        summary: node.description || node.label,
        bullets: node.bullets || [],
        formula: node.formula || null,
        example: node.example || null,
      };
      setContent(direct);
      cache.current[node.id] = direct;
      setLoading(false);
      return;
    }
    if (cache.current[node.id]) { setContent(cache.current[node.id]); setLoading(false); return; }
    expand(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id]);

  async function expand(regenerate) {
    if (!node) return;
    setLoading(true);
    setContent(null);
    const courseContext = courseText ? `\n\nCONTEXTE DU COURS DE L'ÉLÈVE (utilise CES données en priorité) :\n${courseText.slice(0, 4000)}\n` : "";
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: regenerate
        ? `Tu es Georgie. L'élève n'a pas compris "${node.label}" (type: ${node.type}).${courseContext}\n\nREFORMULE avec des mots plus simples et des analogies du quotidien. Donne la vraie définition, formule ou explication de "${node.label}". Réponds uniquement en JSON :`
        : `Tu es Georgie. L'élève clique sur "${node.label}" (type: ${node.type}) dans la carte mentale.${courseContext}\n\nGénère la fiche pédagogique de "${node.label}" : définition précise, formule exacte si applicable, exemple concret. Réponds uniquement en JSON :`,
      response_json_schema: {
        type: "object",
        required: ["summary", "bullets", "example"],
        properties: {
          summary: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
          formula: { type: ["string", "null"] },
          example: { type: "string" },
        },
      },
    });
    setContent(result);
    cache.current[node.id] = result;
    setLoading(false);
  }

  if (!node) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.25 }}
      className="absolute top-4 right-4 z-40 w-[340px] max-w-[calc(100%-24px)] bg-white rounded-3xl shadow-2xl border overflow-hidden"
      style={{ borderColor: `${accent}55` }}
    >
      <div className="flex items-start gap-2 px-4 py-3" style={{ background: `${accent}14` }}>
        <div className="mr-auto">
          <p className="text-[9px] font-bold tracking-[0.14em] uppercase" style={{ color: accent }}>Détails</p>
          <p className="font-heading font-semibold text-sm text-[#3B3350] leading-snug mt-0.5">{node.label}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 transition" aria-label="Fermer">
          <X className="w-4 h-4 text-[#6B6480]" />
        </button>
      </div>

      <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8" style={{ color: accent }}>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm font-body text-[#6B6480]">Georgie développe cette idée…</span>
          </div>
        ) : content ? (
          <>
            {content.summary && (
              <p className="text-[13px] text-[#3B3350] font-body leading-relaxed">{renderInlineBold(content.summary)}</p>
            )}
            {content.bullets?.length > 0 && (
              <ul className="space-y-1.5">
                {content.bullets.map((b, i) => (
                  <li key={i} className="text-[12.5px] text-[#4A455E] font-body leading-snug flex gap-2">
                    <span style={{ color: accent }} className="font-bold">•</span>
                    <span>{renderInlineBold(b)}</span>
                  </li>
                ))}
              </ul>
            )}
            {content.formula && (
              <div className="rounded-xl px-3 py-2" style={{ background: "#F5F3FF", border: "1px solid #E3DCF7" }}>
                <p className="text-[10px] font-bold text-[#6B5A9E] mb-1 uppercase tracking-wide">Formule</p>
                <p className="text-[13px] text-[#33295C] font-code">{content.formula}</p>
              </div>
            )}
            {content.example && (
              <div className="rounded-xl px-3 py-2" style={{ background: "#FFF7EC", border: "1px solid #F3E2C7" }}>
                <p className="text-[10px] font-bold text-[#8A6320] mb-1 uppercase tracking-wide">Exemple</p>
                <p className="text-[12.5px] text-[#6A4E1B] font-body leading-snug">{renderInlineBold(content.example)}</p>
              </div>
            )}
            {node.block && (
              <div className="rounded-xl border px-2.5 py-2" style={{ borderColor: `${accent}44`, background: "#FFFFFF" }}>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: accent }}>Visuel associé</p>
                <NodeVisualBlock block={node.block} accent={accent} nodeId={node.id} size="large" />
              </div>
            )}
            <DiagramPanel concept={node.label} type={node.type} compact />
            {onDeepen && (
              <button
                onClick={onDeepen}
                className="w-full py-2 rounded-xl text-xs font-semibold text-white transition hover:brightness-[1.05] flex items-center justify-center gap-1.5"
                style={{ background: accent }}
              >
                <Sparkles className="w-3.5 h-3.5" /> Approfondir avec le tuteur
              </button>
            )}
            <button
              onClick={() => expand(true)}
              className="w-full py-2 rounded-xl text-xs font-semibold transition hover:brightness-[0.98]"
              style={{ background: `${accent}1A`, border: `1px solid ${accent}55`, color: accent }}
            >
              Reformuler plus simplement
            </button>
          </>
        ) : null}
      </div>
    </motion.div>
  );
}