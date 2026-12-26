// useAudio — React hook wrapping the centralized audioService for TTS playback.
// Provides speaking/loading state, touch-friendly controls, and voice toggle.
// Used by Carnets, Bibliothèque, Jeux & Quiz, and any module needing voice playback.

import { useState, useRef, useCallback, useEffect } from "react";
import { speakTTS, stopTTS, unlockAudio } from "@/lib/audioService";

export function useAudio({ voice = "aurelie", defaultEnabled = true } = {}) {
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(defaultEnabled);
  const lastTextRef = useRef("");

  const speak = useCallback((text) => {
    if (!text || !voiceEnabled) return;
    lastTextRef.current = text;
    setLoading(true);
    setSpeaking(true);
    speakTTS(text, {
      voice,
      onStart: () => setLoading(false),
      onEnd: () => { setLoading(false); setSpeaking(false); },
      onError: () => { setLoading(false); setSpeaking(false); },
    });
  }, [voice, voiceEnabled]);

  const stop = useCallback(() => {
    stopTTS();
    setSpeaking(false);
    setLoading(false);
  }, []);

  const replay = useCallback(() => {
    if (lastTextRef.current) speak(lastTextRef.current);
  }, [speak]);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled(v => {
      if (v) stop();
      return !v;
    });
  }, [stop]);

  // Cleanup on unmount — stop any ongoing TTS
  useEffect(() => () => stopTTS(), []);

  // Touch-friendly button props — eliminates 300ms delay on mobile via touch-action
  // and triggers unlock immediately on touch for lowest latency.
  const getPlayButtonProps = useCallback((action = speak) => {
    let touchHandled = false;
    return {
      onClick: () => { if (!touchHandled) action(); touchHandled = false; },
      onTouchStart: (e) => { e.preventDefault(); unlockAudio(); touchHandled = true; action(); },
      disabled: loading,
      style: { touchAction: "manipulation" },
    };
  }, [speak, loading]);

  return { speak, stop, replay, speaking, loading, voiceEnabled, toggleVoice, getPlayButtonProps };
}