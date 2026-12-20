// soundUtils — Web Audio API micro sound effects (no external files).
// Mute state persisted in localStorage.
// Uses the shared AudioContext from audioService (globally unlocked on first tap).

import { getAudioContext, unlockAudio } from "@/lib/audioService";

function getCtx() {
  const ctx = getAudioContext();
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function isMuted() {
  return localStorage.getItem("sound_muted") === "true";
}

export function setMuted(muted) {
  localStorage.setItem("sound_muted", String(muted));
}

function playTone(freq, duration, type = "sine", volume = 0.12) {
  if (isMuted()) return;
  unlockAudio(); // ensure context is unlocked before playing
  const ctx = getCtx();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

export function playPop() {
  playTone(600, 0.06, "sine", 0.08);
}

export function playClick() {
  playTone(400, 0.04, "sine", 0.06);
}

export function playSuccess() {
  playTone(523, 0.1, "sine", 0.1);
  setTimeout(() => playTone(659, 0.1, "sine", 0.1), 80);
  setTimeout(() => playTone(784, 0.15, "sine", 0.1), 160);
}

export function playCoin() {
  playTone(988, 0.06, "square", 0.06);
  setTimeout(() => playTone(1319, 0.1, "square", 0.06), 60);
}

export function playWrong() {
  playTone(200, 0.12, "sawtooth", 0.06);
}

export function playReward() {
  playTone(523, 0.08, "sine", 0.1);
  setTimeout(() => playTone(659, 0.08, "sine", 0.1), 70);
  setTimeout(() => playTone(784, 0.08, "sine", 0.1), 140);
  setTimeout(() => playTone(1047, 0.2, "sine", 0.12), 210);
}

// Bruit de papier feuilleté (filtre passe-bande sur un burst d'atténuation).
export function playFlip() {
  if (isMuted()) return;
  unlockAudio();
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 0.18;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 7) * (1 - t);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0.07;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {}
}