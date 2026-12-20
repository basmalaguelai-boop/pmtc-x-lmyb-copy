import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import OeuvreTutorDrawer from "./OeuvreTutorDrawer";

// Bouton flottant discret + tiroir latéral du Tuteur IA.
export default function OeuvreTutorLauncher({ book = null, position = "bottom-5 right-5" }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2, scale: 1.02 }}
        onClick={() => setOpen(true)}
        className={`fixed ${position} z-40 flex items-center gap-1.5 px-3.5 py-2.5 rounded-full font-body text-xs font-bold`}
        style={{
          background: "linear-gradient(135deg,#A483E2,#8B6FD1)",
          color: "#FFFFFF",
          boxShadow: "0 8px 24px rgba(124,86,200,0.35)",
        }}
      >
        <Sparkles className="w-4 h-4" />
        <span className="hidden sm:inline">Demander au Tuteur IA</span>
        <span className="sm:hidden">Tuteur IA</span>
      </motion.button>

      <OeuvreTutorDrawer open={open} onClose={() => setOpen(false)} initialBook={book} />
    </>
  );
}