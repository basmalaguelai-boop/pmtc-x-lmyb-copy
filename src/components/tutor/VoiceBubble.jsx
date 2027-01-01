import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { AudioLines, Loader2, Mic } from "lucide-react";
import useDictation from "@/lib/useDictation";

// Déverrouille speechSynthesis au clic — synchrone, dans le geste de l'élève.
function unlockSpeechSynthesis() {
  if (!window.speechSynthesis) return;
  try {
    const utterance = new SpeechSynthesisUtterance("");
    utterance.volume = 0;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* déjà déverrouillé ou non supporté */
  }
}

const BUBBLE_STYLE = {
  idle: { background: "linear-gradient(135deg,#A685E2,#7C3AED)", halo: "#A685E2" },
  listening: { background: "linear-gradient(135deg,#6EE7B7,#059669)", halo: "#34D399" },
  thinking: { background: "linear-gradient(135deg,#C4B5FD,#7C3AED)", halo: "#C4B5FD" },
  speaking: { background: "linear-gradient(135deg,#FBCFE8,#A685E2)", halo: "#A685E2" },
};

const BUBBLE_LABEL = {
  idle: "Parler à Georgie",
  listening: "Je t'écoute — touche pour envoyer",
  thinking: "Georgie réfléchit…",
  speaking: "Georgie parle — touche pour répondre",
};

/**
 * VoiceBubble — le micro de l'oral, à sa place dans la barre de saisie.
 * Un appui : on parle, la phrase s'écrit dans le champ et part dès le silence.
 * Pendant que Georgie parle, un appui coupe sa voix et rend la parole.
 */
export default function VoiceBubble({
  onSend,
  onStopSpeaking,
  onTranscript,
  speaking = false,
  loading = false,
  disabled = false,
}) {
  const { listening, error, start, finish, cancel } = useDictation({
    onDone: (said) => onSend?.(said),
    onTranscript,
  });

  // Georgie reprend la parole : on n'écoute plus par-dessus sa voix.
  // Uniquement quand elle COMMENCE à parler : au moment où l'élève appuie,
  // `speaking` peut encore valoir true pendant une fraction de seconde — ce
  // n'est pas une reprise, et couper le micro à cet instant perdait sa phrase.
  const wasSpeaking = useRef(speaking);
  useEffect(() => {
    if (listening && speaking && !wasSpeaking.current) cancel();
    wasSpeaking.current = speaking;
  }, [speaking, listening, cancel]);

  const state = listening ? "listening" : loading ? "thinking" : speaking ? "speaking" : "idle";
  const style = BUBBLE_STYLE[state];

  function handleClick() {
    if (listening) {
      finish();
      return;
    }
    unlockSpeechSynthesis();
    if (speaking) onStopSpeaking?.();
    start();
  }

  return (
    <div className="relative flex-shrink-0">
      {error && (
        <span className="absolute bottom-full mb-1.5 right-0 whitespace-nowrap text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-full px-2 py-0.5 shadow-sm z-10">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled && !listening}
        title={BUBBLE_LABEL[state]}
        aria-label={BUBBLE_LABEL[state]}
        className="relative w-9 h-9 rounded-full flex items-center justify-center text-white shadow-md transition-transform active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#BCA6F1]/40"
        style={{ background: style.background }}
      >
        {(listening || speaking) && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: `2px solid ${style.halo}` }}
            animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
          />
        )}

        {state === "listening" && (
          <span className="relative z-10 flex items-end gap-0.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full bg-white"
                animate={{ height: [4, 13, 4] }}
                transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.12, ease: "easeInOut" }}
              />
            ))}
          </span>
        )}
        {state === "thinking" && <Loader2 className="relative z-10 w-4 h-4 animate-spin" />}
        {state === "speaking" && <AudioLines className="relative z-10 w-4 h-4" />}
        {state === "idle" && <Mic className="relative z-10 w-4 h-4" />}
      </button>
    </div>
  );
}