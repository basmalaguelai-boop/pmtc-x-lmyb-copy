import { motion } from "framer-motion";
import { useState } from "react";
import { useCoins } from "@/lib/CoinsContext";
import CoinsModal from "@/components/coins/CoinsModal";

export default function CoinCounter() {
  const { coins } = useCoins();
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <motion.button
        onClick={() => setModalOpen(true)}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 shadow-sm cursor-pointer hover:bg-amber-200/60 transition"
      >
        <span className="text-sm">🪙</span>
        <motion.span
          key={coins}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          className="font-heading font-bold text-sm text-amber-700"
        >
          {coins}
        </motion.span>
      </motion.button>
      <CoinsModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}