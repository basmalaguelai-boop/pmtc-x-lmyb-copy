import { AnimatePresence, motion } from "framer-motion";
import { useCoins } from "@/lib/CoinsContext";

export default function CoinPopup() {
  const { popups } = useCoins();
  return (
    <div className="fixed top-20 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {popups.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: 60, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-bold text-sm"
          >
            <span className="text-lg">🪙</span>
            <span>+{p.amount} Coins !</span>
            {p.reason && <span className="text-[10px] opacity-80 font-body ml-1">{p.reason}</span>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}