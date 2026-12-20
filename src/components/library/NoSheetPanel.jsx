import { motion } from "framer-motion";
import { Bot, X, Sparkles, FileText, Download } from "lucide-react";
import { getChapterFile, getChapterFiles } from "@/lib/chapterFiles";
import { getSavedSheet } from "@/lib/sheetGeneration";
import { toast } from "sonner";

function esc(s) {
  return (s == null ? "" : String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function blankTemplateHtml(card) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Modèle de Fiche — ${esc(card.chapter)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 20px; color: #333; }
  h1 { text-align: center; color: #6D28D9; font-size: 22px; margin-bottom: 4px; }
  .sub { text-align: center; color: #999; font-size: 11px; margin-bottom: 18px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #7C3AED; color: white; padding: 10px; text-align: left; font-size: 13px; }
  td { padding: 10px; border: 1px solid #E5E7EB; font-size: 13px; vertical-align: top; }
  td.label { background: #F9FAFB; font-weight: 700; width: 28%; }
  .ln { border-bottom: 1px solid #eee; height: 24px; margin-bottom: 4px; }
</style>
</head>
<body>
  <h1>Modèle de Fiche de Révision</h1>
  <p class="sub">Prête-moi ton Cerveau — À compléter</p>
  <table>
    <tr><th colspan="2">📋 Informations</th></tr>
    <tr><td class="label">Matière</td><td>${esc(card.subject)}</td></tr>
    <tr><td class="label">Niveau</td><td>${esc(card.level)}</td></tr>
    <tr><td class="label">Chapitre</td><td>${esc(card.chapter)}</td></tr>
  </table>
  <table>
    <tr><th colspan="2">📌 Compétences</th></tr>
    <tr><td colspan="2">${Array(3).fill('<div class="ln"></div>').join("")}</td></tr>
  </table>
  <table>
    <tr><th colspan="2">📚 Définitions & Règles</th></tr>
    <tr><td colspan="2">${Array(6).fill('<div class="ln"></div>').join("")}</td></tr>
  </table>
  <table>
    <tr><th colspan="2">📋 Méthode / Questions Types</th></tr>
    <tr><td colspan="2">${Array(5).fill('<div class="ln"></div>').join("")}</td></tr>
  </table>
  <table>
    <tr><th colspan="2">🖼️ Schéma Visuel</th></tr>
    <tr><td colspan="2">${Array(4).fill('<div class="ln"></div>').join("")}</td></tr>
  </table>
  <table>
    <tr><th colspan="2">⚠️ Erreurs à éviter</th></tr>
    <tr><td colspan="2">${Array(3).fill('<div class="ln"></div>').join("")}</td></tr>
  </table>
</body>
</html>`;
}

export default function NoSheetPanel({ card, onClose, onTutor, onGenerate }) {
  const realPdfUrl = getChapterFile(card.subject, card.level, card.chapter);
  const hasRealPdf = !!realPdfUrl;
  const extraFiles = getChapterFiles(card.subject, card.level, card.chapter).slice(1);
  const hasSavedSheet = !!getSavedSheet(card);

  function handleDownloadTemplate() {
    if (hasRealPdf) {
      // Real PDF — opened via <a> tag below, this is a fallback
      window.open(realPdfUrl, "_blank");
      return;
    }
    // No real PDF → open blank template in a new tab
    const blob = new Blob([blankTemplateHtml(card)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast.success("Modèle ouvert dans un nouvel onglet 📄");
  }

  function handleAutoGenerate() {
    onClose();
    onGenerate?.(card);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition">
          <X className="w-5 h-5" />
        </button>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-4xl shadow-lg mx-auto mb-5"
        >
          🧠
        </motion.div>

        <h2 className="font-heading font-bold text-lg text-gray-800 mb-1">{card.chapter}</h2>
        <p className="text-xs text-gray-400 font-body mb-5">{card.subject} · {card.level}</p>

        <p className="text-sm text-gray-600 font-body mb-6 leading-relaxed">
          {hasRealPdf
            ? "Un PDF officiel existe pour ce chapitre. Tu peux le consulter directement, générer une fiche enrichie par IA, ou l'explorer avec le Tuteur."
            : "Pas encore de fiche pour ce chapitre. Génère automatiquement une fiche complète par IA, télécharge un modèle vierge, ou construis-la avec le Tuteur."}
        </p>

        <div className="space-y-3">
          {/* Generate automatically */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAutoGenerate}
            className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-white font-bold text-sm shadow-lg transition"
            style={{ background: "linear-gradient(135deg, #059669, #10B981)" }}
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <p>Générer Automatiquement</p>
              <p className="text-xs font-normal opacity-80">En arrière-plan — tu peux naviguer librement</p>
            </div>
          </motion.button>

          {/* Download / View PDF — ALWAYS visible. Direct <a> when real PDF exists */}
          {hasRealPdf ? (
            <a
              href={realPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-lg transition hover:scale-[1.02]"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-left flex-1">
                <p>📄 Télécharger le Modèle PDF d'origine</p>
                <p className="text-xs font-normal opacity-80">Fichier PDF officiel fourni</p>
              </div>
            </a>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownloadTemplate}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-lg transition"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="text-left flex-1">
                <p>📄 Télécharger le Modèle PDF</p>
                <p className="text-xs font-normal opacity-80">Fiche vierge à compléter</p>
              </div>
            </motion.button>
          )}

          {extraFiles.map((url, i) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-3 px-5 py-3 rounded-2xl bg-amber-50 text-amber-700 font-bold text-sm border border-amber-200 transition hover:bg-amber-100"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span className="text-left flex-1">Document {i + 2} de ce chapitre</span>
            </a>
          ))}

          {/* Tutor */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onTutor(card)}
            className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-bold text-sm shadow-lg transition"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="text-left flex-1">
              <p>Débloquer avec le Tuteur IA</p>
              <p className="text-xs font-normal opacity-80">Construis la fiche pas à pas</p>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}