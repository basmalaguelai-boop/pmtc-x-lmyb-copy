import { motion, AnimatePresence } from "framer-motion";
import { Calculator, X } from "lucide-react";
import TI83Simulator from "@/components/calculatrice/TI83Simulator";

// Calculatrice flottante du tuteur : s'ouvre d'elle-même quand la question
// posée demande un calcul, et reste accessible via le bouton TI.
export default function TutorCalcPopup({ open, onOpenChange, chatOpen = false, enabled = true }) {
  const side = chatOpen ? "right-3 lg:right-[440px]" : "right-3";
  if (!enabled) return null;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="calc-pill"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => onOpenChange(true)}
            className={`fixed z-40 ${side} bottom-[200px] flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border-2 border-[#D3C5F3] text-[#7251b8] shadow-lg hover:border-[#A685E2] hover:bg-[#F8F5FF] transition`}
            title="Ouvrir la calculatrice TI"
          >
            <Calculator className="w-4 h-4" />
            <span className="text-xs font-bold font-body">TI</span>
          </motion.button>
        )}

        {open && (
          <motion.div
            key="calc-panel"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className={`fixed z-50 ${side} top-1/2 -translate-y-1/2 w-[336px] max-w-[calc(100vw-24px)] rounded-3xl bg-[#F2EDFC] border-2 border-[#D3C5F3] shadow-2xl overflow-hidden`}
          >
            <div className="flex items-center justify-between px-3 py-2 bg-white border-b-2 border-[#D3C5F3]">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#7C3AED] flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#2A1F45] font-heading leading-none">Calculatrice TI-83</p>
                  <p className="text-[10px] text-[#9575E8] font-body leading-tight">Pour ce calcul, sans quitter le tuteur</p>
                </div>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                className="w-7 h-7 rounded-xl bg-[#F5F0FF] text-[#7251b8] flex items-center justify-center hover:bg-[#DCD6F7] transition"
                title="Fermer la calculatrice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-2 max-h-[calc(100vh-190px)] overflow-y-auto merci-scroll">
              <TI83Simulator hideCaption />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}