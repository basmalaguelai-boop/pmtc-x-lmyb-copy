import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { LEGAL_SECTIONS } from "@/lib/legalContent";

// Modale légale partagée — affiche la section demandée (privacy | security | terms).
export default function LegalModal({ section, onClose }) {
  const sec = section ? LEGAL_SECTIONS[section] : null;
  const Icon = sec?.icon;
  return (
    <AnimatePresence>
      {sec && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-card rounded-2xl shadow-2xl border border-border max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                {Icon && <Icon className="w-5 h-5 text-primary" />}
                <h3 className="font-heading font-bold text-base text-foreground">{sec.title}</h3>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors" aria-label="Fermer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 overflow-y-auto text-sm text-muted-foreground font-body whitespace-pre-line leading-relaxed">
              {sec.body}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}