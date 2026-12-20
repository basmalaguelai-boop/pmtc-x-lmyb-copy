// VoiceWaveform — visualisation animée d'ondes pendant la dictée vocale.
// Juste des ondes au centre, sans cadre ni case.
import { motion } from "framer-motion";

export default function VoiceWaveform({ active, barCount = 28 }) {
  if (!active) {
    return (
      <div className="w-full h-16 flex items-center justify-center">
        <span className="text-xs text-teal-400 font-body">Appuie sur le micro pour dicter 🎤</span>
      </div>
    );
  }

  const bars = Array.from({ length: barCount });

  return (
    <div className="w-full h-16 flex items-center justify-center gap-[3px]">
      {bars.map((_, i) => {
        const baseHeight = 20 + ((i * 37) % 60);
        return (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-teal-500"
            animate={{
              height: [`${baseHeight * 0.3}%`, `${baseHeight}%`, `${baseHeight * 0.4}%`],
            }}
            transition={{
              repeat: Infinity,
              duration: 0.6 + ((i * 13) % 50) / 100,
              delay: (i * 0.04) % 0.8,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
}