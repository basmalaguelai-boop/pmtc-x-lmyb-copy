// audioService — Global cross-platform audio manager.
// Unlocks autoplay on iOS/Android via first user interaction, provides a shared
// AudioContext, and handles TTS with ElevenLabs → speechSynthesis fallback.
// All audio in the app (tutor voice, sound effects, readings) reuses this context.

import { base44 } from "@/api/base44Client";
import { cleanTextForTTS } from "@/lib/ttsTextCleaner";

// ── Shared AudioContext (unlocked on first interaction) ────────────────────────
let audioCtx = null;
let unlocked = false;
const unlockCallbacks = [];

export function getAudioContext() {
  if (audioCtx) return audioCtx;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  } catch { return null; }
  return audioCtx;
}

// Play a 0.1s silent buffer — unlocks audio playback on iOS Safari / Android Chrome.
function playSilentBuffer() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const len = Math.floor(ctx.sampleRate * 0.1);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* noop */ }
}

export async function unlockAudio() {
  if (unlocked) return true;
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    playSilentBuffer();
    unlocked = true;
    unlockCallbacks.forEach(fn => { try { fn(); } catch {} });
    return true;
  } catch { return false; }
}

export function isUnlocked() { return unlocked; }

export function onAudioUnlock(fn) {
  if (unlocked) fn();
  else unlockCallbacks.push(fn);
}

// ── Global unlock — registers once on first interaction ────────────────────────
function initGlobalUnlock() {
  if (typeof window === "undefined") return;
  const events = ["touchstart", "touchend", "click", "keydown"];
  const handler = () => { unlockAudio(); };
  events.forEach(e => document.addEventListener(e, handler, { capture: true, once: true }));

  // Resume context when tab becomes visible again (mobile backgrounding)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      const ctx = getAudioContext();
      if (ctx?.state === "suspended") ctx.resume().catch(() => {});
    }
  });

  // Resume on window focus (some mobile browsers suspend on blur)
  window.addEventListener("focus", () => {
    const ctx = getAudioContext();
    if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  });
}
initGlobalUnlock();

// ── TTS playback — ElevenLabs (HTMLAudioElement) → speechSynthesis fallback ─────
let currentAudioEl = null;
let currentUtt = null;
let ttsAbort = false;

export function stopTTS() {
  ttsAbort = true;
  if (currentAudioEl) {
    try { currentAudioEl.pause(); currentAudioEl.src = ""; } catch {}
    currentAudioEl = null;
  }
  if (currentUtt) {
    try { window.speechSynthesis?.cancel(); } catch {}
    currentUtt = null;
  }
}

// Langue réellement parlée : elle suit le réglage de traduction de l'application.
// Tant que l'élève ne traduit que l'interface, les explications (et donc la voix)
// restent en français ; s'il traduit tout, la voix bascule en anglais.
export function currentSpeechLanguage() {
  try {
    const lang = localStorage.getItem("app_language") || "fr";
    const scope = localStorage.getItem("app_translation_scope") || "interface";
    return scope === "all" ? lang : "fr";
  } catch {
    return "fr";
  }
}

export async function speakTTS(text, { voice = "aurelie", language, onStart, onEnd, onError } = {}) {
  stopTTS();
  ttsAbort = false;
  const clean = cleanTextForTTS(text);
  if (!clean) { onEnd?.(); return; }
  const lang = language || currentSpeechLanguage();

  // Ensure audio context is unlocked before attempting playback
  await unlockAudio();
  if (ttsAbort) return;

  // ── Strategy 1: ElevenLabs via HTMLAudioElement (most robust on mobile) ──
  try {
    const res = await Promise.race([
      base44.functions.invoke("elevenLabsTTS", { text: clean, voice, language: lang }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("TTS timeout")), 15000)),
    ]);
    if (ttsAbort) return;
    const b64 = res?.audio_base64 || res?.data?.audio_base64;
    if (b64) {
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.setAttribute("playsinline", "true"); // iOS Safari — prevent fullscreen takeover
      audio.preload = "auto";
      currentAudioEl = audio;

      audio.onplay = () => onStart?.();
      audio.onended = () => { URL.revokeObjectURL(url); currentAudioEl = null; if (!ttsAbort) onEnd?.(); };
      audio.onerror = () => {
        URL.revokeObjectURL(url); currentAudioEl = null;
        if (ttsAbort) return;
        // Fall through to speechSynthesis if HTMLAudio fails
        _fallbackSpeechSynthesis(clean, { onStart, onEnd, onError, language: lang });
      };

      await audio.play();
      return;
    }
  } catch (err) {
    console.warn("[audioService] ElevenLabs TTS failed, falling back to speechSynthesis:", err);
  }

  if (ttsAbort) return;
  _fallbackSpeechSynthesis(clean, { onStart, onEnd, onError, language: lang });
}

function _fallbackSpeechSynthesis(text, { onStart, onEnd, onError, language } = {}) {
  if (!window.speechSynthesis) {
    onError?.("No TTS available");
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    const isEnglish = String(language || "fr").toLowerCase().startsWith("en");
    utt.lang = isEnglish ? "en-US" : "fr-FR";
    utt.rate = 1.0; utt.pitch = 1.0; utt.volume = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const wanted = isEnglish ? "en" : "fr";
    const match = voices.find(v => v.lang.startsWith(wanted) && /google|natural|samantha|jenny|amelie|thomas|pauline/i.test(v.name))
      || voices.find(v => v.lang.startsWith(wanted) && v.localService)
      || voices.find(v => v.lang.startsWith(wanted));
    if (match) utt.voice = match;
    utt.onstart = () => onStart?.();
    utt.onend = () => { currentUtt = null; if (!ttsAbort) onEnd?.(); };
    utt.onerror = () => { currentUtt = null; if (!ttsAbort) { onError?.("speechSynthesis error"); onEnd?.(); } };
    currentUtt = utt;
    window.speechSynthesis.speak(utt);
  } catch {
    onError?.("speechSynthesis failed");
    onEnd?.();
  }
}