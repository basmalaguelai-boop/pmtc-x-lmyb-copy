// SoundToggle — mute/unmute button. Persists state in localStorage.

import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted as persistMuted, playPop } from "@/lib/soundUtils";

const SIZES = {
  sm: { box: "w-9 h-9", icon: "w-4 h-4" },
  lg: { box: "w-11 h-11", icon: "w-5 h-5" },
};

export default function SoundToggle({ size = "sm" }) {
  const [muted, setMutedState] = useState(isMuted());
  const s = SIZES[size] || SIZES.sm;

  function toggle() {
    const next = !muted;
    setMutedState(next);
    persistMuted(next);
    if (!next) playPop();
  }

  return (
    <button
      onClick={toggle}
      className={`${s.box} rounded-xl bg-card border border-border shadow-sm flex items-center justify-center transition hover:scale-105 text-muted-foreground`}
      aria-label={muted ? "Activer le son" : "Couper le son"}
      title={muted ? "Activer le son" : "Couper le son"}
    >
      {muted ? <VolumeX className={`${s.icon}`} strokeWidth={2.25} /> : <Volume2 className={`${s.icon}`} strokeWidth={2.25} />}
    </button>
  );
}