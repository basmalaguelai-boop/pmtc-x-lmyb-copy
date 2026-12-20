// BDFullReveal — Final celebration showing the complete assembled "Full Sheet".
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { playReward } from "@/lib/soundUtils";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function BDFullReveal({ episode, onBack }) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    playReward();
    const fireConfetti = () => {
      confetti({ particleCount: 200, spread: 120, origin: { y: 0.4 }, colors: ["#fbbf24", "#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"] });
      setTimeout(() => confetti({ particleCount: 150, angle: 60, spread: 80, origin: { x: 0, y: 0.5 } }), 300);
      setTimeout(() => confetti({ particleCount: 150, angle: 120, spread: 80, origin: { x: 1, y: 0.5 } }), 600);
    };
    fireConfetti();
    const interval = setInterval(fireConfetti, 3000);
    const t = setTimeout(() => setShowButton(true), 1500);
    return () => { clearInterval(interval); clearTimeout(t); };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/40 to-slate-900 p-4 overflow-auto">
      {/* Title */}
      <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="w-6 h-6 text-amber-400" />
          <h1 className="font-heading font-bold text-2xl text-white">Planche Complète !</h1>
          <Sparkles className="w-6 h-6 text-amber-400" />
        </div>
        <p className="text-sm text-amber-400 font-bold">{episode.title}</p>
      </motion.div>

      {/* Full sheet image */}
      <motion.div
        initial={{ scale: 0.3, opacity: 0, rotateY: 180 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15, duration: 1 }}
        className="relative max-w-2xl w-full"
      >
        <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-400/60">
          <img src={episode.full_sheet_url} alt="Planche complète" className="w-full" />
        </div>
        {/* Glow effect */}
        <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{ boxShadow: "0 0 60px rgba(251,191,36,0.4)" }} />
      </motion.div>

      {/* Message */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-6 text-center">
        <p className="text-white text-sm max-w-md">
          Tu as débloqué les <span className="font-bold text-amber-400">{episode.cases.length} cases</span> de cet épisode !
          L'histoire complète est désormais dans ta <span className="font-bold text-amber-400">Galerie de BD</span>.
        </p>
      </motion.div>

      {/* Button */}
      {showButton && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onBack}
          className="mt-8 flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-lg hover:scale-105 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à la Galerie
        </motion.button>
      )}
    </div>
  );
}