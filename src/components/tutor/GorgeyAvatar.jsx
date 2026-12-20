// Gorgey — now powered by the interactive BrainMascot (frame-switching Cerveau).
// speaking: boolean — lip-sync + blink animation when TTS is active.

import BrainMascot from "./BrainMascot";

export default function GorgeyAvatar({ size = 100, mood = "idle", speaking = false }) {
  return <BrainMascot size={size} speaking={speaking} loading={false} />;
}