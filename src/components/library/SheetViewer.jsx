import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, X, PenLine, Layers, Volume2, Loader2, MousePointerClick } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function SheetViewer({ file, onClose, onAnnotate, onFlashcards }) {
  const files = file.files?.length ? file.files : [file.url];
  const [activeDoc, setActiveDoc] = useState(0);
  const currentUrl = files[activeDoc] || file.url;
  const docLabel = (url, i) => (/\.(jpe?g|png|webp|gif|heic)$/i.test(url) ? "Photo" : `Doc ${i + 1}`);
  const [toolsRevealed, setToolsRevealed] = useState(false);
  const [generatingAudio, setGeneratingAudio] = useState(false);

  async function handleAudio() {
    setGeneratingAudio(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Résume en 3-4 phrases claires et concrètes le chapitre "${file.title}" (${file.card?.subject}, niveau ${file.card?.level}). Donne les points essentiels à retenir pour réviser.`,
        response_json_schema: {
          type: "object",
          properties: { summary: { type: "string" } },
        },
      });
      const summary = result?.summary || `Fiche de révision sur ${file.title}.`;
      const utterance = new SpeechSynthesisUtterance(summary);
      utterance.lang = "fr-FR";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      toast.success("Lecture audio démarrée 🔊");
    } catch (e) {
      toast.error("Impossible de générer l'audio");
    }
    setGeneratingAudio(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-lg">📄</div>
            <div>
              <p className="font-bold text-gray-800 text-base leading-tight">{file.title}</p>
              {files.length > 1 && (
                <div className="flex items-center gap-1.5 mt-1.5">
                  {files.map((url, i) => (
                    <button
                      key={url}
                      onClick={() => setActiveDoc(i)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        i === activeDoc ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {docLabel(url, i)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-600 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Plein écran
            </a>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PDF + contextual tools */}
        <div className="flex-1 relative overflow-hidden">
          <iframe
            key={currentUrl}
            src={currentUrl}
            className="w-full h-full"
            title={file.title}
          />

          {/* Click-to-reveal overlay (tools hidden by default) */}
          <AnimatePresence>
            {!toolsRevealed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setToolsRevealed(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/95 text-violet-700 text-sm font-bold shadow-xl"
                >
                  <MousePointerClick className="w-4 h-4" /> Afficher les outils
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tools menu (revealed on click) */}
          <AnimatePresence>
            {toolsRevealed && (
              <motion.div
                initial={{ y: 60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 60, opacity: 0 }}
                className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent"
              >
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onAnnotate(file.card, currentUrl)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white text-sm font-bold shadow-lg"
                  >
                    <PenLine className="w-4 h-4" /> Annoter
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onFlashcards(file.card, currentUrl)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-lg"
                  >
                    <Layers className="w-4 h-4" /> Flashcards
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAudio}
                    disabled={generatingAudio}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold shadow-lg disabled:opacity-60"
                  >
                    {generatingAudio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />} Audio
                  </motion.button>
                  <button
                    onClick={() => setToolsRevealed(false)}
                    className="flex items-center gap-1 px-3 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition"
                  >
                    Masquer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}