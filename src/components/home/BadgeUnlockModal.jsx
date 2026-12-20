// BadgeUnlockModal — celebration popup when a badge is unlocked.
// Shows mascot + confetti + a "Découvrir ma BD" button that redirects to the comic.
// Includes a shine/sparkle sweep animation on the badge icon.

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen } from "lucide-react";
import confetti from "canvas-confetti";
import BadgeIcon from "@/components/home/BadgeIcon";
import BrainMascot from "@/components/brain/BrainMascot";
import { BADGE_ICONS } from "@/lib/badgeIcons";

export default function BadgeUnlockModal({ badge, count, onClose }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!badge) return;
    const fire = () => {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 }, colors: ["#FBBF24", "#F59E0B", "#FB923C", "#FDE68A", "#EC4899", "#F472B6"] });
    };
    fire();
    const t = setTimeout(fire, 300);
    return () => clearTimeout(t);
  }, [badge]);

  function handleViewBD() {
    onClose?.();
    navigate("/bd?open=new");
  }

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.7, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.7, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-card rounded-3xl border-2 shadow-2xl p-6 max-w-sm w-full text-center relative overflow-hidden"
            style={{ borderColor: "hsl(var(--primary) / 0.4)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-xl hover:bg-muted text-muted-foreground z-20">
              <X className="w-4 h-4" />
            </button>

            {/* Shine sweep — animated gradient overlay */}
            <motion.div
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                background: "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" }}
            />

            {/* Sparkle particles around badge */}
            {[...Array(5)].map((_, i) => (
              <motion.span
                key={i}
                className="absolute text-lg pointer-events-none z-10"
                style={{
                  left: `${50 + Math.cos((i / 5) * Math.PI * 2) * 35}%`,
                  top: `${30 + Math.sin((i / 5) * Math.PI * 2) * 25}%`,
                }}
                animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], rotate: [0, 180] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.3, ease: "easeInOut" }}
              >
                ✨
              </motion.span>
            ))}

            {badge.id === "hundred" ? (
              <motion.div
                animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.06, 1] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                className="relative mb-3 z-15 flex items-end justify-center"
                style={{ width: 130, height: 150 }}
              >
                <BrainMascot mood="victoire" size={120} />
                <motion.img
                  src={BADGE_ICONS["hundred"]}
                  alt="Couronne de légende"
                  className="absolute object-contain pointer-events-none"
                  style={{
                    top: -6,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 58,
                    height: 58,
                    filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.3))",
                  }}
                  draggable={false}
                  animate={{ y: [0, -5, 0], rotate: [-6, 6, -6] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                />
              </motion.div>
            ) : (
              <motion.div
                animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-6xl mb-3 relative z-15"
              >
                <BadgeIcon badgeId={badge.id} emoji={badge.emoji} size="w-16 h-16" animated={false} />
              </motion.div>
            )}
            <p className="font-calligraphy text-4xl mb-2 relative z-15" style={{ color: "hsl(var(--primary))" }}>Wow !</p>
            <p className="font-body text-sm text-foreground mb-1 relative z-15">
              Tu as débloqué le badge <strong>{badge.label}</strong> !
            </p>
            <p className="font-body text-xs text-muted-foreground mb-4 relative z-15">
              Tu as fait {count} activités — continue comme ça !
            </p>

            {/* BD redirect button — exclusive comic case unlocked */}
            <motion.button
              onClick={handleViewBD}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-white text-sm font-bold shadow-lg transition mb-2 relative z-15"
              style={{ background: "linear-gradient(135deg, #EC4899, #F59E0B)" }}
            >
              <BookOpen className="w-4 h-4" />
              Découvrir ma BD exclusive 🎬
            </motion.button>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground transition relative z-15"
            >
              Plus tard
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}