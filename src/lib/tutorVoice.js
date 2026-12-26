import { base44 } from "@/api/base44Client";
import { getAudioContext } from "@/lib/audioService";

// Voix du tuteur : ElevenLabs, voix « Aurélie » (qaBJ6hBx6hjpiLFDX16U).
// Le texte entier est lu d'un seul souffle pour garder une prosodie naturelle ;
// l'audio décodé est gardé en mémoire, donc la pause mémorise la position exacte
// et la reprise repart de là sans relancer la génération.
const VOICE = "aurelie";

export function createTutorVoice() {
  let ctx = null;
  let src = null;
  let buffer = null;
  let bufferText = "";
  let token = 0;
  let timers = [];
  let raf = null;
  let startedAt = 0;
  let baseSec = 0;
  let duration = 0;

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function halt() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    clearTimers();
    if (src) {
      try { src.onended = null; src.stop(); } catch {}
      src = null;
    }
  }

  function position() {
    if (!ctx || !src) return baseSec;
    return Math.min(duration, baseSec + (ctx.currentTime - startedAt));
  }

  async function load(text) {
    if (buffer && bufferText === text) return buffer;
    const res = await Promise.race([
      base44.functions.invoke("elevenLabsTTS", { text, voice: VOICE }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("ElevenLabs: délai dépassé")), 20000)),
    ]);
    const b64 = res?.audio_base64 || res?.data?.audio_base64;
    if (!b64) throw new Error("ElevenLabs: audio vide");
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const audioCtx = getAudioContext();
    if (!audioCtx) throw new Error("AudioContext indisponible");
    buffer = await audioCtx.decodeAudioData(bytes.buffer);
    bufferText = text;
    return buffer;
  }

  async function play({ text, triggers = [], fromSec = 0, connect, onReveal, onPosition, onProgress, onEnd }) {
    const my = ++token;
    halt();
    ctx = getAudioContext();
    if (!ctx) throw new Error("AudioContext indisponible");
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const buf = await load(text);
    if (my !== token) return;

    duration = buf.duration;
    baseSec = Math.max(0, Math.min(fromSec, Math.max(0, duration - 0.05)));
    const node = ctx.createBufferSource();
    node.buffer = buf;
    node.connect(connect ? connect() : ctx.destination);
    src = node;
    startedAt = ctx.currentTime;

    node.onended = () => {
      if (my !== token) return;
      src = null;
      baseSec = duration;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      clearTimers();
      onProgress?.(1);
      onEnd?.();
    };

    // Chaque ancre de la carte mentale tombe à sa place dans l'audio.
    const total = Math.max(1, text.length);
    triggers.forEach((t) => {
      const at = (t.charIndex / total) * duration;
      const delay = (at - baseSec) * 1000;
      if (delay <= 0) { onReveal?.(t.node_id); return; }
      timers.push(setTimeout(() => onReveal?.(t.node_id), delay));
    });

    const tick = () => {
      if (my !== token) return;
      const pos = position();
      onPosition?.(Math.round((pos / duration) * total));
      onProgress?.(Math.min(1, pos / duration));
      if (pos < duration) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    node.start(0, baseSec);
  }

  function pause() {
    baseSec = position();
    halt();
  }

  function stop() {
    token += 1;
    halt();
    baseSec = 0;
    buffer = null;
    bufferText = "";
  }

  return { play, pause, stop, position, get fromSec() { return baseSec; } };
}