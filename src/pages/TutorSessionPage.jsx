import { useState, useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Save, Loader2, X, FileText, Brain, PenLine, Image as ImageIcon, Sparkles, Trophy, Pause, Play, Dumbbell, ClipboardCheck, ClipboardList, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { motion, AnimatePresence } from "framer-motion";
import SessionChat from "@/components/tutor/SessionChat";
import TutorCalcPopup from "@/components/tutor/TutorCalcPopup";
import { needsCalculator, isScientificSubject } from "@/lib/calcNeed";
import FlowMindMap from "@/components/tutor/FlowMindMap";
import WhiteboardCanvas from "@/components/tutor/WhiteboardCanvas";
import BoardCanvasView from "@/components/tutor/BoardCanvasView";
import ModePreviewTooltip from "@/components/tutor/ModePreviewTooltip";
import PDFSummaryModal from "@/components/tutor/PDFSummaryModal";
import PlanningSuggestions from "@/components/tutor/PlanningSuggestions";
import SessionRatingModal from "@/components/tutor/SessionRatingModal";
import SessionQuizModal from "@/components/tutor/SessionQuizModal";
import ExerciseTrainer from "@/components/tutor/ExerciseTrainer";
import EvaluationFlow from "@/components/tutor/evaluation/EvaluationFlow";
import { guessSubject } from "@/lib/evaluation";
import SessionTakeaways from "@/components/tutor/SessionTakeaways";
import SessionRecap from "@/components/tutor/SessionRecap";
import { exportSessionPdf } from "@/lib/sessionPdf";
import TutorStartPanel from "@/components/tutor/TutorStartPanel";
import LearnerProfilePanel from "@/components/tutor/learner/LearnerProfilePanel";
import { applyVisualSessionKey } from "@/lib/visualTutor";
import { isBoardChatter } from "@/lib/boardSteps";
import { mergeBoardItem, tableKey, diagramKey, visualizationKey } from "@/lib/boardMerge";
// PauseResumeModal retiré — la pause est désormais instantanée (aucun pop-up)
import { cleanTextForTTS } from "@/lib/ttsTextCleaner";
import { computeRevealOrder, computeNodeLevels, repairParents, chunkTextWithOffsets } from "@/lib/mindmapReveal";
import { computeHighlightRanges, getActiveAtPosition, formatRangesForDebug } from "@/lib/mindmapHighlight";
import { getAudioContext, unlockAudio } from "@/lib/audioService";
import { createTutorVoice } from "@/lib/tutorVoice";
import { beginSpeechTurn, setSpeechProgress, setSpeechPosition } from "@/lib/tutorSpeechProgress";

// ── TTS provider — 'elevenlabs' (voix Aurélie) ou 'browser' (voix du système) ──
const VOICE_PROVIDER = 'elevenlabs';

// ── ElevenLabs TTS hook (voix Gorgey) ────────────────────────────────────────────
function useSpeech(onReveal, onEnd) {
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const srcRef = useRef(null);
  const frVoiceRef = useRef(null);
  const unlockedRef = useRef(false);
  const chunkQueueRef = useRef([]); // chunks: { text, offset, endOffset }
  const chunkIdxRef = useRef(0);
  const chunkStartRef = useRef(0); // position dans le morceau courant (reprise après pause)
  const lastPosRef = useRef(0); // dernier caractère prononcé (position absolue)
  const resumeTokenRef = useRef(0); // invalide une reprise annulée (re-pause)
  const pausedRef = useRef(false);
  const onProgressRef = useRef(null);
  const onPositionRef = useRef(null);
  const triggersRef = useRef([]);
  const revealedInSpeechRef = useRef(new Set());
  const fallbackTimersRef = useRef([]);
  const silentTimersRef = useRef([]);
  const boundarySupportedRef = useRef(null);
  const revealModeRef = useRef(null); // null = pas commencé, "boundary" | "timer"
  const boundaryTimeoutRef = useRef(null);
  const timerRafRef = useRef(null);
  const gapTimerRef = useRef(null); // respiration entre deux phrases
  const timerT0Ref = useRef(0);
  const [voiceUnavailable] = useState(() => typeof window === "undefined" || !window.speechSynthesis);
  const elevenRef = useRef(null);
  const elevenTextRef = useRef("");

  function ensureAudioCtx() {
    const ctx = getAudioContext();
    if (!ctx) return null;
    audioCtxRef.current = ctx;
    if (!analyserRef.current) {
      analyserRef.current = ctx.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.6;
      analyserRef.current.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // ── Voix ElevenLabs (Aurélie) ── une seule instance : la pause mémorise la
  // position exacte dans l'audio et la reprise repart de là.
  function getEleven() {
    if (!elevenRef.current) elevenRef.current = createTutorVoice();
    return elevenRef.current;
  }

  function playElevenVoice(text, fromSec) {
    return getEleven().play({
      text,
      triggers: triggersRef.current,
      fromSec,
      connect: () => {
        ensureAudioCtx();
        return analyserRef.current || audioCtxRef.current?.destination;
      },
      onReveal: (nodeId) => {
        if (revealedInSpeechRef.current.has(nodeId)) return;
        revealedInSpeechRef.current.add(nodeId);
        onReveal?.(nodeId, "timer");
      },
      onPosition: (pos) => { lastPosRef.current = pos; onPositionRef.current?.(pos); },
      onProgress: (p) => onProgressRef.current?.(p),
      onEnd: () => {
        // Filet de sécurité : tout nœud non encore révélé l'est à la fin.
        triggersRef.current.forEach((t) => {
          if (revealedInSpeechRef.current.has(t.node_id)) return;
          revealedInSpeechRef.current.add(t.node_id);
          onReveal?.(t.node_id, "timer");
        });
        setSpeaking(false);
        onEnd?.();
      },
    });
  }

  // ── Browser TTS helpers ──
  // Sélectionne une voix française — attend voiceschanged si les voix ne sont pas encore chargées.
  async function getFrenchVoice() {
    if (!window.speechSynthesis) return null;
    let voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      await new Promise((resolve) => {
        let done = false;
        const timer = setTimeout(() => { if (!done) { done = true; resolve(); } }, 1000);
        const handler = () => { if (!done) { done = true; clearTimeout(timer); window.speechSynthesis.removeEventListener("voiceschanged", handler); resolve(); } };
        window.speechSynthesis.addEventListener("voiceschanged", handler);
      });
      voices = window.speechSynthesis.getVoices();
    }
    const fr = voices.find((v) => v.lang.startsWith("fr") && /google|natural|amelie|thomas|pauline/i.test(v.name))
      || voices.find((v) => v.lang.startsWith("fr") && /microsoft/i.test(v.name))
      || voices.find((v) => v.lang.startsWith("fr") && v.localService)
      || voices.find((v) => v.lang.startsWith("fr"));
    return fr || null;
  }

  // Découpe le texte en morceaux de ~200 caractères sur les fins de phrases.
  function chunkText(text, maxLen = 200) {
    if (!text) return [];
    const sentences = text.match(/[^.!?…;:\n]+[.!?…;:\n]+["'»\s]*/g) || [text];
    const chunks = [];
    let current = "";
    for (const s of sentences) {
      if ((current + s).length > maxLen && current) { chunks.push(current.trim()); current = s; }
      else current += s;
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  }

  // ── Prosodie naturelle ── une vraie voix ne débite pas à vitesse constante :
  // le débit et la hauteur varient selon la phrase, et un court silence sépare
  // deux phrases (comme une respiration). Le texte parlé n'est jamais modifié :
  // les ancres de la carte mentale restent alignées.
  function prosodyFor(text) {
    const t = String(text || "").trim();
    const words = t.split(/\s+/).filter(Boolean).length;
    const isQuestion = /\?\s*$/.test(t);
    const isExclaim = /!\s*$/.test(t);
    const isShort = words <= 7;
    return {
      rate: isShort ? 1.04 : 0.95 + Math.random() * 0.06,
      pitch: (isQuestion ? 1.08 : isExclaim ? 1.06 : 0.98) + (Math.random() * 0.05 - 0.02),
      gap: isQuestion ? 300 : isShort ? 110 : 170 + Math.random() * 90,
    };
  }

  // Déverrouille speechSynthesis au premier appel (politique d'autoplay des navigateurs).
  function unlockSpeech() {
    if (unlockedRef.current || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance("");
      u.volume = 0;
      window.speechSynthesis.speak(u);
      unlockedRef.current = true;
    } catch (e) { console.error("[TTS] Unlock speechSynthesis failed", e); }
  }

  function clearAllTimers() {
    if (fallbackTimersRef.current.length) { fallbackTimersRef.current.forEach(t => clearTimeout(t)); fallbackTimersRef.current = []; }
    if (silentTimersRef.current.length) { silentTimersRef.current.forEach(t => clearTimeout(t)); silentTimersRef.current = []; }
    if (gapTimerRef.current) { clearTimeout(gapTimerRef.current); gapTimerRef.current = null; }
  }

  function revealNodesUpTo(absCharIndex, method) {
    const triggers = triggersRef.current;
    for (const t of triggers) {
      if (t.charIndex <= absCharIndex && !revealedInSpeechRef.current.has(t.node_id)) {
        revealedInSpeechRef.current.add(t.node_id);
        onReveal?.(t.node_id, method);
      }
    }
  }

  // ── Minuteur unique de secours ── si la voix n'émet pas de frontières dans
  // les 1,5 s suivant le début de parole, on bascule en mode minuteur : un
  // seul rAF qui révèle les nœuds à 60 ms/caractère. Jamais les deux en parallèle.
  function startTimerReveal(textLen) {
    timerT0Ref.current = performance.now();
    const tick = () => {
      if (revealModeRef.current !== "timer") return;
      if (pausedRef.current) { timerRafRef.current = requestAnimationFrame(tick); return; }
      const elapsed = performance.now() - timerT0Ref.current;
      const pos = Math.floor(elapsed / 60);
      lastPosRef.current = pos;
      revealNodesUpTo(pos, "timer");
      onPositionRef.current?.(pos);
      if (pos < textLen) {
        timerRafRef.current = requestAnimationFrame(tick);
      }
    };
    timerRafRef.current = requestAnimationFrame(tick);
  }

  function speakNextChunk() {
    if (pausedRef.current) return;
    const chunks = chunkQueueRef.current;
    const idx = chunkIdxRef.current;
    if (idx >= chunks.length) {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
      if (timerRafRef.current) { cancelAnimationFrame(timerRafRef.current); timerRafRef.current = null; }
      if (boundaryTimeoutRef.current) { clearTimeout(boundaryTimeoutRef.current); boundaryTimeoutRef.current = null; }
      clearAllTimers();
      onProgressRef.current?.(1);
      setSpeaking(false);
      onEnd?.();
      return;
    }
    try {
      const chunk = chunks[idx];
      // Reprise après pause : on saute la partie du morceau déjà prononcée.
      const startAt = Math.max(0, Math.min(chunkStartRef.current || 0, chunk.text.length));
      chunkStartRef.current = 0;
      const spoken = startAt > 0 ? chunk.text.slice(startAt) : chunk.text;
      const prosody = prosodyFor(spoken);
      const utt = new SpeechSynthesisUtterance(spoken);
      utt.lang = "fr-FR";
      utt.rate = prosody.rate;
      utt.pitch = prosody.pitch;
      utt.volume = 1.0;
      if (frVoiceRef.current) utt.voice = frVoiceRef.current;
      utt.onboundary = (e) => {
        // Première frontière → mode boundary, on annule le minuteur de secours
        if (revealModeRef.current === null) {
          revealModeRef.current = "boundary";
          if (boundaryTimeoutRef.current) { clearTimeout(boundaryTimeoutRef.current); boundaryTimeoutRef.current = null; }
        }
        if (revealModeRef.current === "boundary") {
          boundarySupportedRef.current = true;
          const absCharIndex = startAt + e.charIndex + chunk.offset;
          lastPosRef.current = absCharIndex;
          onPositionRef.current?.(absCharIndex);
          revealNodesUpTo(absCharIndex, "onboundary");
        }
      };
      utt.onstart = () => {
        // Démarrage du minuteur de secours si aucune frontière n'arrive dans 1,5 s
        if (revealModeRef.current === null && idx === 0) {
          boundaryTimeoutRef.current = setTimeout(() => {
            if (revealModeRef.current === null) {
              revealModeRef.current = "timer";
              startTimerReveal(chunkQueueRef.current.reduce((s, c) => Math.max(s, c.endOffset), 0));
            }
          }, 1500);
        }
      };
      utt.onend = () => {
        chunkIdxRef.current = idx + 1;
        if (gapTimerRef.current) clearTimeout(gapTimerRef.current);
        gapTimerRef.current = setTimeout(() => { gapTimerRef.current = null; speakNextChunk(); }, prosody.gap);
      };
      utt.onerror = (e) => { console.error("[TTS] Chunk onerror", e); chunkIdxRef.current = idx + 1; speakNextChunk(); };
      window.speechSynthesis.speak(utt);
    } catch (e) {
      console.error("[TTS] speak chunk failed", e);
      chunkIdxRef.current = idx + 1;
      speakNextChunk();
    }
  }

  useEffect(() => {
    // Keep audio alive when tab is hidden (visibility change)
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => { document.removeEventListener("visibilitychange", handleVisibility); };
  }, []);

  async function speak(text, triggers, onProgress, onPosition) {
    if (!text) return;
    // Le texte est DÉJÀ nettoyé par l'appelant (cleanTextForTTS + computeRevealOrder).
    // Aucun re-nettoyage ni troncature ici : les charIndex des triggers mappe 1:1.
    const clean = text;
    const estimate = Math.max(2, clean.split(/\s+/).filter(Boolean).length / 2.5);

    triggersRef.current = triggers || [];
    revealedInSpeechRef.current = new Set();
    lastPosRef.current = 0;
    chunkStartRef.current = 0;
    resumeTokenRef.current += 1;
    boundarySupportedRef.current = null;
    revealModeRef.current = null;
    if (boundaryTimeoutRef.current) { clearTimeout(boundaryTimeoutRef.current); boundaryTimeoutRef.current = null; }
    if (timerRafRef.current) { cancelAnimationFrame(timerRafRef.current); timerRafRef.current = null; }
    clearAllTimers();
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }

    let runProgress = null;
    try {
      runProgress = (getP, onDone) => {
        const tick = () => {
          const p = getP();
          onProgress?.(p);
          // PAS de onPosition ici — la position vient uniquement des
          // frontières vocales (onboundary) ou du minuteur unique de secours.
          if (p < 1) rafRef.current = requestAnimationFrame(tick);
          else { rafRef.current = null; onDone?.(); }
        };
        rafRef.current = requestAnimationFrame(tick);
      };
    } catch (e) {
      runProgress = (getP, onDone) => { try { onDone?.(); } catch {} };
    }

    // ── Minuteur unique de secours (voix désactivée ou indisponible) ──
    // un seul rAF à 60 ms/caractère, jamais en parallèle avec les frontières.
    const simulateReading = () => {
      revealModeRef.current = "timer";
      timerT0Ref.current = performance.now();
      const tick = () => {
        if (pausedRef.current) { timerRafRef.current = requestAnimationFrame(tick); return; }
        const elapsed = performance.now() - timerT0Ref.current;
        const pos = Math.floor(elapsed / 60);
        lastPosRef.current = pos;
        revealNodesUpTo(pos, "timer");
        onPosition?.(pos);
        if (pos < clean.length) {
          timerRafRef.current = requestAnimationFrame(tick);
        } else {
          timerRafRef.current = null;
          onProgress?.(1);
          setSpeaking(false);
          onEnd?.();
        }
      };
      timerRafRef.current = requestAnimationFrame(tick);
      const t0 = performance.now();
      runProgress?.(() => Math.min(1, (performance.now() - t0) / (estimate * 1000)), () => onProgress?.(1));
    };

    if (!voiceEnabled) {
      simulateReading();
      return;
    }
    setSpeaking(true);

    if (VOICE_PROVIDER === 'browser') {
      try {
        if (!window.speechSynthesis) {
          console.error("[TTS] speechSynthesis indisponible");
          simulateReading();
          setSpeaking(false);
          return;
        }
        try { window.speechSynthesis.cancel(); } catch (e) { console.error("[TTS] cancel failed", e); }
        const voice = frVoiceRef.current || await getFrenchVoice();
        frVoiceRef.current = voice;
        chunkQueueRef.current = chunkTextWithOffsets(clean);
        chunkIdxRef.current = 0;
        pausedRef.current = false;
        onProgressRef.current = onProgress;
        onPositionRef.current = onPosition;
        const t0 = performance.now();
        runProgress?.(() => Math.min(1, (performance.now() - t0) / (estimate * 1000)), () => onProgress?.(1));
        speakNextChunk();
        return;
      } catch (e) {
        console.error("[TTS] Browser voice failed", e);
        simulateReading();
        setSpeaking(false);
        return;
      }
    }

    // ── Voix ElevenLabs (Aurélie) ──
    try {
      elevenTextRef.current = clean;
      onProgressRef.current = onProgress;
      onPositionRef.current = onPosition;
      await playElevenVoice(clean, 0);
      return;
    } catch (err) {
      console.warn("[TTS] ElevenLabs failed:", err);
    }

    if (!window.speechSynthesis) {
      simulateReading();
      setSpeaking(false);
      return;
    }
    try { window.speechSynthesis.cancel(); } catch (e) { console.error("[TTS] cancel failed", e); }
    const voice = frVoiceRef.current || await getFrenchVoice();
    frVoiceRef.current = voice;
    chunkQueueRef.current = chunkTextWithOffsets(clean);
    chunkIdxRef.current = 0;
    pausedRef.current = false;
    onProgressRef.current = onProgress;
    onPositionRef.current = onPosition;
    const t0 = performance.now();
    runProgress(() => Math.min(1, (performance.now() - t0) / (estimate * 1000)), () => onProgress?.(1));
    speakNextChunk();
  }

  function stop() {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    if (timerRafRef.current) { cancelAnimationFrame(timerRafRef.current); timerRafRef.current = null; }
    if (boundaryTimeoutRef.current) { clearTimeout(boundaryTimeoutRef.current); boundaryTimeoutRef.current = null; }
    clearAllTimers();
    elevenTextRef.current = "";
    try { elevenRef.current?.stop(); } catch (e) { console.error("[TTS] stop ElevenLabs failed", e); }
    try { window.speechSynthesis?.cancel(); } catch (e) { console.error("[TTS] stop cancel failed", e); }
    resumeTokenRef.current += 1;
    pausedRef.current = false;
    revealModeRef.current = null;
    chunkQueueRef.current = [];
    chunkIdxRef.current = 0;
    if (srcRef.current) { try { srcRef.current.onended = null; srcRef.current.stop(); } catch {} srcRef.current = null; }
    setSpeaking(false);
    onEnd?.();
  }

  // ── Pause : coupe la voix et retient la position exacte ──
  // speechSynthesis.pause() n'est pas fiable (le navigateur reste souvent muet
  // au resume) : on annule la lecture et on la relance plus tard au bon endroit.
  function pause() {
    pausedRef.current = true;
    resumeTokenRef.current += 1;
    if (fallbackTimersRef.current.length) { fallbackTimersRef.current.forEach(t => clearTimeout(t)); fallbackTimersRef.current = []; }
    // Pause pendant une respiration entre deux phrases : la reprise repart de
    // la phrase suivante, sans répéter la fin de la précédente.
    if (gapTimerRef.current) { clearTimeout(gapTimerRef.current); gapTimerRef.current = null; }
    const nextChunk = chunkQueueRef.current[chunkIdxRef.current];
    if (nextChunk) lastPosRef.current = nextChunk.offset;
    try { window.speechSynthesis?.cancel(); } catch (e) { console.error("[TTS] pause failed", e); }
    try { elevenRef.current?.pause(); } catch (e) { console.error("[TTS] pause ElevenLabs failed", e); }
    setSpeaking(false);
  }

  // Reprise : une petite phrase de rappel (cue) est dite d'abord, puis la
  // lecture repart au caractère exact où l'élève avait mis pause.
  function resume(cue) {
    const token = ++resumeTokenRef.current;
    // Reprise de la voix ElevenLabs : on repart de la position mémorisée.
    if (VOICE_PROVIDER === 'elevenlabs' && elevenTextRef.current && elevenRef.current) {
      pausedRef.current = false;
      setSpeaking(true);
      playElevenVoice(elevenTextRef.current, elevenRef.current.fromSec).catch((e) => {
        console.error("[TTS] resume ElevenLabs failed", e);
        setSpeaking(false);
      });
      return;
    }
    const chunks = chunkQueueRef.current;
    if (chunks.length) {
      const at = lastPosRef.current || 0;
      let idx = chunks.findIndex((c) => at >= c.offset && at < c.endOffset);
      if (idx < 0) idx = at >= chunks[chunks.length - 1].endOffset ? chunks.length : 0;
      if (idx >= chunks.length) { pausedRef.current = false; setSpeaking(false); return; } // déjà terminé
      const startAt = Math.max(0, at - chunks[idx].offset);
      setSpeaking(true);
      const continueReading = () => {
        if (resumeTokenRef.current !== token) return; // re-pause ou nouvelle lecture entre-temps
        pausedRef.current = false;
        chunkIdxRef.current = idx;
        chunkStartRef.current = startAt;
        // Le minuteur de révélation repart de la position retrouvée.
        if (revealModeRef.current === "timer") timerT0Ref.current = performance.now() - at * 60;
        speakNextChunk();
      };
      // La carte reste figée (pausedRef vrai) pendant la phrase de rappel.
      if (cue && window.speechSynthesis) {
        try {
          const u = new SpeechSynthesisUtterance(cue);
          u.lang = "fr-FR";
          u.rate = 1.0;
          if (frVoiceRef.current) u.voice = frVoiceRef.current;
          u.onend = continueReading;
          u.onerror = continueReading;
          window.speechSynthesis.speak(u);
          return;
        } catch (e) { console.error("[TTS] cue failed", e); }
      }
      continueReading();
      return;
    }
    pausedRef.current = false;
    try {
      if (window.speechSynthesis?.paused) {
        window.speechSynthesis.resume();
        setSpeaking(true);
      }
    } catch (e) { console.error("[TTS] resume failed", e); }
  }

  function toggleVoice() {
    if (voiceEnabled) stop();
    setVoiceEnabled((v) => !v);
  }

  return { speak, stop, pause, resume, speaking, voiceEnabled, toggleVoice, audioRef, analyserRef, voiceUnavailable };
}

// ── Main Page ──────────────────────────────────────────────────────────────────
// ── Détection déterministe de graphique mathématique ──
// L'IA omet souvent le champ "visualization" même quand elle explique une
// fonction qui mérite un graphique. On scanne le reply + le whiteboard pour
// détecter les fonctions classiques et auto-générer un math_graph.
function autoDetectMathGraph(reply, whiteboard) {
  const text = `${reply || ""} ${whiteboard?.title || ""} ${whiteboard?.formula?.expression || ""} ${(whiteboard?.bullets || []).join(" ")}`.toLowerCase();
  const title = whiteboard?.title || "";

  // Ordre important : exponentielle avant les autres (e^x contient "x")
  const patterns = [
    { re: /e\^x|exp\(x\)|exponentielle|fonction exp/, expr: "Math.exp(x)", xRange: [-3, 3], yLabel: "f(x) = eˣ", label: "Fonction exponentielle" },
    { re: /x³|x\^3|cubique|fonction cube/, expr: "x*x*x", xRange: [-3, 3], yLabel: "f(x) = x³", label: "Fonction cube" },
    { re: /x²|x\^2|parabole|second degré|fonction carr[eé]/, expr: "x*x", xRange: [-5, 5], yLabel: "f(x) = x²", label: "Parabole" },
    { re: /sin\(x\)|sinuso[iï]dale?|fonction sinus/, expr: "Math.sin(x)", xRange: [-6.28, 6.28], yLabel: "f(x) = sin(x)", label: "Sinusoïde" },
    { re: /cos\(x\)|fonction cosinus/, expr: "Math.cos(x)", xRange: [-6.28, 6.28], yLabel: "f(x) = cos(x)", label: "Cosinus" },
    { re: /log\(x\)|logarithme|ln\(x\)/, expr: "Math.log(Math.abs(x)+0.01)", xRange: [0, 10], yLabel: "f(x) = ln(x)", label: "Logarithme" },
    { re: /sqrt\(x\)|racine carr[eé]e|√x/, expr: "Math.sqrt(Math.abs(x))", xRange: [0, 10], yLabel: "f(x) = √x", label: "Racine carrée" },
    { re: /1\/x|fonction inverse|hyperbole/, expr: "1/(x===0?0.001:x)", xRange: [-5, 5], yLabel: "f(x) = 1/x", label: "Hyperbole" },
    { re: /affine|f\(x\)\s*=\s*[a-z]\s*x\s*\+|droite|fonction lin[eé]aire/, expr: "2*x+1", xRange: [-5, 5], yLabel: "f(x) = 2x+1", label: "Fonction affine" },
  ];

  for (const p of patterns) {
    if (p.re.test(text)) {
      return {
        type: "math_graph",
        expression: p.expr,
        xRange: p.xRange,
        yLabel: p.yLabel,
        title: p.label,
        description: `Représentation graphique de ${p.label.toLowerCase()}`,
      };
    }
  }
  return null;
}

// ── Détection déterministe de schémas scientifiques & dessins ──
// L'IA omet souvent le champ "visualization" même quand elle explique une
// notion qui mérite un schéma animé. On scanne le reply + le whiteboard pour
// détecter les concepts scientifiques et auto-générer le bon type de schéma.
function autoDetectSchema(reply, whiteboard, subject) {
  const text = `${reply || ""} ${whiteboard?.title || ""} ${(whiteboard?.bullets || []).join(" ")}`.toLowerCase();

  // Circuit électrique
  if (/circuit [ée]lectrique|courant [ée]lectrique|interrupteur|ampoule|r[ée]sistance [ée]lectrique|loi d'ohm|tension.*courant|pile.*ampoule/.test(text)) {
    return {
      type: "circuit_schema",
      concept: "circuit_electrique",
      title: "Circuit électrique",
      description: "Circuit en série : pile, interrupteur, ampoule et fils",
      parts: [
        { id: "pile", label: "Pile", description: "Source de tension électrique" },
        { id: "interrupteur", label: "Interrupteur", description: "Ouvre ou ferme le circuit" },
        { id: "ampoule", label: "Ampoule", description: "Récepteur qui convertit l'énergie en lumière" },
        { id: "fil_haut", label: "Fil", description: "Conducteur qui relie les dipôles" },
        { id: "fil_retour", label: "Fil de retour", description: "Referme le circuit vers la pile" },
      ],
    };
  }

  // ── Exemples codés en dur (titres fixes) ── actifs UNIQUEMENT en mode debug (?debug=1).
  // Hors debug, ils injectaient un sujet fixe sur le tableau à la place du sujet de
  // l'élève : le mot « cœur » est très fréquent au sens figuré (« au cœur de la notion »),
  // ce qui affichait une carte « Le cœur » alors que l'élève parlait d'autre chose.
  const debugExamples = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1";

  // Cœur / circulation — exemple de démonstration (titre fixe), inactif hors ?debug=1
  if (debugExamples && /c[œoe]ur|circulation sanguine|oreillette|ventricule|aorte|art[èe]re|veine.*sang|syst[èe]me circulatoire/.test(text)) {
    return {
      type: "anatomy_schema",
      concept: "coeur",
      title: "Le cœur",
      description: "Anatomie du cœur : 4 cavités et vaisseaux",
      parts: [
        { id: "myocarde", label: "Myocarde", description: "Muscle cardiaque" },
        { id: "oreillette_gauche", label: "Oreillette gauche", description: "Reçoit le sang oxygéné des poumons" },
        { id: "oreillette_droite", label: "Oreillette droite", description: "Reçoit le sang désaturé du corps" },
        { id: "ventricule_gauche", label: "Ventricule gauche", description: "Pompe le sang vers l'aorte" },
        { id: "ventricule_droite", label: "Ventricule droit", description: "Pompe le sang vers les poumons" },
        { id: "aorte", label: "Aorte", description: "Artère principale vers le corps" },
      ],
    };
  }

  // Cycle de l'eau
  if (/cycle de l'eau|evaporation|pr[ée]cipitation|ruissellement|condensation|nuage.*pluie/.test(text)) {
    return {
      type: "water_cycle_schema",
      concept: "cycle_eau",
      title: "Le cycle de l'eau",
      description: "Évaporation, condensation, précipitation et ruissellement",
      parts: [
        { id: "soleil", label: "Soleil", description: "Fournit l'énergie pour l'évaporation" },
        { id: "evaporation", label: "Évaporation", description: "L'eau liquide devient vapeur" },
        { id: "nuage", label: "Nuage", description: "Condensation de la vapeur" },
        { id: "pluie", label: "Précipitation", description: "L'eau retombe sous forme de pluie" },
        { id: "riviere", label: "Rivière", description: "Ruissellement vers la mer" },
        { id: "mer", label: "Mer", description: "Réservoir final du cycle" },
      ],
    };
  }

  // Croquis géographique
  if (/croquis|littoral|fleuve|massif.*montagneux|am[ée]nagement.*territoire|ville.*port|r[ée]seau de transport/.test(text)) {
    return {
      type: "geography_schema",
      concept: "croquis_geographie",
      title: "Croquis géographique",
      description: "Massif montagneux, fleuve, ville et littoral",
      parts: [
        { id: "littoral", label: "Littoral", description: "Trait de côte" },
        { id: "montagne", label: "Massif", description: "Relief montagneux" },
        { id: "fleuve", label: "Fleuve", description: "Cours d'eau principal" },
        { id: "ville", label: "Ville", description: "Pôle urbain" },
        { id: "compass", label: "Nord", description: "Rose des vents" },
      ],
    };
  }

  // Système solaire
  if (/syst[èe]me solaire|plan[èe]te.*soleil|orbite.*plan[èe]te|mercure.*v[ée]nus|jupiter.*saturne/.test(text)) {
    return {
      type: "solar_system_schema",
      concept: "systeme_solaire",
      title: "Le système solaire",
      description: "Le Soleil et les planètes en orbite",
      parts: [
        { id: "soleil", label: "Soleil", description: "Étoile centrale" },
        { id: "planete_0", label: "Mercure", description: "1ère planète" },
        { id: "planete_1", label: "Vénus", description: "2ème planète" },
        { id: "planete_2", label: "Terre", description: "3ème planète" },
        { id: "planete_3", label: "Mars", description: "4ème planète" },
      ],
    };
  }

  // Schémas scientifiques existants (SVT / physique-chimie)
  if (/cellule.*animale|cellule.*v[ée]g[ée]tale|membrane.*cytoplasm/.test(text)) {
    return { type: "science_schema", concept: "cellule", title: "La cellule", description: "Structure de la cellule", parts: [
      { id: "membrane", label: "Membrane", description: "Enveloppe de la cellule" },
      { id: "nucleus", label: "Noyau", description: "Contient l'ADN" },
      { id: "mitochondrie", label: "Mitochondrie", description: "Usine à énergie" },
      { id: "vacuole", label: "Vacuole", description: "Réservoir" },
      { id: "ribosome", label: "Ribosomes", description: "Synthèse des protéines" },
    ]};
  }
  if (/atome.*noyau|electron.*proton|neutron|mod[èe]le atomique/.test(text)) {
    return { type: "science_schema", concept: "atome", title: "L'atome", description: "Noyau et électrons en orbite", parts: [
      { id: "noyau", label: "Noyau", description: "Protons + neutrons" },
      { id: "electron", label: "Électrons", description: "Charge négative en orbite" },
    ]};
  }
  if (/photosynth[èe]se|chloroplaste|chlorophylle/.test(text)) {
    return { type: "science_schema", concept: "photosynthese", title: "La photosynthèse", description: "Conversion de l'énergie lumineuse", parts: [
      { id: "lumiere", label: "Lumière", description: "Énergie solaire" },
      { id: "chloroplaste", label: "Chloroplaste", description: "Lieu de la photosynthèse" },
      { id: "co2", label: "CO₂", description: "Dioxyde de carbone absorbé" },
      { id: "o2", label: "O₂", description: "Oxygène rejeté" },
      { id: "glucose", label: "Glucose", description: "Sucre produit" },
    ]};
  }
  if (/neurone|dendrite|axon|synapse|potentiel d'action/.test(text)) {
    return { type: "science_schema", concept: "neurone", title: "Le neurone", description: "Cellule nerveuse", parts: [
      { id: "soma", label: "Soma", description: "Corps cellulaire" },
      { id: "dendrite", label: "Dendrites", description: "Reçoivent les signaux" },
      { id: "axon", label: "Axone", description: "Transmet le signal" },
      { id: "myeline", label: "Myéline", description: "Gaine isolante" },
      { id: "synapse", label: "Synapse", description: "Junction entre neurones" },
    ]};
  }

  return null;
}

// Compute all descendants of a node (subtree) from edges
function getSubtree(nodeId, edges) {
  const result = new Set([nodeId]);
  const queue = [nodeId];
  while (queue.length) {
    const cur = queue.shift();
    edges.filter(e => e.source === cur).forEach(e => {
      if (!result.has(e.target)) { result.add(e.target); queue.push(e.target); }
    });
  }
  return result;
}

// Compute all ancestors of a node (path to root) from edges
function getAncestors(nodeId, edges) {
  const result = new Set();
  let cur = nodeId;
  const visited = new Set();
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    const parent = edges.find(e => e.target === cur)?.source;
    if (parent) { result.add(parent); cur = parent; }
    else break;
  }
  return result;
}

// BFS order from root — parent before child (used for progressive reveal fallback)
function getBFSOrder(nodes, edges) {
  const childrenMap = new Map();
  const parentMap = new Map();
  (edges || []).forEach(e => {
    if (!childrenMap.has(e.source)) childrenMap.set(e.source, []);
    childrenMap.get(e.source).push(e.target);
    if (!parentMap.has(e.target)) parentMap.set(e.target, e.source);
  });
  let root = nodes.find(n => (n.data?.type) === "topic") || nodes.find(n => !parentMap.has(n.id)) || nodes[0];
  if (!root) return [];
  const order = [];
  const visited = new Set();
  const queue = [root.id];
  visited.add(root.id);
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    (childrenMap.get(id) || []).forEach(cid => {
      if (!visited.has(cid) && nodes.some(n => n.id === cid)) {
        visited.add(cid);
        queue.push(cid);
      }
    });
  }
  return order;
}

// La bibliothèque dépose le cours complet en session avant d'ouvrir la séance :
// l'URL, elle, ne peut pas transporter un texte long sans être tronquée.
function readHandoffCourseText() {
  try {
    const stored = sessionStorage.getItem("tutor_course_text") || "";
    if (stored) sessionStorage.removeItem("tutor_course_text");
    return stored;
  } catch {
    return "";
  }
}

export default function TutorSessionPage() {
  const navigate = useNavigate();
  const { profile: studentProfile } = useStudentProfile();
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get("session");
  // Lu une seule fois : le cours déposé en session est consommé à l'ouverture.
  const [courseTextParam, setCourseTextParam] = useState(() => urlParams.get("course") || readHandoffCourseText());
  const courseNameParam = urlParams.get("name");
  const subjectParam = urlParams.get("subject");
  const startModeParam = urlParams.get("mode");

  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(!!sessionId);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [startSeed, setStartSeed] = useState(null);
  const [visualKey, setVisualKey] = useState(null);
  const visualKeyRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [flowNodes, setFlowNodes] = useState([]);
  const [flowEdges, setFlowEdges] = useState([]);
  const [activeNodeIds, setActiveNodeIds] = useState([]);
  const [activeEdgeIds, setActiveEdgeIds] = useState([]);
  const [revealedNodeIds, setRevealedNodeIds] = useState(null); // null = show all; array = progressive reveal
  const [deepenNodeId, setDeepenNodeId] = useState(null);
  const [deepenRequest, setDeepenRequest] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [pastSessions, setPastSessions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [chatKey, setChatKey] = useState(0); // force remount on new chat
  const [resumeMessages, setResumeMessages] = useState(null);
  const [showPDF, setShowPDF] = useState(false);
  const [currentMessages, setCurrentMessages] = useState([]);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem("tutor_view_mode") || "mindmap");
  const [mobileView, setMobileView] = useState("chat");
  const [mascotMood, setMascotMood] = useState({ mood: "reflechit", label: "On révise ! 📚" });
  const [wbCards, setWbCards] = useState([]);
  const [wbSchemas, setWbSchemas] = useState([]);
  const [wbTables, setWbTables] = useState([]);
  const [wbDiagrams, setWbDiagrams] = useState([]);
  const [wbVisualizations, setWbVisualizations] = useState([]);
  const [injectedPrompt, setInjectedPrompt] = useState("");
  const [injectNonce, setInjectNonce] = useState(0);
  // wbProgress is a REF (not state) — updated ~60×/sec during TTS.  If it were
  // state, every tick would re-render the ENTIRE page (including FlowMindMap
  // in mind-map mode where progress is irrelevant), causing massive lag.
  // BoardCanvasView polls this ref via its own internal rAF loop.
  const wbProgressRef = useRef(0);
  const [showRating, setShowRating] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showExercises, setShowExercises] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [showLearnerProfile, setShowLearnerProfile] = useState(false);
  const [evalMode, setEvalMode] = useState(null);
  const [evalSeed, setEvalSeed] = useState(null);

  // Arrivée depuis l'accueil du tuteur : « corriger mon évaluation » ou
  // « évaluation en conditions d'examen » ouvre directement le bon format.
  useEffect(() => {
    const mode = urlParams.get("eval") || (urlParams.get("mode") === "mine" ? "mine" : null);
    if (mode === "mine" || mode === "exam") {
      setEvalMode(mode);
      setShowEvaluation(true);
    }
  }, []);
  const [showTakeaways, setShowTakeaways] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const sessionRef = useRef(null);
  const saveTimerRef = useRef(null);
  const flowNodesRef = useRef([]);
  const flowEdgesRef = useRef([]);
  const wbProgressLockedRef = useRef(false);
  const wbProgressFallbackRef = useRef(null);
  const wbCardsRef = useRef([]);
  const [paused, setPaused] = useState(false);
  const lastOralRef = useRef("");
  const lastTriggersRef = useRef([]);
  const revealedSetRef = useRef(new Set());
  const currentTriggersRef = useRef([]);
  const [mapStats, setMapStats] = useState(null); // debug : nœuds reçus / révélés
  const [highlightedNodeId, setHighlightedNodeId] = useState(null);
  const [highlightedParentId, setHighlightedParentId] = useState(null);
  const [rangesDebug, setRangesDebug] = useState(null);
  const rangesRef = useRef(null);
  const highlightedNodeIdRef = useRef(null);
  const highlightedParentIdRef = useRef(null);
  const deepenNodeIdRef = useRef(null);
  const pausedHighlightRef = useRef(false);
  const [chatMode, setChatMode] = useState(() => {
    try { return localStorage.getItem("tutor_chat_mode") === "open" ? "open" : "bar"; }
    catch { return "bar"; }
  });

  // Calculatrice du tuteur : s'ouvre d'elle-même quand la question posée
  // demande un vrai calcul dans une matière scientifique (une seule fois
  // par question, et refermable par l'élève).
  const [calcOpen, setCalcOpen] = useState(false);
  const calcSeenRef = useRef(null);
  useEffect(() => {
    const last = [...currentMessages].reverse().find((m) => m.role === "assistant" && !m.isError);
    if (!last?.content) return;
    const key = `${currentMessages.length}:${last.content.slice(0, 60)}`;
    if (calcSeenRef.current === key) return;
    calcSeenRef.current = key;
    if (needsCalculator(last.content, session?.subject || subjectParam)) setCalcOpen(true);
  }, [currentMessages, session?.subject, subjectParam]);

  // Load existing session or create shell
  useEffect(() => {
    if (sessionId) {
      base44.entities.TutorSession.filter({ id: sessionId }).then((res) => {
        const s = res?.[0];
        if (s) {
          setSession(s);
          sessionRef.current = s;
          // La clé de séance du tuteur visuel est restaurée : la reprise retrouve
          // la même carte, la même question en attente et les mêmes acquis.
          visualKeyRef.current = s.visual_session_key || null;
          setVisualKey(s.visual_session_key || null);
          if (s.visual_session_key) applyVisualSessionKey(s.visual_session_key);
          flowNodesRef.current = s.flow_nodes || [];
          flowEdgesRef.current = s.flow_edges || [];
          setFlowNodes(s.flow_nodes || []);
          setFlowEdges(s.flow_edges || []);
          setRevealedNodeIds(null);
          // Rechargement : le fil de la séance et les progressions sont restaurés.
          if (Array.isArray(s.messages) && s.messages.length) setResumeMessages(s.messages);
        }
        setLoadingSession(false);
      }).catch(() => setLoadingSession(false));
    } else {
      // New session — inject dynamic welcome message if chapter context is provided
      const welcomeText = courseTextParam
        ? `Coucou ! Je vois qu'on révise « ${courseNameParam} » en ${subjectParam}. J'ai bien reçu ta fiche. Dis-moi, quelle question as-tu ? 🌸`
        : `Coucou ! On travaille « ${courseNameParam} » en ${subjectParam}. Dis-moi ce que tu veux comprendre ou réviser, et on commence. 🌸`;
      const welcomeMessages = (courseNameParam && subjectParam)
        ? [{ role: "assistant", content: welcomeText, timestamp: new Date().toISOString() }]
        : [];
      const s = { title: courseNameParam || "Nouvelle session", course_text: courseTextParam || "", messages: welcomeMessages, flow_nodes: [], flow_edges: [] };
      setSession(s);
      sessionRef.current = s;
      if (welcomeMessages.length) setResumeMessages(welcomeMessages);
    }
  }, [sessionId]);

  // ── Trigger-based reveal ── a node is revealed the instant its label is
  // pronounced. No queue, no delay, no cap, no BFS fallback. The node + its
  // ancestors are revealed, and it becomes the sticky active (highlighted) node.
  const handleReveal = useCallback((nodeId, method) => {
    if (!nodeId || !flowNodesRef.current.some(n => n.id === nodeId)) return;
    const ancestors = getAncestors(nodeId, flowEdgesRef.current);
    const toReveal = [nodeId, ...ancestors].filter(id =>
      !revealedSetRef.current.has(id) && flowNodesRef.current.some(n => n.id === id)
    );
    toReveal.forEach(id => revealedSetRef.current.add(id));
    // Always setRevealedNodeIds with a NEW array copy to force re-render
    setRevealedNodeIds(Array.from(revealedSetRef.current));
    // Sticky highlight — stays until another node is named
    setActiveNodeIds([nodeId]);
    const edge = flowEdgesRef.current.find(e => e.target === nodeId);
    if (edge) setActiveEdgeIds([edge.id]);
    // Debug log
    const node = flowNodesRef.current.find(n => n.id === nodeId);
    const label = node?.data?.label || "";
    const level = getAncestors(nodeId, flowEdgesRef.current).size;
    const trigger = currentTriggersRef.current.find(t => t.node_id === nodeId);
    console.log(`[Reveal] "${label}" — level ${level} — charIndex ${trigger?.charIndex} — method ${method} — at ${new Date().toISOString()}`);
  }, []);

  const handleEnd = useCallback(() => {
    // Fin de la parole : les animations se figent sur leur dernière scène.
    setSpeechProgress(1);
    // Aucune tâche post-voix : generateFullMindmap a été supprimé du flux.
    // La carte vient entièrement de la réponse principale (mindmap_update).
    // Clear highlight after ~1s, except in deepen mode (keep target highlighted)
    if (!deepenNodeIdRef.current) {
      setTimeout(() => {
        if (!deepenNodeIdRef.current && !pausedHighlightRef.current) {
          highlightedNodeIdRef.current = null;
          highlightedParentIdRef.current = null;
          setHighlightedNodeId(null);
          setHighlightedParentId(null);
          setActiveNodeIds([]);
          setActiveEdgeIds([]);
        }
      }, 1000);
    }
    // Fin de l'explication : les idées dont l'ancre n'a pas été retrouvée dans
    // le texte parlé apparaissent quand même — la carte ne perd aucune branche.
    setTimeout(() => {
      const missing = flowNodesRef.current
        .map((n) => n.id)
        .filter((id) => !revealedSetRef.current.has(id));
      if (!missing.length) return;
      missing.forEach((id) => revealedSetRef.current.add(id));
      setRevealedNodeIds(Array.from(revealedSetRef.current));
    }, 700);
  }, []);

  const { speak, stop, pause, resume, speaking, voiceEnabled, toggleVoice, analyserRef, voiceUnavailable } = useSpeech(handleReveal, handleEnd);
  const mountedRef = useRef(true);

  // Clear deepen highlight when speech ends
  useEffect(() => {
    if (!speaking && deepenNodeId) {
      const t = setTimeout(() => setDeepenNodeId(null), 1500);
      return () => clearTimeout(t);
    }
  }, [speaking, deepenNodeId]);

  // Track deepenNodeId in a ref for use in callbacks with stable deps
  useEffect(() => { deepenNodeIdRef.current = deepenNodeId; }, [deepenNodeId]);
  // Track paused state for freezing highlight during pause
  useEffect(() => { pausedHighlightRef.current = paused; }, [paused]);

  // ── Voice-position-driven highlight ── the active node is the one whose
  // range contains the current voice position (same positions as reveal).
  // Only one node active at a time; its parent gets a light contour.
  // Frozen during pause; cleared 1s after speech ends (except deepen mode).
  const handlePosition = useCallback((pos) => {
    // Position réelle de la voix : les animations s'y calent phrase par phrase.
    setSpeechPosition(pos);
    if (pausedHighlightRef.current) return; // freeze during pause
    const ranges = rangesRef.current;
    if (!ranges || ranges.size === 0) return;

    // Intro / question finale : si on est avant la première ancre ou après la
    // dernière, on surligne la racine (ou rien si pas de racine).
    const triggers = currentTriggersRef.current;
    if (triggers?.length) {
      const firstTrigger = triggers.reduce((min, t) => Math.min(min, t.charIndex), Infinity);
      const lastTrigger = triggers.reduce((max, t) => Math.max(max, t.charIndex), 0);
      if (pos < firstTrigger || pos > lastTrigger + 30) {
        const root = flowNodesRef.current.find(n => (n.data?.type) === "topic");
        if (root && revealedSetRef.current.has(root.id)) {
          if (root.id !== highlightedNodeIdRef.current) {
            highlightedNodeIdRef.current = root.id;
            highlightedParentIdRef.current = null;
            setHighlightedNodeId(root.id);
            setHighlightedParentId(null);
          }
          return;
        }
        // Pas de racine → rien
        if (highlightedNodeIdRef.current !== null) {
          highlightedNodeIdRef.current = null;
          highlightedParentIdRef.current = null;
          setHighlightedNodeId(null);
          setHighlightedParentId(null);
        }
        return;
      }
    }

    let { activeId, parentId } = getActiveAtPosition(
      pos, ranges, flowNodesRef.current, flowEdgesRef.current, revealedSetRef.current
    );
    // Deepen mode: highlight the target when no sub-branch is active
    if (!activeId && deepenNodeIdRef.current) {
      activeId = deepenNodeIdRef.current;
      parentId = null;
    }
    if (activeId !== highlightedNodeIdRef.current) {
      highlightedNodeIdRef.current = activeId;
      highlightedParentIdRef.current = parentId;
      setHighlightedNodeId(activeId);
      setHighlightedParentId(parentId);
    }
  }, []);

  // Cleanup on unmount: cut ALL audio & speech synthesis the instant the user
  // leaves the tutor page — the tuteur goes completely silent.
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      stop();
      if (wbProgressFallbackRef.current) clearTimeout(wbProgressFallbackRef.current);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // Maintient wbCardsRef synchronisé avec l'état wbCards — garantit que le calcul
  // de position (yOffset) lit toujours la liste la plus récente, même si plusieurs
  // réponses IA arrivent dans le même tick (évite l'empilement au même endroit).
  useEffect(() => { wbCardsRef.current = wbCards; }, [wbCards]);

  function handleNewChat() {
    // If the current session has messages and an ID, ask for a rating first
    if (sessionRef.current?.messages?.length >= 2 && sessionRef.current?.id) {
      setShowRating(true);
      return;
    }
    doNewChat();
  }

  function doNewChat() {
    const s = { title: "Nouvelle session", course_text: "", messages: [], flow_nodes: [], flow_edges: [] };
    sessionRef.current = s;
    visualKeyRef.current = null;
    setVisualKey(null);
    setSessionStarted(false);
    setStartSeed(null);
    flowNodesRef.current = [];
    flowEdgesRef.current = [];
    setSession(s);
    setFlowNodes([]);
    setFlowEdges([]);
    setActiveNodeIds([]);
    setActiveEdgeIds([]);
    setRevealedNodeIds(null);
    setDeepenNodeId(null);
    setResumeMessages(null);
    setPaused(false);
    setMapStats(null);
    setHighlightedNodeId(null);
    setHighlightedParentId(null);
    setRangesDebug(null);
    highlightedNodeIdRef.current = null;
    highlightedParentIdRef.current = null;
    rangesRef.current = null;
    lastOralRef.current = "";
    lastTriggersRef.current = [];
    revealedSetRef.current = new Set();
    currentTriggersRef.current = [];
    wbCardsRef.current = [];
    setWbCards([]);
    setWbSchemas([]);
    setWbTables([]);
    setWbDiagrams([]);
    setWbVisualizations([]);
    setChatKey((k) => k + 1);
    // Clear session from URL — la clé de séance du tuteur visuel repart à zéro
    const url = new URL(window.location);
    url.searchParams.delete("session");
    url.searchParams.delete("vkey");
    window.history.replaceState({}, "", url.toString());
  }

  async function handleRatingSubmit(rating, comment) {
    try {
      if (sessionRef.current?.id) {
        await base44.entities.TutorSession.update(sessionRef.current.id, { rating, rating_comment: comment });
      }
    } catch (e) { console.error("Rating save failed", e); }
    setShowRating(false);
    doNewChat();
  }

  async function handleShowHistory() {
    setShowHistory(true);
    setLoadingHistory(true);
    const sessions = await base44.entities.TutorSession.list("-updated_date", 20);
    setPastSessions(sessions || []);
    setLoadingHistory(false);
  }

  async function exportSessionPNG(session) {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const div = document.createElement("div");
      div.style.padding = "40px";
      div.style.background = "white";
      div.style.width = "800px";
      div.style.fontFamily = "sans-serif";
      div.innerHTML = `
        <h1 style="font-size:24px;margin-bottom:8px;">${session.title || "Session"}</h1>
        <p style="color:#888;font-size:12px;margin-bottom:20px;">${new Date(session.created_date).toLocaleDateString("fr-FR")}</p>
        ${(session.messages || []).map((m) => `
          <div style="margin-bottom:12px;padding:10px;border-radius:8px;background:${m.role === "user" ? "#FEF3C7" : "#F3F4F6"};">
            <strong style="font-size:12px;color:${m.role === "user" ? "#92400E" : "#6D28D9"};">${m.role === "user" ? "Élève" : "Georgie"}:</strong>
            <p style="margin-top:4px;font-size:14px;white-space:pre-wrap;">${(m.content || "").replace(/</g, "&lt;")}</p>
          </div>
        `).join("")}
      `;
      document.body.appendChild(div);
      const canvas = await html2canvas(div, { scale: 2 });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${(session.title || "session").replace(/[^a-zA-Z0-9]/g, "_")}.png`;
      a.click();
      div.remove();
    } catch (e) { console.error(e); }
  }

  async function exportSessionPDF(session) {
    try {
      await exportSessionPdf({ session });
    } catch (e) {
      console.error("Export PDF de la séance impossible", e);
    }
  }

  function handleResumeSession(s) {
    setSession(s);
    sessionRef.current = s;
    visualKeyRef.current = s.visual_session_key || null;
    setVisualKey(s.visual_session_key || null);
    setSessionStarted(true);
    setStartSeed(null);
    flowNodesRef.current = s.flow_nodes || [];
    flowEdgesRef.current = s.flow_edges || [];
    setFlowNodes(s.flow_nodes || []);
    setFlowEdges(s.flow_edges || []);
    setRevealedNodeIds(null);
    setResumeMessages(s.messages || []);
    setChatKey((k) => k + 1);
    setShowHistory(false);
    const url = new URL(window.location);
    url.searchParams.set("session", s.id);
    if (s.visual_session_key) url.searchParams.set("vkey", s.visual_session_key);
    else url.searchParams.delete("vkey");
    window.history.replaceState({}, "", url.toString());
  }

  // Clé de séance du tuteur visuel : enregistrée avec la session de tutorat dès
  // qu'elle est connue, pour que la reprise depuis l'historique retrouve la séance.
  function handleVisualSessionKey(key) {
    if (!key) return;
    visualKeyRef.current = key;
    setVisualKey(key);
    if (sessionRef.current) {
      sessionRef.current = { ...sessionRef.current, visual_session_key: key };
      if (sessionRef.current.id) saveSession({ visual_session_key: key });
    }
  }

  function saveSession(updatedData) {
    // Debounce saves — cancel pending save, schedule a new one
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        const payload = {
          ...sessionRef.current,
          visual_session_key: visualKeyRef.current || sessionRef.current?.visual_session_key || "",
          ...updatedData,
        };
        if (sessionRef.current?.id) {
          await base44.entities.TutorSession.update(sessionRef.current.id, payload);
        } else {
          const created = await base44.entities.TutorSession.create(payload);
          sessionRef.current = created;
          setSession(created);
          const url = new URL(window.location);
          url.searchParams.set("session", created.id);
          window.history.replaceState({}, "", url.toString());
        }
      } catch (e) {
        console.error("Save failed", e);
      }
      setSaving(false);
    }, 800);
  }

  // Instant sync: the moment the student sends a chapter question, build the
  // mandatory initial structure — 1 central TOPIC bubble + 3 CONCEPT branches
  // positioned under it — so the canvas is never empty or single-bubble.
  // Branch labels start as "…" and are replaced by REAL axis names via a fast
  // LLM call (no generic "À explorer" placeholders).
  // ── Racine de secours unique ── créée dès l'envoi de la première question,
  // avec le sujet de la question (2 à 4 mots, jamais « non/oui/ok »).
  // Si l'IA renvoie sa propre racine, applyNodesFromResponse la dédupliquera.
  function handlePromptSent(text, engine) {
    setSessionStarted(true);
    // Carte skeleton de chargement — "Georgie écrit…" pendant que l'IA réfléchit
    const skelTs = Date.now();
    const skel = {
      id: `skeleton_${skelTs}`,
      // Le titre porte le SUJET DE L'ÉLÈVE : le nom du chapitre (contexte de session)
      // ne sert que de repli, jamais de titre à la place de sa question.
      title: (text || courseNameParam || "Synthèse").replace(/\.[^.]+$/, "").slice(0, 42),
      bullets: [],
      formula: null,
      isSkeleton: true,
    };
    wbCardsRef.current = [...wbCardsRef.current, skel];
    setWbCards((prev) => [...prev, skel]);

    // Racine de secours : canevas vide + question réelle (pas un mot-court).
    const isShort = /^(non|oui|ok|d'accord|dac|continue|suite|vas-y|c'est bon|ouais|nan|ouep|yes|no|peut-être|je sais pas|sais pas|compris|c'est clair|c'est flou|c'est confus|explique autrement|repète|répète|reexplique|réexplique|j'ai pas compris|je comprends pas|pas compris)$/i.test(String(text || "").trim());
    // Tuteur visuel : l'agent fournit lui-même le nœud central nommé d'après la
    // notion — on ne crée pas de racine à partir du texte brut de l'élève.
    if (engine === "tuteur_visuel") return;
    if (flowNodesRef.current.length === 0 && text && !isShort) {
      const rawTopic = (courseNameParam || text || "").trim().replace(/\.[^.]+$/, "");
      const label = rawTopic.slice(0, 42) || "Nouvelle notion";
      const topicNode = { id: `topic_${Date.now()}`, data: { label, type: "topic" }, position: null };
      flowNodesRef.current = [topicNode];
      flowEdgesRef.current = [];
      setFlowNodes([topicNode]);
      setFlowEdges([]);
      revealedSetRef.current = new Set([topicNode.id]);
      setRevealedNodeIds([topicNode.id]);
    }
  }

  // Quick LLM call — returns the real chapter name + 1 concrete study axis (assimilation progressive).
  // ── Filtre anti-bavardage RENFORCÉ ── exclut les répliques conversationnelles
  // de Georgie (accroches, transitions, consignes, questions) pour qu'elles
  // n'apparaissent JAMAIS sur le Tableau Blanc, uniquement dans le chat.
  // Une puce de Tableau Blanc DOIT être un concept de cours synthétique.
  const CHITCHAT_WORDS = [
    "très bien", "voyons", "je vais", "on va", "bonjour", "d'accord", "parfait",
    "ok", "alors", "regarde", "dis-moi", "est-ce que", "tu vois", "bien sûr",
    "absolument", "certainement", "écoute", "super", "génial", "excellent",
    "parfaitement", "je te pose", "vérifions", "passons à", "continuons",
    "récapitulons", "voyons si", "voyons maintenant", "on va voir", "voici",
    "voilà", "donc", "ensuite", "maintenant", "pour commencer", "en gros",
    "en résumé", "bref", "vois-tu", "comprends-tu", "es-tu prêt", "prêt",
    "c'est parti", "allons-y", "on commence", "commençons", "je t'explique",
    "je vais t'expliquer", "laisse-moi", "attends", "attends un peu",
    "c'est-à-dire", "autrement dit", "pour faire simple", "imagine",
    "pense à", "n'oublie pas", "souviens-toi", "retiens bien",
  ];
  const GREETING_PATTERNS = [
    /^(bonjour|salut|coucou|hey|yo|bienvenue|bonsoir)\b/i,
    /^(merci|bravo|félicitations|chapeau)\b/i,
  ];
  function isChitChat(text) {
    const t = String(text || "").trim();
    if (!t) return true;
    const low = t.toLowerCase();
    // Les puces longues sont du contenu de cours — on ne les filtre JAMAIS,
    // même si elles contiennent un mot conversationnel ("donc", "ensuite"...).
    if (t.length > 60) return false;
    // 1. Salutations / remerciements en début de phrase → bavardage
    if (GREETING_PATTERNS.some((re) => re.test(t))) return true;
    // 2. Phrase courte qui COMMENCE par du bavardage conversationnel
    if (CHITCHAT_WORDS.some((w) => low.startsWith(w))) return true;
    // 3. Question courte purement conversationnelle ("Tu as compris ?", "Prêt ?")
    if (/\?/.test(t) && t.length < 40) return true;
    return false;
  }

  // ── Pause / Reprendre — bouton flottant PERSISTANT (bas de l'écran) ──
  // L'élève met en pause : la voix s'arrête MAIS le bouton reste affiché
  // (bascule vers "Reprendre") pour qu'il puisse relancer la lecture quand
  // il le souhaite. Aucun pop-up, aucun code de reprise.
  function handlePause() {
    pause();
    setPaused(true);
  }

  function handleResume() {
    setPaused(false);
    // Une seule petite phrase pour rappeler où la lecture s'est arrêtée,
    // puis la voix reprend exactement au même endroit.
    const node =
      flowNodesRef.current.find((n) => n.id === highlightedNodeIdRef.current) ||
      [...flowNodesRef.current].reverse().find((n) => revealedSetRef.current.has(n.id));
    const label = String(node?.data?.label || "").trim();
    resume(label ? `On reprend sur « ${label} ».` : "On reprend là où on s'était arrêté.");
  }

  // ── Deepen a node ── click on a mindmap node triggers a focused AI request
  // that adds sub-branches + a schema without touching existing nodes.
  function handleNodeDeepen(node) {
    stop();
    setDeepenNodeId(node.id);
    setDeepenRequest({
      targetNode: node,
      allNodes: flowNodesRef.current,
      courseText: sessionRef.current?.course_text || courseTextParam || "",
      nonce: Date.now(),
    });
  }

  // ── Deepen response handler ── adds sub-nodes + schema without touching
  // existing nodes, reveals them synced with voice, recenters on the target.
  function handleDeepenResponse({ messages, mindmap_update, teaching_sequence, reply, oralText, deepenTargetId, deepenSchema, isError, whiteboard }) {
    // Garde d'erreur : un message d'erreur ne modifie ni la carte ni le tableau.
    if (abortOnErrorResponse(isError)) {
      setCurrentMessages(messages);
      return;
    }

    // Snapshot de la carte : si une exception survient pendant le traitement,
    // la carte revient exactement à son état précédent.
    const prevNodes = flowNodesRef.current;
    const prevEdges = flowEdgesRef.current;
    try {
    // 1. Fusion des nœuds et arêtes + réparation des parents via la fonction unique.
    //    Le parent par défaut d'une sous-branche d'approfondissement = deepenTargetId.
    const { newNodes, newEdges } = applyNodesFromResponse({
      mindmap_update,
      defaultParentId: deepenTargetId,
      targetNodeId: deepenTargetId,
      messageType: "not_understood",
      skipTopic: true,
    });

    // 2. Store schema in the target node
    let nodesWithSchema = newNodes;
    if (deepenSchema?.steps?.length) {
      nodesWithSchema = newNodes.map(n =>
        n.id === deepenTargetId ? { ...n, data: { ...n.data, schema: deepenSchema } } : n
      );
    }
    flowNodesRef.current = nodesWithSchema;
    flowEdgesRef.current = newEdges;
    setFlowNodes(nodesWithSchema);
    setFlowEdges(newEdges);

    // 3. Initialize reveal via la fonction unique (anciens nœuds + racine + cible).
    initRevealedSet(nodesWithSchema, deepenTargetId);

    // 4. Set deepen highlight + recenter
    setDeepenNodeId(deepenTargetId);

    // 5. Build reveal triggers from the oral text + all node labels
    // Clean the text BEFORE computing reveal positions so charIndex values
    // match the cleaned text that speak() will actually chunk and speak.
    const ttsText = cleanTextForTTS(oralText || reply || "");
    const { fullText: revealText, triggers, stats: revealStats } = computeRevealOrder(ttsText, nodesWithSchema, newEdges);
    currentTriggersRef.current = triggers;
    lastTriggersRef.current = triggers;
    rangesRef.current = computeHighlightRanges(triggers, nodesWithSchema, newEdges, revealText.length);
    setRangesDebug(formatRangesForDebug(rangesRef.current, nodesWithSchema));
    setMapStats(revealStats);
    console.log(`[MapStats] nœuds=${revealStats.total} ancres_trouvées=${revealStats.found} masqués=${revealStats.hidden}`);

    // 5b. Mark nodes as "explained" (revealed during this speech) or "announced"
    const explainedIds = new Set(triggers.map(t => t.node_id));
    let finalNodes = nodesWithSchema.map(n => {
      const isExplained = explainedIds.has(n.id);
      const currentStatus = n.data?.status;
      const status = isExplained ? "explained" : (currentStatus || "announced");
      return { ...n, data: { ...n.data, status } };
    });
    // Bloc visuel de l'approfondissement embarqué dans le nœud ciblé.
    finalNodes = withBlockOnNodes(finalNodes, whiteboard?.block, new Set(nodesWithSchema.map(n => n.id)), deepenTargetId);
    flowNodesRef.current = finalNodes;
    setFlowNodes(finalNodes);

    // 6. Speak with triggers — nodes are revealed when their label is pronounced
    setCurrentMessages(messages);
    lastOralRef.current = ttsText;
    setPaused(false);
    if (wbProgressFallbackRef.current) clearTimeout(wbProgressFallbackRef.current);
    wbProgressLockedRef.current = false;
    wbProgressRef.current = 0;
    beginSpeechTurn(revealText);
    speak(revealText, triggers, (p) => {
      if (wbProgressLockedRef.current) return;
      wbProgressRef.current = p;
      setSpeechProgress(p);
    }, handlePosition).catch((e) => console.error("[TTS] deepen speak() rejected", e));
    wbProgressFallbackRef.current = setTimeout(() => {
      if (wbProgressRef.current === 0) { wbProgressLockedRef.current = true; wbProgressRef.current = 1; }
    }, 2000);

    // 7. Save session
    const updatedSession = { ...sessionRef.current, messages, flow_nodes: finalNodes, flow_edges: newEdges };
    sessionRef.current = updatedSession;
    saveSession(updatedSession);
    } catch (graphErr) {
      // Exception pendant le traitement : le texte de Georgie reste dans le chat,
      // la carte revient à son état précédent (aucune bulle ajoutée à moitié).
      console.error("[Mindmap] approfondissement interrompu — carte inchangée", graphErr);
      flowNodesRef.current = prevNodes;
      flowEdgesRef.current = prevEdges;
      setFlowNodes(prevNodes);
      setFlowEdges(prevEdges);
      setCurrentMessages(messages);
    }
  }

  // ── Garde d'erreur ── un message d'erreur n'ajoute JAMAIS de nœud, de carte
  // ni de schéma. On vide la file de révélation et on retourne avant toute
  // mutation de la carte ou du tableau.
  function abortOnErrorResponse(isError) {
    if (!isError) return false;
    if (wbProgressFallbackRef.current) { clearTimeout(wbProgressFallbackRef.current); wbProgressFallbackRef.current = null; }
    wbProgressLockedRef.current = true;
    wbProgressRef.current = 0;
    currentTriggersRef.current = [];
    lastTriggersRef.current = [];
    rangesRef.current = null;
    setRangesDebug(null);
    return true;
  }

  // ── Filtre anti-placeholder ── l'IA renvoie parfois des nœuds vides ou
  // génériques ("Nouveau concept 1", "Dévelop...", "In...", "À explorer").
  // On les rejette pour ne pas polluer le canevas avec des bulles inutiles.
  const GARBAGE_RE = /^(nouveau concept|nouvelle branche|dévelop\.?\.?\.?|in\.?\.?\.?|à explorer|\.{2,}|…)$/i;
  function isGarbageLabel(lbl) {
    const s = String(lbl || "").trim();
    if (!s || s.length < 2) return true;
    if (GARBAGE_RE.test(s)) return true;
    if (/\.{2,}$/.test(s)) return true; // truncated "Dévelop..."
    return false;
  }
  // Mots de réponse courts qui ne doivent JAMAIS devenir un label de nœud
  const RESPONSE_WORDS = /^(non|oui|ok|d'accord|dac|pas compris|je comprends pas|j'ai pas compris|continue|suite|vas-y|c'est bon|ouais|nan|ouep|yes|no|peut-être|je sais pas|sais pas|compris|c'est clair|c'est flou|c'est confus|explique autrement|repète|répète|reexplique|réexplique|oui c'est bon|non pas vraiment)$/i;

  // Normalisation de label pour l'anti-doublon : minuscules, sans accents, singulier.
  function normalizeLabel(s) {
    const n = (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (n.endsWith("aux")) return n.slice(0, -3) + "a";
    if (n.length > 3 && /[sx]$/.test(n)) return n.slice(0, -1);
    return n;
  }

  // ── Fusion unique des nœuds et arêtes + réparation des parents ──
  // Utilisée par handleAIResponse, handleDeepenResponse et la reprise de session.
  // Accepte un parentId qui pointe vers un nœud d'une réponse précédente
  // (repairParents le rattache au bon parent existant).
  // Options :
  //   - defaultParentId : parent par défaut des nœuds sans parentId (deepen)
  //   - skipTopic : true → ne crée jamais de nouvelle racine (deepen)
  // Retourne { newNodes, newEdges, skippedTopicIds, idAlias }.
  function applyNodesFromResponse({ mindmap_update, messageType, targetNodeId = null, defaultParentId = null, skipTopic = false }) {
    let newNodes = [...flowNodesRef.current];
    let newEdges = [...flowEdgesRef.current];
    const skippedTopicIds = new Set();
    const idAlias = new Map(); // id renvoyé par l'IA → id du nœud existant au même label

    try {
      if (Array.isArray(mindmap_update?.add_nodes) && mindmap_update.add_nodes.length) {
        const hasTopic = newNodes.some(n => (n.data?.type) === "topic");
        for (const n of mindmap_update.add_nodes) {
          if (!newNodes.find((x) => x.id === n.id)) {
            const d = (n.data && Object.keys(n.data).length) ? n.data : {};
            const data = {
              label: d.label || n.label || n.title || "",
              type: d.type || n.type || "concept",
              parentId: d.parentId || n.parentId || n.parent || defaultParentId,
            };
            const label = (data.label || "").trim();
            if (isGarbageLabel(label)) continue;
            if (RESPONSE_WORDS.test(label)) continue;
            if ((data.type) === "topic" && (skipTopic || hasTopic || (messageType && messageType !== "new_topic"))) { skippedTopicIds.add(n.id); continue; }
            // Doublon uniquement à parent ET libellé identiques : deux branches
            // distinctes peuvent légitimement porter le même mot (« Exemple »).
            const declaredParent = data.parentId || null;
            const dup = newNodes.find(x =>
              normalizeLabel(x.data?.label || "") === normalizeLabel(label) &&
              (x.data?.parentId || null) === declaredParent
            );
            if (dup) { idAlias.set(n.id, dup.id); continue; }
            newNodes.push({ id: n.id, data: { ...data, label }, position: n.position || null });
          }
        }
      }
      if (Array.isArray(mindmap_update?.update_nodes) && mindmap_update.update_nodes.length) {
        for (const upd of mindmap_update.update_nodes) {
          const before = newNodes.find((n) => n.id === upd.id);
          if (!before) continue;
          newNodes = newNodes.map((n) => (n.id === upd.id ? { ...n, data: { ...n.data, ...upd.data } } : n));
          // Changement de parent : l'arête suit le nœud (lien toujours visible
          // vers le bon parent, jamais un lien orphelin).
          const nextParent = upd.data?.parentId;
          const prevParent = newEdges.find((e) => e.target === upd.id)?.source || before.data?.parentId || null;
          if (nextParent && nextParent !== prevParent && newNodes.some((n) => n.id === nextParent)) {
            newEdges = newEdges.filter((e) => e.target !== upd.id);
            newEdges.push({ id: `e_${nextParent}_${upd.id}`, source: nextParent, target: upd.id, label: "" });
          }
        }
      }
      if (Array.isArray(mindmap_update?.add_edges) && mindmap_update.add_edges.length) {
        for (const e of mindmap_update.add_edges) {
          const source = idAlias.get(e.source || e.from) || e.source || e.from;
          const target = idAlias.get(e.target || e.to) || e.target || e.to;
          if (!source || !target || source === target) continue;
          const id = e.id || `e_${source}_${target}`;
          if (!newEdges.find((x) => x.id === id)) {
            newEdges.push({ id, source, target, label: e.label || "" });
          }
        }
      }
    } catch (err) {
      console.error("Mindmap parsing failed — using fallback topic node", err);
    }
    // Rattache chaque nœud (y compris niveau 2+) à un parent existant.
    if (idAlias.size) newNodes = newNodes.map(n => idAlias.has(n.data?.parentId) ? { ...n, data: { ...n.data, parentId: idAlias.get(n.data.parentId) } } : n);
    if (newNodes.length) ({ nodes: newNodes, edges: newEdges } = repairParents(newNodes, newEdges, skippedTopicIds, targetNodeId || defaultParentId, messageType));

    return { newNodes, newEdges, skippedTopicIds, idAlias };
  }

  // ── Bloc visuel porté par un nœud de la carte ──
  // Le schéma SVG / tableau / KaTeX de la réponse est attaché au nœud concerné :
  // la carte mentale affiche alors le MÊME composant que le Tableau (SciBlock).
  // preferId force le nœud cible (approfondissement) ; sinon on prend le nœud
  // le plus récent de la réponse (hors nœud central), à défaut le nœud central.
  function withBlockOnNodes(nodes, block, prevIds, preferId = null) {
    if (!block) return nodes;
    const fresh = nodes.filter((n) => !prevIds.has(n.id));
    const pick =
      (preferId && nodes.find((n) => n.id === preferId)) ||
      [...fresh].reverse().find((n) => (n.data?.type || "concept") !== "topic") ||
      fresh[fresh.length - 1] ||
      nodes.find((n) => (n.data?.type || "concept") === "topic");
    if (!pick) return nodes;
    return nodes.map((n) => (n.id === pick.id ? { ...n, data: { ...n.data, block } } : n));
  }

  // ── Initialisation unique de revealedSetRef ── anciens nœuds + racine.
  // revealedNodeIds n'est JAMAIS null après une réponse (null reste réservé
  // à la reprise d'une session sauvegardée).
  function initRevealedSet(nodes, extraId = null) {
    const existingIds = new Set(nodes.map(n => n.id));
    const preserved = new Set([...revealedSetRef.current].filter(id => existingIds.has(id)));
    const rootId = nodes.find(n => (n.data?.type) === "topic")?.id || nodes[0]?.id;
    if (rootId) preserved.add(rootId);
    if (extraId) preserved.add(extraId);
    revealedSetRef.current = preserved;
    setRevealedNodeIds(Array.from(preserved));
    console.log(`[Reveal Init] total=${nodes.length} revealed=${preserved.size} revealedNodeIds=${JSON.stringify(Array.from(preserved))}`);
  }

  // Carte de secours arrivée APRÈS la réponse : elle rejoint la carte sans
  // rejouer le message ni la voix. L'élève n'attend plus un second appel au
  // modèle avant de lire et d'entendre son explication.
  function handleLateMindmap(mindmapUpdate) {
    if (!mindmapUpdate?.add_nodes?.length) return;
    try {
      const { newNodes, newEdges } = applyNodesFromResponse({
        mindmap_update: mindmapUpdate,
        messageType: null,
        targetNodeId: null,
      });
      flowNodesRef.current = newNodes;
      flowEdgesRef.current = newEdges;
      setFlowNodes(newNodes);
      setFlowEdges(newEdges);
      initRevealedSet(newNodes);
    } catch (err) {
      console.error("[Mindmap] mise à jour tardive ignorée", err);
    }
  }

  function handleAIResponse({ messages, mindmap_update, teaching_sequence, whiteboard, reply, oralText, isError, isDeepen, deepenTargetId, deepenSchema, messageType, targetNodeId, revealAll }) {
    // ── Deepen response ── add sub-nodes + schema without touching existing nodes
    if (isDeepen) {
      handleDeepenResponse({ messages, mindmap_update, teaching_sequence, reply, oralText, deepenTargetId, deepenSchema, isError, whiteboard });
      return;
    }
    // Garde d'erreur : un message d'erreur ne modifie ni la carte ni le tableau.
    if (abortOnErrorResponse(isError)) {
      setCurrentMessages(messages);
      return;
    }
    // Snapshot de la carte : si une exception survient pendant le traitement
    // (cycle du graphe, données invalides…), la carte revient à son état
    // précédent et le texte du tuteur reste affiché dans le chat.
    const prevNodes = flowNodesRef.current;
    const prevEdges = flowEdgesRef.current;
    try {
    // Clean the text BEFORE computing reveal positions so charIndex values
    // match the cleaned text that speak() will actually chunk and speak.
    const ttsText = cleanTextForTTS(oralText || reply || "");

    const lastUserMsg = messages?.filter(m => m.role === "user").slice(-1)[0];
    const isGreetingMsg = !lastUserMsg || /Demande-moi directement|Bonjour ! Je vois|^\s*(bonjour|salut|coucou)\b/i.test(lastUserMsg.content || "");
    const firstQuestion = flowNodesRef.current.length === 0 && !isGreetingMsg && !!lastUserMsg;

    // ── Fusion unique des nœuds et arêtes + réparation des parents ──
    // accepte un parentId qui pointe vers un nœud d'une réponse précédente.
    const { newNodes, newEdges, skippedTopicIds, idAlias } = applyNodesFromResponse({
      mindmap_update,
      messageType,
      targetNodeId,
    });

    flowNodesRef.current = newNodes;
    flowEdgesRef.current = newEdges;
    setFlowNodes(newNodes);
    setFlowEdges(newEdges);
    console.log(`[Mindmap Nodes Added] count=${newNodes.length} firstQuestion=${firstQuestion} at ${new Date().toISOString()}`);

    // ── Build reveal triggers from the oral text + node anchors ──
    const { fullText: revealText, triggers, stats: revealStats } = computeRevealOrder(ttsText, newNodes, newEdges);
    currentTriggersRef.current = triggers;
    lastTriggersRef.current = triggers;
    rangesRef.current = computeHighlightRanges(triggers, newNodes, newEdges, revealText.length);
    setRangesDebug(formatRangesForDebug(rangesRef.current, newNodes));
    setMapStats(revealStats);
    console.log(`[MapStats] nœuds=${revealStats.total} ancres_trouvées=${revealStats.found} masqués=${revealStats.hidden}`);

    // ── Mark nodes as "explained" (revealed during this speech) or "announced" ──
    const explainedIds = new Set(triggers.map(t => t.node_id));
    let finalNodes = newNodes.map(n => {
      const isExplained = explainedIds.has(n.id);
      const currentStatus = n.data?.status;
      const status = isExplained ? "explained" : (currentStatus || "announced");
      return { ...n, data: { ...n.data, status } };
    });
    // Le bloc visuel de la réponse est embarqué dans le nœud (même rendu que le Tableau).
    // Le schéma rejoint la branche à laquelle le serveur l'a rattaché.
    finalNodes = withBlockOnNodes(finalNodes, whiteboard?.block, new Set(prevNodes.map(n => n.id)), whiteboard?.attached_to || null);
    flowNodesRef.current = finalNodes;
    setFlowNodes(finalNodes);

    // ── "not_understood" : mettre en évidence le dernier nœud expliqué ──
    if (messageType === "not_understood") {
      const explainedNodes = finalNodes.filter(n => n.data?.status === "explained");
      const targetNode = explainedNodes[explainedNodes.length - 1] || finalNodes.find(n => n.data?.type === "topic");
      if (targetNode) setDeepenNodeId(targetNode.id);
      console.log(`[MessageClassification] type=${messageType} targetNode=${targetNode?.id} label="${targetNode?.data?.label}"`);
    } else {
      console.log(`[MessageClassification] type=${messageType || "unknown"} nodes=${finalNodes.length}`);
    }

    // ── Révélations ── le Tuteur visuel ne crée que la branche expliquée :
    // elle est affichée immédiatement, sans attendre une ancre vocale exacte.
    if (revealAll) {
      revealedSetRef.current = new Set(finalNodes.map((n) => n.id));
      setRevealedNodeIds(Array.from(revealedSetRef.current));
    } else {
      initRevealedSet(finalNodes);
    }

    // Update current messages for PDF
    setCurrentMessages(messages);

    // Infinite whiteboard: compute cumulative height to prevent text overlap.
    // Generous height estimates to prevent text overlap between cards.
    // Bullets can wrap to 2-3 lines, formulas have expression + note + example.
    const cardHeight = (c) => {
      let h = 80; // title + padding + margins (reduced)
      h += (c.bullets?.length || 0) * 48; // bullets with wrapping room (reduced)
      if (c.formula?.expression) h += 80; // formula block (reduced)
      if (c.formula?.example) h += 60; // example block (reduced)
      return h;
    };
    const yOffset = wbCardsRef.current.reduce((sum, c) => sum + cardHeight(c) + 40, 0); // 40px gap between cards (reduced)
    const newY = 80 + yOffset;

    // ── Carte du tableau blanc — TOUJOURS du contenu visible ──
    // Si le LLM renvoie un whiteboard structuré avec des puces/formule → carte structurée.
    // Sinon → on injecte le texte complet de la réponse (avec markdown **) comme contenu.
    // ── Fallback Schéma — si l'élève demande un schéma/diagramme/flux/circuit mais l'IA renvoie
    // des puces (pas de schema.steps), on convertit les puces en diagramme visuel (SchemaDiagram)
    // pour ne JAMAIS afficher de simples notes textuelles pour une demande de schéma.
    const lastUser = messages?.filter(m => m.role === "user").slice(-1)[0];
    const askedSchema = /sch[eé]ma|diagramme|flux|circuit|processus/i.test(lastUser?.content || "");
    if (askedSchema && whiteboard && !whiteboard.schema?.steps?.length && whiteboard.bullets?.length) {
      whiteboard = { ...whiteboard, schema: { title: whiteboard.title || "Schéma explicatif", steps: whiteboard.bullets.map(b => String(b).replace(/\*\*/g, "")) } };
    }

    const isGreeting = !lastUser || /Bonjour ! Je vois|Demande-moi directement/i.test(lastUser.content || "");

    // ── DEBUG : journalise la structure exacte reçue de l'IA ──
    console.log("WHITEBOARD DATA RECEIVED:", { whiteboard, reply: reply?.slice(0, 200), oralText: oralText?.slice(0, 200) });

    // Le tableau est un espace de SYNTHÈSE : mots-clés, formules, schémas, tableaux.
    // Quand un schéma est demandé, on affiche le diagramme SVG dédié (pas de carte texte).
    const cleanTitle = (s) => String(s || "").replace(/\*\*/g, "").replace(/[#_`]/g, "").trim();
    const hasSchema = whiteboard?.schema?.steps?.length > 0;

    // ── Tableau TOUJOURS rempli ── si l'IA renvoie des puces structurées → carte structurée.
    // Sinon, on injecte le texte complet de la réponse (reply) comme contenu de fallback,
    // découpé en puces par BoardCard, pour que le tableau ne soit JAMAIS vide.
    if (!isGreeting && !hasSchema && !isError) {
      // Normalise bullets : l'IA peut renvoyer une chaîne au lieu d'un tableau.
      // Si c'est une chaîne, on la découpe par sauts de ligne.
      const rawBulletsInput = whiteboard?.bullets;
      const rawBullets = (Array.isArray(rawBulletsInput)
        ? rawBulletsInput
        : typeof rawBulletsInput === "string"
          ? rawBulletsInput.split(/\n+/).map((l) => l.trim()).filter(Boolean)
          : []
      )
        .map((b) => ({ text: typeof b === "string" ? b : (b?.text || String(b || "")) }))
        .filter((b) => String(b.text).trim());
      // Le Tableau ne reprend jamais les phrases parlées (« J'ai préparé un
      // tableau… », « À toi de le remplir… », « Question : … ») : elles restent
      // dans le chat.
      const cardBullets = rawBullets.filter((b) => !isChitChat(b.text) && !isBoardChatter(b.text));
      // Une carte qui porte un bloc (tableau, schéma, courbe) n'a pas besoin de
      // puces : le bloc EST le contenu. Sans bloc, on conserve les puces
      // d'origine plutôt que d'afficher une carte totalement vide.
      let finalBullets = cardBullets.length > 0 || whiteboard?.block ? cardBullets : rawBullets;
      // ── Fallback de secours ── si l'IA n'a renvoyé AUCUNE puce structurée,
      // on extrait les phrases factuelles courtes du reply (définitions, faits,
      // formules) — PAS les questions ni le bavardage oral. Le tableau ne doit
      // JAMAIS rester vide : le contenu du cours doit toujours apparaître.
      if (finalBullets.length === 0 && reply && !whiteboard?.block) {
        const replyClean = String(reply).replace(/\*\*/g, "").trim();
        const candidates = replyClean
          .split(/(?<=[.!?])\s+|\n+/)
          .map((s) => s.replace(/^[-*•]\s*/, "").trim())
          .filter((s) => s.length > 15 && s.length < 200 && !/\?/.test(s) && !isChitChat(s));
        finalBullets = candidates.slice(0, 5).map((s) => ({ text: s }));
      }
      // La carte existe aussi quand l'IA ne renvoie QUE un bloc (sans puce).
      if (finalBullets.length > 0 || whiteboard?.block) {
        // Un même visuel complété au fil des tours met à jour SA carte au lieu
        // d'en empiler une copie à chaque réponse.
        const visualId = whiteboard?.visual_id || null;
        const existing = visualId ? wbCardsRef.current.find((c) => c.visualId === visualId) : null;
        if (existing) {
          const updated = {
            ...existing,
            title: cleanTitle(whiteboard?.title || existing.title),
            bullets: finalBullets.length ? finalBullets : existing.bullets,
            block: whiteboard?.block || existing.block,
            blockSalvaged: whiteboard?.block_salvaged === true,
          };
          wbCardsRef.current = wbCardsRef.current.map((c) => (c.id === existing.id ? updated : c));
          setWbCards((prev) => prev.map((c) => (c.id === existing.id ? updated : c)));
        } else {
          const newCard = {
            id: `wb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            x: 80,
            y: newY,
            title: cleanTitle(whiteboard?.title || courseNameParam || sessionRef.current?.title || "Synthèse"),
            bullets: finalBullets,
            content: null,
            formula: whiteboard?.formula || null,
            // Bloc du Tableau (tableau, courbe, arbre, résolution pas à pas…) — calculé par SciBlock.
            block: whiteboard?.block || null,
            visualId,
            // Vrai si le bloc a été ajouté par le filet de sécurité (debug).
            blockSalvaged: whiteboard?.block_salvaged === true,
          };
          wbCardsRef.current = [...wbCardsRef.current, newCard];
          setWbCards((prev) => [...prev, newCard]);
        }
      }
    }

    // Auto-generated table — placed beside the card to avoid overlap
    if (whiteboard?.table?.headers?.length) {
      const newTable = {
        id: `tbl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        x: 600,
        y: newY,
        title: whiteboard.table.title || "",
        headers: whiteboard.table.headers || [],
        rows: whiteboard.table.rows || [],
      };
      setWbTables((prev) => mergeBoardItem(prev, newTable, tableKey));
    }

    // Structured SVG schema (flux/circuit/diagram requests) — rendered as a real
    // diagram with distinct blocks + styled arrows, NOT a yellow bullet list.
    if (whiteboard?.schema?.steps?.length) {
      const newDiagram = {
        id: `diag_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        x: 80,
        y: newY + 60,
        title: whiteboard.schema.title || "",
        steps: whiteboard.schema.steps,
      };
      setWbDiagrams((prev) => mergeBoardItem(prev, newDiagram, diagramKey));
    }

    // ── Visualisation dynamique interactive ── graphique mathématique ou schéma
    // scientifique animé. Priorité : champ "visualization" généré par l'IA.
    // Fallback déterministe : si l'IA a expliqué une fonction mathématique
    // (e^x, x², sin(x)…) sans remplir "visualization", on auto-génère le graphique.
    // Auto-détection de graphique mathématique UNIQUEMENT en mathématiques.
    // En physique-chimie/SVT, les mots "sinusoïdale", "parabole", "affine"
    // apparaissent naturellement mais un graphique de fonction math pure
    // (ex: "Fonction affine") est hors-sujet et confus.
    const isMathSubject = subjectParam === "Mathématiques";
    // Priorité : champ "visualization" généré par l'IA. Sinon, détection
    // déterministe — graphiques math (maths uniquement) puis schémas
    // scientifiques/dessins (toutes matières) selon le contenu du reply.
    const vizData = whiteboard?.visualization?.type
      ? whiteboard.visualization
      : (isMathSubject ? autoDetectMathGraph(reply, whiteboard) : null)
        || autoDetectSchema(reply, whiteboard, subjectParam);
    if (vizData?.type) {
      const viz = {
        id: `viz_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        ...vizData,
      };
      setWbVisualizations((prev) => mergeBoardItem(prev, viz, visualizationKey));
    }

    // Si l'IA n'a renvoyé AUCUN contenu structuré, le tableau reste tel quel
    // (aucune carte vide ou placeholder — on attend simplement la prochaine réponse).

    // Speech with trigger-based reveal — only if still on the page and not an error
    if (mountedRef.current && !isError) {
      lastOralRef.current = ttsText || "";
      setPaused(false);
      wbCardsRef.current = wbCardsRef.current.filter(c => !c.isSkeleton);
      setWbCards((prev) => prev.filter(c => !c.isSkeleton));
      wbProgressLockedRef.current = false;
      if (wbProgressFallbackRef.current) clearTimeout(wbProgressFallbackRef.current);
      wbProgressRef.current = 0;
      console.log(`[Voice Start] text length=${revealText.length} triggers=${triggers.length} nodes=${flowNodesRef.current.length} at ${new Date().toISOString()}`);
      beginSpeechTurn(revealText);
      speak(revealText, triggers, (p) => {
        if (wbProgressLockedRef.current) return;
        wbProgressRef.current = p;
        setSpeechProgress(p);
      }, handlePosition).catch((e) => console.error("[TTS] speak() rejected", e));
      // Fallback 2s : si wbProgress reste à 0 (TTS échoué/lent), force le reveal
      wbProgressFallbackRef.current = setTimeout(() => {
        if (wbProgressRef.current === 0) { wbProgressLockedRef.current = true; wbProgressRef.current = 1; }
      }, 2000);
    }

    // Auto-save (debounced)
    const updatedSession = {
      ...sessionRef.current,
      messages,
      // Les blocs visuels attachés aux branches sont persistés avec la carte :
      // ils réapparaissent au rechargement et partent dans l'export PDF.
      flow_nodes: finalNodes,
      flow_edges: newEdges,
      title: (sessionRef.current?.title === "Nouvelle session" || !sessionRef.current?.title)
        ? (newNodes.find(n => n.data?.type === "topic")?.data?.label?.trim() || courseNameParam || "").replace(/\*\*/g, "").replace(/[#_`]/g, "").trim().slice(0, 80) || sessionRef.current?.title || "Session"
        : sessionRef.current?.title,
    };
    sessionRef.current = updatedSession;
    saveSession(updatedSession);
    } catch (graphErr) {
      // Exception pendant le traitement : le texte de Georgie reste dans le chat,
      // la carte revient exactement à son état précédent.
      console.error("[Mindmap] traitement de la réponse interrompu — carte inchangée", graphErr);
      flowNodesRef.current = prevNodes;
      flowEdgesRef.current = prevEdges;
      setFlowNodes(prevNodes);
      setFlowEdges(prevEdges);
      setCurrentMessages(messages);
    }
  }

  // Quick action button → add a provisional sub-branch to the mindmap instantly.
  // The LLM response will merge its specific label into this node.
  function handleQuickActionNode(actionLabel) {
    const candidateParents = flowNodesRef.current.filter(n => ["concept", "example", "definition", "formula"].includes(n.data?.type));
    const parentNode = candidateParents[candidateParents.length - 1] || flowNodesRef.current.find(n => n.data?.type === "topic");
    if (!parentNode) return;

    // Réexplication : la branche existante est enrichie par le tuteur, jamais
    // dupliquée en « Autre explication » / « Plus simple ».
    if (actionLabel === "Explique-moi différemment" || actionLabel === "J'ai pas compris") {
      setDeepenNodeId(parentNode.id);
      return;
    }

    const nodeType = actionLabel === "Donne un exemple" ? "example" : actionLabel === "Fais un schéma" ? "schema" : "concept";
    const shortLabel = actionLabel === "Donne un exemple" ? "Exemple concret"
      : actionLabel === "Résolution pas à pas" ? "Pas à pas"
      : actionLabel === "Fais un schéma" ? "Schéma"
      : actionLabel;

    const newNodeId = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newNode = { id: newNodeId, data: { label: shortLabel, type: nodeType, parentId: parentNode.id, provisional: true }, position: null };
    const newEdge = { id: `qa_e_${Date.now()}`, source: parentNode.id, target: newNodeId, label: "" };
    const updatedNodes = [...flowNodesRef.current, newNode];
    const updatedEdges = [...flowEdgesRef.current, newEdge];
    flowNodesRef.current = updatedNodes;
    flowEdgesRef.current = updatedEdges;
    setFlowNodes(updatedNodes);
    setFlowEdges(updatedEdges);
    sessionRef.current = { ...sessionRef.current, flow_nodes: updatedNodes, flow_edges: updatedEdges };
    saveSession({ flow_nodes: updatedNodes, flow_edges: updatedEdges });
    // Make the quick-action node visible immediately
    setRevealedNodeIds(prev => prev ? [...prev, newNodeId] : prev);
  }

  // ── Mind map CRUD — add / edit / delete branches with auto-save ──
  async function handleAddNode(parentId, label) {
    const nodeLabel = label || "Nouvelle branche";
    const newNodeId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newEdgeId = `user_edge_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const parentNode = flowNodesRef.current.find(n => n.id === parentId);
    const newPos = parentNode?.position
      ? { x: parentNode.position.x + 290, y: parentNode.position.y + 200 }
      : { x: 400, y: 300 };
    const newNode = { id: newNodeId, data: { label: nodeLabel, type: "concept" }, position: newPos };
    const newEdge = { id: newEdgeId, source: parentId, target: newNodeId, label: "lien" };
    const updatedNodes = [...flowNodesRef.current, newNode];
    const updatedEdges = [...flowEdgesRef.current, newEdge];
    flowNodesRef.current = updatedNodes;
    flowEdgesRef.current = updatedEdges;
    setFlowNodes(updatedNodes);
    setFlowEdges(updatedEdges);
    sessionRef.current = { ...sessionRef.current, flow_nodes: updatedNodes, flow_edges: updatedEdges };
    saveSession({ flow_nodes: updatedNodes, flow_edges: updatedEdges });
    // Make the new manually-added node visible immediately
    setRevealedNodeIds(prev => prev ? [...prev, newNodeId] : prev);

    // Generate pedagogical content for the new node in the background
    if (label) {
      try {
        const courseContext = sessionRef.current?.course_text ? `\n\nContexte du cours :\n${sessionRef.current.course_text.slice(0, 3000)}` : "";
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `Génère une fiche pédagogique courte pour "${label}" (type: concept).${courseContext}\n\nDonne la VRAIE définition, formule exacte si applicable, et exemple concret chiffré. Réponds UNIQUEMENT en JSON :`,
          response_json_schema: {
            type: "object",
            properties: {
              description: { type: "string" },
              bullets: { type: "array", items: { type: "string" } },
              formula: { type: ["string", "null"] },
              example: { type: "string" },
            }
          }
        });
        const enrichedNodes = flowNodesRef.current.map(n =>
          n.id === newNodeId
            ? { ...n, data: { ...n.data, description: result.description, bullets: result.bullets, formula: result.formula, example: result.example } }
            : n
        );
        flowNodesRef.current = enrichedNodes;
        setFlowNodes(enrichedNodes);
        sessionRef.current = { ...sessionRef.current, flow_nodes: enrichedNodes };
        saveSession({ flow_nodes: enrichedNodes });
      } catch (e) {
        console.error("Content generation failed", e);
      }
    }
  }

  function handleEditNode(nodeId, newLabel) {
    const updatedNodes = flowNodesRef.current.map(n =>
      n.id === nodeId ? { ...n, data: { ...n.data, label: newLabel } } : n
    );
    flowNodesRef.current = updatedNodes;
    setFlowNodes(updatedNodes);
    sessionRef.current = { ...sessionRef.current, flow_nodes: updatedNodes };
    saveSession({ flow_nodes: updatedNodes });
  }

  function handleDeleteNode(nodeId) {
    const updatedNodes = flowNodesRef.current.filter(n => n.id !== nodeId);
    const updatedEdges = flowEdgesRef.current.filter(e => e.source !== nodeId && e.target !== nodeId);
    flowNodesRef.current = updatedNodes;
    flowEdgesRef.current = updatedEdges;
    setFlowNodes(updatedNodes);
    setFlowEdges(updatedEdges);
    sessionRef.current = { ...sessionRef.current, flow_nodes: updatedNodes, flow_edges: updatedEdges };
    saveSession({ flow_nodes: updatedNodes, flow_edges: updatedEdges });
  }

  // Infinite whiteboard helpers — update a card (live edit) or generate a schema.
  function handleUpdateCard(cardId, updater) {
    setWbCards((prev) => prev.map((c) => (c.id === cardId ? updater(c) : c)));
  }

  function handleUpdateSchema(id, x, y) {
    setWbSchemas((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  }

  async function handleGenerateSchema(text, anchorX, anchorY) {
    const prompt = `Génère un schéma pédagogique minimaliste pour illustrer cette notion, en FRANÇAIS à 100% (titres, labels, légendes). Style académique épuré, palette pastel, fond clair, grandes marges, texte lisible sans superposition. Notion à illustrer : "${text}".`;
    try {
      const res = await base44.integrations.Core.GenerateImage({ prompt });
      const url = res?.url;
      if (url) {
        setWbSchemas((prev) => [...prev, {
          id: `sch_${Date.now()}`,
          url,
          x: anchorX + 70,
          y: anchorY - 30,
          anchorX,
          anchorY,
        }]);
      }
    } catch (e) {
      console.error("Schema generation failed", e);
    }
  }

  function handleAskQuestion(selectedText, question) {
    const prompt = `Par rapport à ce passage du tableau : « ${selectedText} » — ${question}`;
    setInjectedPrompt(prompt);
    setInjectNonce((n) => n + 1);
  }

  // Clic sur une sélection du tableau → minibar 2 actions (expliquer / schéma)
  function handleWordClick(word, mode) {
    const prompt = mode === "schema"
      ? `Génère un schéma / dessin explicatif sur le tableau pour illustrer : « ${word} »`
      : `Peux-tu m'expliquer plus en détail la sélection suivante : « ${word} »`;
    setInjectedPrompt(prompt);
    setInjectNonce((n) => n + 1);
  }

  function chooseMode(mode) {
    setViewMode(mode);
    localStorage.setItem("tutor_view_mode", mode);
  }

  // Démarrage guidé : proposé uniquement sur une séance encore vierge.
  const showStartPanel = !sessionStarted && !loadingSession && !(session?.messages?.length) && flowNodes.length === 0 && currentMessages.length === 0;

  // L'évaluation doit porter sur la notion réellement travaillée. Une séance
  // reprise (sans paramètre d'URL) n'a ni matière ni chapitre dans l'URL : le
  // chapitre vient alors du nœud central de la carte ou du titre de la séance,
  // et la matière s'en déduit — sinon le sujet partait sur un format de maths.
  const topicLabel = (flowNodes.find((n) => n.data?.type === "topic")?.data?.label || "").replace(/\*\*/g, "").trim();
  const evalChapter = evalSeed?.chapter || session?.chapter || courseNameParam || topicLabel || session?.title || "";
  const evalSubject =
    evalSeed?.subject || session?.subject || subjectParam || guessSubject(evalChapter, session?.course_text, session?.title);

  if (loadingSession) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#A685E2] animate-spin" />
          <p className="text-[#2A1F45] font-heading font-bold">Chargement de la session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Top bar — les boutons passent à la ligne au lieu de se chevaucher */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 bg-card/80 backdrop-blur-sm border-b border-border shadow-sm flex-shrink-0">
        <Link
          to="/tutor"
          className="flex-shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#DCD6F7] text-[#2A1F45] hover:bg-[#F5F0FF] text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Link>
        <div className="flex-1 min-w-fit flex flex-wrap items-center gap-2">
          <p className="font-heading font-bold text-slate-700 text-sm truncate min-w-0 max-w-full">
            🧠 {session?.title || "Nouvelle session"}
          </p>
          {/* Mode switch */}
          {/* Choix d'affichage — deux boutons explicites, lisibles d'un coup d'œil */}
          <div className="flex-shrink-0 flex items-center gap-1.5 p-1 rounded-2xl bg-card border-2 border-border shadow-sm">
            <span className="hidden sm:block pl-1.5 pr-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Affichage
            </span>
            <ModePreviewTooltip label="Carte mentale — schématise et relie les idées entre elles. Idéal pour visualiser les liens entre concepts, synthèses, Histoire-Géo.">
              <button
                onClick={() => chooseMode("mindmap")}
                aria-pressed={viewMode !== "whiteboard"}
                className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 ${viewMode === "whiteboard" ? "text-muted-foreground border-transparent hover:bg-muted" : "bg-[#7C3AED] text-white border-[#7C3AED] shadow-md"}`}
              ><Brain className="w-4 h-4" /> Carte mentale</button>
            </ModePreviewTooltip>
            <ModePreviewTooltip label="Tableau — synthétise les données, cours, formules. Écrit au fil de la voix avec surlignage, schémas et tableaux interactifs.">
              <button
                onClick={() => chooseMode("whiteboard")}
                aria-pressed={viewMode === "whiteboard"}
                className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 ${viewMode === "whiteboard" ? "bg-[#D97706] text-white border-[#D97706] shadow-md" : "text-muted-foreground border-transparent hover:bg-muted"}`}
              ><PenLine className="w-4 h-4" /> Tableau</button>
            </ModePreviewTooltip>
          </div>
        </div>
        {saving && (
          <motion.div
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="flex-shrink-0 whitespace-nowrap flex items-center gap-1 text-xs text-[#A685E2] font-body"
          >
            <Save className="w-3 h-3" /> Sauvegarde…
          </motion.div>
        )}
        {!saving && session?.id && (
          <span className="flex-shrink-0 whitespace-nowrap text-xs text-green-600 font-body flex items-center gap-1">
            ✅ Sauvegardé
          </span>
        )}
        {voiceUnavailable && (
          <span className="text-xs text-amber-600 font-body flex items-center gap-1">
            🔇 Voix indisponible sur ce navigateur
          </span>
        )}
        {/* Pause / Reprendre — dans la barre du haut, jamais par-dessus le contenu */}
        {(speaking || paused) && (
          <button
            onClick={speaking ? handlePause : handleResume}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold font-body border-2 transition"
            style={{
              background: speaking ? "#F3EEFF" : "#ECFDF5",
              borderColor: speaking ? "#DCD6F7" : "#A7F3D0",
              color: speaking ? "#5B21B6" : "#047857",
            }}
            title={speaking ? "Mettre en pause la lecture" : "Reprendre la lecture"}
          >
            {speaking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {speaking ? "Pause" : "Reprendre"}
          </button>
        )}
        <button
          onClick={() => setShowLearnerProfile(true)}
          className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#F5F0FF] text-[#5B21B6] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#EDE9FE] transition"
          title="Profil d'apprentissage : ce que le tuteur a observé, ce qu'il suppose et tes préférences — chaque supposition est corrigeable"
        >
          <UserRound className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">Mon profil</span>
        </button>
        <button
          onClick={() => setShowExercises(true)}
          className="flex-shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EDE9FE] text-[#5B21B6] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#DDD6FE] transition"
          title="Exercices générés pour ce chapitre, avec difficulté réglable"
        >
          <Dumbbell className="w-3.5 h-3.5" /> Exercices
        </button>
        <button
          onClick={() => setShowEvaluation(true)}
          className="flex-shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2A1F45] text-white text-xs font-bold border-2 border-[#2A1F45] hover:bg-[#3B2C63] transition"
          title="Évaluation type : sujet + corrigé en PDF, évaluation interactive ou correction de ta copie photographiée"
        >
          <ClipboardList className="w-3.5 h-3.5" /> Évaluation
        </button>
        {currentMessages.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowRecap(true)}
              className="relative z-20 flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] active:scale-95 transition shadow-lg cursor-pointer"
              title="Synthèse, notions comprises, notions à retravailler, prochaine action et mini-question de vérification"
            >
              <ClipboardCheck className="w-4 h-4" /> Bilan
            </button>
            <button
              onClick={() => setShowTakeaways(true)}
              className="relative z-20 flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 active:scale-95 transition shadow-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Ce que j'ai appris
            </button>
            <button
              onClick={() => setShowQuiz(true)}
              className="relative z-20 flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 active:scale-95 transition shadow-lg cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Vérifier
            </button>
            <button
              onClick={() => setShowPDF(true)}
              className="relative z-20 flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#DCD6F7] text-[#2A1F45] text-xs font-bold hover:bg-[#A685E2]/40 active:scale-95 transition shadow-lg cursor-pointer"
            >
              <FileText className="w-4 h-4" /> Récap PDF
            </button>
          </div>
        )}
      </div>

      {/* PDF Summary Modal */}
      <PDFSummaryModal
        open={showPDF}
        onClose={() => setShowPDF(false)}
        messages={currentMessages}
        sessionTitle={session?.title}
        nodes={flowNodes}
      />

      {/* History drawer */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex justify-end"
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-80 h-full bg-white shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 flex items-center justify-between" style={{ background: "#DCD6F7" }}>
                <p className="font-heading font-bold text-[#2A1F45] text-sm">📚 Sessions passées</p>
                <button onClick={() => setShowHistory(false)} className="text-[#2A1F45]/70 hover:text-[#2A1F45]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {loadingHistory ? (
                  <div className="flex justify-center pt-8"><Loader2 className="w-6 h-6 animate-spin text-violet-400" /></div>
                ) : pastSessions.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 pt-8 font-body">Aucune session sauvegardée</p>
                ) : (
                  pastSessions.map((s) => (
                    <div
                      key={s.id}
                      className="px-3 py-2.5 rounded-xl bg-[#F5F0FF] hover:bg-[#DCD6F7] border border-[#DCD6F7] transition"
                    >
                      <button onClick={() => handleResumeSession(s)} className="w-full text-left">
                        <p className="text-sm font-semibold text-[#2A1F45] truncate font-body">{s.title || "Session sans titre"}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {s.messages?.length || 0} messages · {new Date(s.updated_date).toLocaleDateString("fr-FR")}
                        </p>
                      </button>
                      <div className="flex gap-1.5 mt-2">
                        <button
                          onClick={() => exportSessionPNG(s)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#DCD6F7] text-[#A685E2] text-[10px] font-bold hover:bg-[#F5F0FF] transition"
                        >
                          <ImageIcon className="w-3 h-3" /> PNG
                        </button>
                        <button
                          onClick={() => exportSessionPDF(s)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#DCD6F7] text-[#A685E2] text-[10px] font-bold hover:bg-[#F5F0FF] transition"
                        >
                          <FileText className="w-3 h-3" /> PDF
                        </button>
                        <button
                          onClick={() => handleResumeSession(s)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#DCD6F7] text-[#2A1F45] text-[10px] font-bold hover:bg-[#A685E2]/40 transition ml-auto"
                        >
                          Rouvrir
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main layout — canvas full width (réduit quand le chat est ouvert sur ordinateur) */}
      <div className="flex flex-1 overflow-hidden relative">
        <div className={`flex-1 relative min-h-0 h-full transition-all duration-300 ${chatMode === "open" ? "lg:mr-[420px]" : ""}`}>
          {showStartPanel && (
            <div className="absolute inset-0 z-[60] overflow-y-auto merci-scroll bg-background px-4 py-12">
              <TutorStartPanel
                profile={studentProfile}
                initialMode={startModeParam === "cours" || startModeParam === "exam" ? startModeParam : null}
                onStart={(payload) => {
                  // Un document ajouté au démarrage devient le cours de la séance.
                  const handoff = readHandoffCourseText();
                  if (handoff) setCourseTextParam(handoff);
                  setSessionStarted(true);
                  setStartSeed({ ...payload, nonce: Date.now() });
                }}
                onOpenEvaluation={(mode, payload) => {
                  // Corriger une copie a son propre espace : on y va directement.
                  if (mode === "mine") {
                    navigate("/eval/corriger");
                    return;
                  }
                  setEvalSeed(payload || null);
                  setEvalMode(mode);
                  setShowEvaluation(true);
                }}
              />
            </div>
          )}
          {showStartPanel ? null : viewMode === "whiteboard" ? (
            <BoardCanvasView
              cards={wbCards}
              tables={wbTables}
              diagrams={wbDiagrams}
              schemas={wbSchemas}
              visualizations={wbVisualizations}
              nodes={flowNodes}
              currentTopicTitle={session?.title || courseNameParam || ""}
              progressRef={wbProgressRef}
              onWordClick={handleWordClick}
              onTableAnswer={(text) => {
                setInjectedPrompt(text);
                setInjectNonce((n) => n + 1);
              }}
              speaking={speaking}
              analyserRef={analyserRef}
              mood={mascotMood?.mood}
            />
          ) : (
            <>
              {!showStartPanel && <PlanningSuggestions />}
              {!sessionStarted && flowNodes.length === 0 && currentMessages.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none z-10">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.06, 1] }}
                    transition={{ repeat: Infinity, duration: 3.5 }}
                    style={{ fontSize: 64 }}
                    className="dyslexia-decor"
                  >🗺️</motion.div>
                  <p className="text-base font-bold text-[#2A1F45] font-heading dyslexia-hide">La carte se construit en direct ✨</p>
                  <p className="text-xs text-[#9575E8] font-body">Pose une question à Georgie pour démarrer</p>
                </div>
              )}
              <FlowMindMap
                nodes={flowNodes}
                edges={flowEdges}
                activeNodeIds={activeNodeIds}
                activeEdgeIds={activeEdgeIds}
                speaking={speaking}
                thinking={false}
                visualizations={wbVisualizations}
                onAddNode={handleAddNode}
                onEditNode={handleEditNode}
                onDeleteNode={handleDeleteNode}
                courseText={session?.course_text}
                mood={mascotMood?.mood}
                revealedNodeIds={revealedNodeIds}
                progressRef={wbProgressRef}
                onNodeDeepen={handleNodeDeepen}
                onBlockAnswer={(text) => {
                  setInjectedPrompt(text);
                  setInjectNonce((n) => n + 1);
                }}
                deepenNodeId={deepenNodeId}
                highlightedNodeId={highlightedNodeId}
                highlightedParentId={highlightedParentId}
                subject={session?.subject || subjectParam || ""}
                chapter={session?.chapter || courseNameParam || ""}
              />
            </>
          )}
        </div>
      </div>

      {/* Chatbot docked at the bottom — full-width fixed bar */}
      <SessionChat
        key={chatKey}
        courseText={session?.course_text || courseTextParam || ""}
        courseName={courseNameParam}
        subject={subjectParam}
        onAIResponse={handleAIResponse}
        onMindmapUpdate={handleLateMindmap}
        voiceEnabled={voiceEnabled}
        speaking={speaking}
        onToggleVoice={toggleVoice}
        onStopSpeaking={stop}
        sessionTitle={session?.title}
        initialMessages={resumeMessages}
        onNewChat={handleNewChat}
        onShowHistory={handleShowHistory}
        studentProfile={studentProfile}
        existingNodes={flowNodes}
        existingEdges={flowEdges}
        injectedPrompt={injectedPrompt}
        injectNonce={injectNonce}
        onMoodChange={setMascotMood}
        onPromptSent={handlePromptSent}
        onQuickActionNode={handleQuickActionNode}
        deepenRequest={deepenRequest}
        debugLine={(() => {
          const parts = [];
          if (mapStats) parts.push(`nœuds : ${mapStats.total}, ancres trouvées : ${mapStats.found}, masqués : ${mapStats.hidden}`);
          if (rangesDebug) parts.push(`plages : ${rangesDebug}`);
          return parts.join(" | ") || null;
        })()}
        onChatModeChange={setChatMode}
        viewMode={viewMode}
        startSeed={startSeed}
        visualSessionKey={visualKey}
        onVisualSessionKey={handleVisualSessionKey}
        onOpenEvaluation={() => setShowEvaluation(true)}
      />

      {/* Calculatrice flottante — apparaît quand la question demande un calcul */}
      <TutorCalcPopup open={calcOpen} onOpenChange={setCalcOpen} chatOpen={chatMode === "open"} enabled={isScientificSubject(session?.subject || subjectParam)} />

      {/* End-of-session rating modal — appears when starting a new chat */}
      {showRating && (
        <SessionRatingModal
          onClose={() => { setShowRating(false); doNewChat(); }}
          onSubmit={handleRatingSubmit}
        />
      )}

      {/* Knowledge check quiz */}
      <SessionQuizModal
        open={showQuiz}
        onClose={() => setShowQuiz(false)}
        messages={currentMessages}
      />

      {/* Exercices générés à la demande — difficulté réglable, correction expliquée */}
      <ExerciseTrainer
        open={showExercises}
        onClose={() => setShowExercises(false)}
        sessionKey={visualKey || ""}
        subject={session?.subject || subjectParam || ""}
        level={session?.level || studentProfile?.level || ""}
        chapter={session?.chapter || courseNameParam || ""}
      />

      {/* Évaluation type — sujet + corrigé PDF, une question à la fois, ou copie photographiée */}
      <EvaluationFlow
        open={showEvaluation}
        initialMode={evalMode}
        onClose={() => { setShowEvaluation(false); setEvalMode(null); setEvalSeed(null); }}
        subject={evalSubject}
        level={session?.level || studentProfile?.level || ""}
        chapter={evalChapter}
        courseExcerpt={session?.course_text || courseTextParam || ""}
        onAskTutor={(prompt) => {
          setShowEvaluation(false);
          setInjectedPrompt(prompt);
          setInjectNonce((n) => n + 1);
        }}
      />

      {/* Session takeaways recap */}
      <SessionTakeaways
        open={showTakeaways}
        onClose={() => setShowTakeaways(false)}
        messages={currentMessages}
      />

      {/* Bilan de fin de séance — synthèse, acquis, à retravailler, prochaine action, vérification */}
      <SessionRecap
        open={showRecap}
        onClose={() => setShowRecap(false)}
        messages={currentMessages}
        subject={session?.subject || subjectParam || ""}
        level={session?.level || studentProfile?.level || ""}
        chapter={session?.chapter || courseNameParam || ""}
        onNextAction={(prompt) => {
          setShowRecap(false);
          setInjectedPrompt(prompt);
          setInjectNonce((n) => n + 1);
        }}
      />

      {/* Profil d'apprentissage — observations prouvées, suppositions corrigeables, préférences */}
      <LearnerProfilePanel
        open={showLearnerProfile}
        onClose={() => setShowLearnerProfile(false)}
        profile={studentProfile}
      />
    </div>
  );
}