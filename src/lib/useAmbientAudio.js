// Web Audio API ambient sound engine — generates sounds locally for <50ms latency.
// No network dependency, no buffering, no YouTube iframes.

import { useRef, useState, useCallback, useEffect } from "react";
import { getAudioContext, unlockAudio } from "@/lib/audioService";

const SOUND_TYPES = {
  white: { label: "Bruit Blanc", emoji: "🏳️", color: "#94A3B8" },
  pink: { label: "Bruit Rose", emoji: "🌸", color: "#F472B6" },
  brown: { label: "Bruit Brun", emoji: "🟤", color: "#92400E" },
  rain: { label: "Pluie", emoji: "🌧️", color: "#0EA5E9" },
  ocean: { label: "Océan", emoji: "🌊", color: "#06B6D4" },
  forest: { label: "Forêt", emoji: "🌲", color: "#10B981" },
  fire: { label: "Feu de camp", emoji: "🔥", color: "#F59E0B" },
  lofi: { label: "Lofi Ambient", emoji: "🎧", color: "#7C3AED" },
};

function createNoiseBuffer(ctx, type) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === "white") {
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  } else if (type === "pink") {
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886*b0 + w*0.0555179;
      b1 = 0.99332*b1 + w*0.0750759;
      b2 = 0.96900*b2 + w*0.1538520;
      b3 = 0.86650*b3 + w*0.3104856;
      b4 = 0.55000*b4 + w*0.5329522;
      b5 = -0.7616*b5 - w*0.0168980;
      data[i] = (b0+b1+b2+b3+b4+b5+b6+w*0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  } else { // brown
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * w) / 1.02;
      data[i] = lastOut * 3.5;
    }
  }
  return buffer;
}

export function useAmbientAudio() {
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const nodesRef = useRef([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSound, setCurrentSound] = useState(null);
  const [volume, setVolumeState] = useState(0.3);

  const initContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    unlockAudio();
    const ctx = getAudioContext();
    if (!ctx) return null;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
    ctxRef.current = ctx;
    gainRef.current = gain;
    return ctx;
  }, [volume]);

  const stop = useCallback(() => {
    nodesRef.current.forEach(n => {
      try { if (n.stop) n.stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    nodesRef.current = [];
    setIsPlaying(false);
    setCurrentSound(null);
  }, []);

  const play = useCallback((soundType) => {
    const ctx = initContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();

    // Stop previous
    nodesRef.current.forEach(n => {
      try { if (n.stop) n.stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    nodesRef.current = [];

    const gain = gainRef.current;
    const nodes = [];

    if (["white", "pink", "brown"].includes(soundType)) {
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, soundType);
      source.loop = true;
      source.connect(gain);
      source.start();
      nodes.push(source);
    } else if (soundType === "rain") {
      // Pink noise + bandpass filter for rain sound
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, "pink");
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1200;
      filter.Q.value = 0.7;
      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 400;
      source.connect(highpass);
      highpass.connect(filter);
      filter.connect(gain);
      source.start();
      nodes.push(source, filter, highpass);
    } else if (soundType === "ocean") {
      // Brown noise with LFO gain modulation for wave effect
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, "brown");
      source.loop = true;
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.3;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.2;
      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);
      source.connect(waveGain);
      waveGain.connect(gain);
      source.start();
      lfo.start();
      nodes.push(source, waveGain, lfo, lfoGain);
    } else if (soundType === "forest") {
      // Pink noise (wind) + random bird chirps
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, "pink");
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 500;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      nodes.push(source, filter);

      // Random bird chirps
      const chirpInterval = setInterval(() => {
        if (!ctxRef.current) return;
        const osc = ctxRef.current.createOscillator();
        const oscGain = ctxRef.current.createGain();
        osc.type = "sine";
        osc.frequency.value = 2000 + Math.random() * 2000;
        oscGain.gain.value = 0;
        osc.connect(oscGain);
        oscGain.connect(gainRef.current);
        osc.start();
        const now = ctxRef.current.currentTime;
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.05, now + 0.05);
        oscGain.gain.linearRampToValueAtTime(0, now + 0.15);
        osc.stop(now + 0.2);
      }, 2000 + Math.random() * 3000);
      nodes.push({ stop: () => clearInterval(chirpInterval), disconnect: () => {} });
    } else if (soundType === "fire") {
      // Brown noise (low rumble) + random crackles
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, "brown");
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 300;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      nodes.push(source, filter);

      // Random crackles
      const crackleInterval = setInterval(() => {
        if (!ctxRef.current) return;
        const burst = ctxRef.current.createBufferSource();
        const burstSize = ctxRef.current.sampleRate * 0.05;
        const burstBuf = ctxRef.current.createBuffer(1, burstSize, ctxRef.current.sampleRate);
        const burstData = burstBuf.getChannelData(0);
        for (let i = 0; i < burstSize; i++) burstData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (burstSize * 0.3));
        burst.buffer = burstBuf;
        const burstGain = ctxRef.current.createGain();
        burstGain.gain.value = 0.15;
        burst.connect(burstGain);
        burstGain.connect(gainRef.current);
        burst.start();
      }, 300 + Math.random() * 500);
      nodes.push({ stop: () => clearInterval(crackleInterval), disconnect: () => {} });
    } else if (soundType === "lofi") {
      // Brown noise (warm background) + soft melody
      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, "brown");
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 250;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      nodes.push(source, filter);

      // Soft melody
      const notes = [261.63, 293.66, 329.63, 392.00, 440.00]; // C D E G A
      const melodyInterval = setInterval(() => {
        if (!ctxRef.current) return;
        const osc = ctxRef.current.createOscillator();
        const oscGain = ctxRef.current.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
        oscGain.gain.value = 0;
        osc.connect(oscGain);
        oscGain.connect(gainRef.current);
        const now = ctxRef.current.currentTime;
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.08, now + 0.1);
        oscGain.gain.linearRampToValueAtTime(0, now + 1.5);
        osc.start(now);
        osc.stop(now + 1.5);
      }, 2500);
      nodes.push({ stop: () => clearInterval(melodyInterval), disconnect: () => {} });
    }

    nodesRef.current = nodes;
    setIsPlaying(true);
    setCurrentSound(soundType);
  }, [initContext]);

  const setVolume = useCallback((vol) => {
    setVolumeState(vol);
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setValueAtTime(vol, ctxRef.current.currentTime);
    }
  }, []);

  useEffect(() => {
    return () => {
      nodesRef.current.forEach(n => {
        try { if (n.stop) n.stop(); } catch {}
        try { n.disconnect(); } catch {}
      });
      // Do NOT close the shared AudioContext — it's managed by audioService
    };
  }, []);

  return { play, stop, setVolume, isPlaying, currentSound, volume, SOUND_TYPES };
}