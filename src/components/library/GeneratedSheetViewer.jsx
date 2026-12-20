import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X, FileText, Loader2, Download, Save, BookOpen, Bot } from "lucide-react";
import { renderFicheHtml, ficheToWordHtml } from "@/lib/sheetTemplate";
import { saveSheet } from "@/lib/sheetGeneration";
import { base44 } from "@/api/base44Client";
import { exportElementToPdf } from "@/lib/exportToPdf";
import FicheDynamique from "@/components/library/fiche/FicheDynamique";
import FlashcardsViewer from "@/components/library/FlashcardsViewer";
import { toast } from "sonner";

export default function GeneratedSheetViewer({ card, data, loading, onClose, onSaved, activeTab = "fiche", onTabChange, hasModel = false }) {
  const navigate = useNavigate();
  const [flashcards, setFlashcards] = useState(null);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [generatingFC, setGeneratingFC] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const sheetRef = useRef(null);

  async function handleFlashcards() {
    if (!data) return;
    saveSheet(card, data); // PRIORITY: auto-save before opening flashcards
    setGeneratingFC(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un expert pédagogique. Analyse cette fiche de révision sur "${card.chapter}" (${card.subject}, ${card.level}) et génère 12 flashcards.
Données de la fiche : ${JSON.stringify(data).slice(0, 3000)}
Chaque carte doit avoir une question précise au recto (front) et une réponse concise au verso (back). Couvre les concepts clés, définitions et formules. Ajoute une courte catégorie.`,
        response_json_schema: {
          type: "object",
          properties: {
            cards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  front: { type: "string" },
                  back: { type: "string" },
                  category: { type: "string" },
                },
              },
            },
          },
        },
      });
      if (result?.cards?.length) {
        setFlashcards(result.cards);
        setShowFlashcards(true);
      } else {
        toast.error("Impossible de générer les flashcards");
      }
    } catch {
      toast.error("Erreur lors de la génération des flashcards");
    }
    setGeneratingFC(false);
  }

  function handleAskTutor() {
    if (!data) return;
    saveSheet(card, data); // auto-save before navigating to tutor
    sessionStorage.setItem("tutor_chapter", JSON.stringify({
      subject: card.subject,
      level: card.level,
      chapter: card.chapter,
      // Fiche complète : le tuteur doit disposer de tout le contenu, pas d'un extrait.
      sheetContext: JSON.stringify(data),
    }));
    onClose();
    navigate("/tutor");
  }

  function handleSave() {
    if (!data) return;
    saveSheet(card, data);
    toast.success("Fiche sauvegardée dans ta Bibliothèque ! ✅");
    onSaved?.();
  }

  async function handleExportPdf() {
    const el = sheetRef.current;
    if (!el) return;
    setExportingPdf(true);
    try {
      await exportElementToPdf(el, `Fiche_${card.chapter.replace(/\s/g, "_")}.pdf`);
      toast.success("PDF téléchargé ! 📄");
    } catch {
      toast.error("Erreur lors de l'export PDF");
    }
    setExportingPdf(false);
  }

  function handleExportWord() {
    if (!data) return;
    try {
      const wordHtml = ficheToWordHtml(data, card);
      const blob = new Blob(["\ufeff" + wordHtml], { type: "application/msword" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Fiche_${card.chapter.replace(/\s/g, "_")}.doc`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast.success("Document Word téléchargé ! Ouvre-le dans Word ou Google Docs 📝");
    } catch (e) {
      console.error(e);
      toast.error("Erreur lors de l'export Word");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col"
        style={{ maxHeight: "92vh", pointerEvents: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-gradient-to-r from-violet-600 to-indigo-600">
          <div className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5" />
            <div>
              <p className="font-heading font-bold text-sm">{card.chapter}</p>
              <p className="text-[10px] text-white/70">{card.subject} · {card.level} · Fiche générée par IA</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Tab switcher — Modèle vs Fiche complète */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/20">
              {hasModel && (
                <button onClick={() => onTabChange?.("modele")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === "modele" ? "bg-white text-amber-700 shadow-sm" : "text-white/80 hover:text-white"}`}>📋 Modèle</button>
              )}
              <button onClick={() => onTabChange?.("fiche")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === "fiche" ? "bg-white text-violet-700 shadow-sm" : "text-white/80 hover:text-white"}`}>✨ Fiche complète</button>
            </div>
            <button
              onClick={handleFlashcards}
              disabled={loading || !data || generatingFC}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-50"
              title="Générer des flashcards depuis cette fiche"
            >
              {generatingFC ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />} 🃏 Flashcards
            </button>
            <button
              onClick={handleAskTutor}
              disabled={loading || !data}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-50"
              title="Demander une explication au Tuteur IA"
            >
              <Bot className="w-3.5 h-3.5" /> 💬 Tutor
            </button>
            <button
              onClick={handleSave}
              disabled={loading || !data}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-50"
              title="Sauvegarder dans ma Bibliothèque"
            >
              <Save className="w-3.5 h-3.5" /> Sauvegarder
            </button>
            <button
              onClick={handleExportPdf}
              disabled={loading || !data || exportingPdf}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-50"
              title="Télécharger en PDF"
            >
              {exportingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PDF
            </button>
            <button
              onClick={handleExportWord}
              disabled={loading || !data}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-50"
              title="Télécharger en Word / Google Docs"
            >
              <FileText className="w-3.5 h-3.5" /> Word
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content — annotated sheet (highlighter, sticky notes, stickers) */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
              <p className="text-sm font-bold text-slate-600">Génération de la fiche en cours…</p>
              <p className="text-xs text-slate-400">Tu peux fermer cette fenêtre et continuer à naviguer !</p>
            </div>
          ) : (
            <div ref={sheetRef} className="flex-1 min-h-0 overflow-auto">
              {data ? <FicheDynamique card={card} data={data} onSave={(d) => { saveSheet(card, d); toast.success("Fiche sauvegardée ! ✅"); onSaved?.(); }} /> : null}
            </div>
          )}
        </div>
      </motion.div>

      {showFlashcards && flashcards && (
        <FlashcardsViewer
          cards={flashcards}
          title={card.chapter}
          onClose={() => setShowFlashcards(false)}
          onRegenerate={handleFlashcards}
          generating={generatingFC}
        />
      )}
    </motion.div>
  );
}