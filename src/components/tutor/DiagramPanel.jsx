import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ImageIcon, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Generates and displays a rich AI-generated educational diagram image
 * for a given concept/topic using the GenerateImage integration.
 */
export default function DiagramPanel({ concept, type, subject, level, compact = false }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (concept) generate();
  }, [concept]);

  async function generate() {
    setLoading(true);
    setError(null);
    setImageUrl(null);
    try {
      const subjectHint = subject ? ` Subject: ${subject}.` : "";
      const levelHint = level ? ` Student level: ${level}.` : "";
      const prompt = buildDiagramPrompt(concept, type, subjectHint, levelHint);
      const res = await base44.integrations.Core.GenerateImage({ prompt });
      setImageUrl(res?.url || null);
    } catch {
      setError("Impossible de générer le diagramme.");
    }
    setLoading(false);
  }

  return (
    <div className={compact ? "w-full" : "w-full rounded-2xl overflow-hidden border border-violet-100 bg-white shadow-lg"}>
      {!compact && (
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-white" />
            <p className="text-white font-heading font-bold text-sm">Diagramme IA — {concept}</p>
          </div>
          {!loading && (
            <button onClick={generate} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition" title="Régénérer">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className={compact ? "" : "p-3"}>
        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 bg-gradient-to-br from-violet-50 to-indigo-50 rounded-xl">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
              <Loader2 className="w-8 h-8 text-violet-500" />
            </motion.div>
            <p className="text-sm font-body text-violet-600">Génération du diagramme éducatif…</p>
            <p className="text-xs text-violet-400 font-body">Illustration professionnelle en cours ✨</p>
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center gap-3 py-8 bg-rose-50 rounded-xl">
            <p className="text-sm text-rose-600 font-body">{error}</p>
            <button onClick={generate} className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition">
              Réessayer
            </button>
          </div>
        )}

        {imageUrl && !loading && (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            <img src={imageUrl} alt={`Diagramme éducatif : ${concept}`}
              className="w-full rounded-xl object-cover shadow-md" style={{ maxHeight: compact ? 300 : 400 }} />
            {!compact && (
              <p className="text-xs text-slate-400 text-center mt-2 font-body italic">
                Diagramme généré par IA pour « {concept} »
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function buildDiagramPrompt(concept, type, subjectHint, levelHint) {
  const style = "Clean minimal academic educational diagram, lots of whitespace, soft pastel palette (lavender, sky blue, mint, warm amber), clear legible sans-serif typography, simple labeled cards with breathing space, no clutter, no overlapping text, generous spacing, no watermark, high quality, suitable for students";
  const frenchDirective = " STRICT LANGUAGE RULE: All labels, text, diagram annotations, legends, titles and descriptions MUST be generated strictly in French (français). Zero English allowed anywhere in the image.";

  const typePrompts = {
    formula:     `Mathematical formula visual explainer for "${concept}": show the formula with annotated components, color-coded variables, worked example, geometric diagram if applicable. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    definition:  `Educational concept map for "${concept}": central concept in large text surrounded by key properties, examples, related terms with icons and arrows. Color-coded sections. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    example:     `Illustrated real-world example diagram showing "${concept}": step-by-step visual walkthrough with numbered steps, icons, annotations. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    application: `Educational infographic showing real-world applications of "${concept}": multiple use cases with icons, illustrations, brief labels. Professional design. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    concept:     `Richly illustrated educational mind map for "${concept}": central concept with branches showing subtopics, definitions, examples, visual icons. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    topic:       `Comprehensive educational overview infographic for "${concept}": key sections, timeline or structure if relevant, key facts, icons, colorful sections. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
    question:    `Educational diagram exploring the question "${concept}": show possible answers, explanations, visual comparisons. ${style}.${subjectHint}${levelHint}${frenchDirective}`,
  };

  return typePrompts[type] || `Visually rich educational infographic about "${concept}" with illustrations, labels, color-coded sections, icons, professional educational design for students. ${subjectHint}${levelHint}${frenchDirective}`;
}