// MnemonicCard — carte pastel Baby Yellow (#FFF59D) dédiée aux moyens mnémotechniques.
// Affichée à la fin d'une question ou dans le récapitulatif, avec icône ampoule.
import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";

export default function MnemonicCard({ mnemonic, title = "Moyen mnémotechnique" }) {
  if (!mnemonic) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl p-3.5 border-2 shadow-sm"
      style={{ background: "#FFF59D", borderColor: "#FFE169", color: "#2A1F45" }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div className="w-7 h-7 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "#FFE169" }}>
          <Lightbulb className="w-4 h-4" style={{ color: "#2A1F45" }} />
        </div>
        <p className="text-[11px] font-heading font-bold uppercase tracking-wide leading-tight">{title}</p>
      </div>
      <p className="text-sm font-body leading-relaxed pl-9">{mnemonic}</p>
    </motion.div>
  );
}