// QuizMascotFeedback — mascotte de motivation affichée à la fin de chaque quiz/exercice.
// Score ≥ 70% : mode FESTIF (sauts de joie + confettis pastel). Score < 70% : mode ENCOURAGEANT (clin d'œil).
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import BrainMascot from "@/components/brain/BrainMascot";

const MSG_GOOD = [
  "Tu déchires ! 🎉 Continue comme ça, je suis fier de toi !",
  "Champion(ne) ! Ton cerveau carbine ! 💪",
  "Bravissimo ! Tu maîtrises ton sujet ! ✨",
  "Incroyable ! Tu as tout compris ! 🌟",
];
const MSG_SOFT = [
  "Pas grave ! Chaque erreur muscle ton cerveau. On retente ensemble ? 😉",
  "Tu progresses à chaque essai, je crois en toi ! 💜",
  "Presque ! Le prochain coup, c'est le bon. Allez ! 🌟",
  "Rien ne sert de courir, on apprend en marchant. Tu vas y arriver ! 🌈",
];

export default function QuizMascotFeedback({ score = 0, total = 1, subject }) {
  const pct = total ? Math.round((score / total) * 100) : 0;
  const good = pct >= 70;
  const mood = good ? "victoire" : "content";
  const msg = useMemo(
    () => (good ? MSG_GOOD : MSG_SOFT)[Math.floor(Math.random() * (good ? MSG_GOOD : MSG_SOFT).length)],
    [good]
  );

  useEffect(() => {
    if (!good) return;
    const colors = ["#FFE169", "#A685E2", "#DCD6F7", "#F9A8D4", "#E3F2FD"];
    const end = Date.now() + 1200;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors });
      confetti({ particleCount: 5, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }, [good]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="flex flex-col items-center text-center gap-3"
    >
      <motion.div
        animate={good ? { y: [0, -10, 0] } : { rotate: [0, -6, 6, 0] }}
        transition={{ repeat: Infinity, duration: good ? 1.3 : 2.6 }}
      >
        <BrainMascot mood={mood} size={110} />
      </motion.div>
      <div
        className="px-4 py-2.5 rounded-3xl border-2 shadow-sm"
        style={{ background: good ? "#FFF8C9" : "#EDE9FE", borderColor: good ? "#FFE169" : "#DCD6F7", color: "#2A1F45" }}
      >
        <p className="text-sm font-heading font-bold">{good ? "Félicitations ! 🎉" : "Bon effort ! 💪"}</p>
        <p className="text-xs font-body mt-0.5 max-w-xs">{msg}</p>
      </div>
    </motion.div>
  );
}