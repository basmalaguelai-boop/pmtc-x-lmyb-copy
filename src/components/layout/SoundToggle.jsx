// SoundToggle — mute/unmute button. Persists state in localStorage.

import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted as persistMuted, playPop } from "@/lib/soundUtils";

export default function SoundToggle() {
  const [muted, setMutedState] = useState(isMuted());

  function toggle() {
    const next = !muted;
    setMutedState(next);
    persistMuted(next);
    if (!next) playPop();
  }

  return (
    <button
      onClick={toggle}
      className="w-9 h-9 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center transition hover:scale-105 text-muted-foreground"
      aria-label={muted ? "Activer le son" : "Couper le son"}
      title={muted ? "Activer le son" : "Couper le son"}
    >
      {muted ? <VolumeX className="w-4 h-4" strokeWidth={2.25} /> : <Volume2 className="w-4 h-4" strokeWidth={2.25} />}
    </button>
  );
}