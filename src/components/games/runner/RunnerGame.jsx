import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Trophy } from "lucide-react";

// ── Runner du cerveau ───────────────────────────────────────────────────────────
// Le cerveau court sur un parcours à trois voies. Chaque question arrive sous
// forme de trois panneaux : l'élève dirige le cerveau vers la bonne réponse
// avant que la rangée ne l'atteigne. Une erreur coûte une vie.
// Tout le rendu passe par une seule boucle requestAnimationFrame : aucun état
// React n'est recalculé pendant une frame, donc aucune saccade.

const BASE_MS = 4000;
const MIN_MS = 2300;
const MAX_LIVES = 3;

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

// Chaque question est mélangée une fois : la bonne réponse change de voie.
function shuffleChoices(item) {
  const rows = (item?.choices || []).slice(0, 3).map((text, i) => ({ text, correct: i === item.answer_index }));
  for (let i = rows.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  return rows;
}

function drawBrain(ctx, x, y, t, scale = 1) {
  const bob = Math.sin(t / 90) * 2.4;
  const swing = Math.sin(t / 70) * 7;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";

  // jambes qui courent
  ctx.strokeStyle = "#1A1A1A";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 15);
  ctx.lineTo(-6 + swing, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, 15);
  ctx.lineTo(6 - swing, 30);
  ctx.stroke();

  // masse du cerveau
  ctx.fillStyle = "#FFB7C5";
  ctx.strokeStyle = "#1A1A1A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 25, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // bosses des deux hémisphères (ce qui fait « cerveau » et non « cochon »)
  ctx.fillStyle = "#FFB7C5";
  [[-15, -11, 7], [-5, -16, 8], [6, -16, 8], [15, -11, 7]].forEach(([lx, ly, r]) => {
    ctx.beginPath();
    ctx.arc(lx, ly, r, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.stroke();
  });

  // scissure centrale et replis
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-18, -1);
  ctx.bezierCurveTo(-11, -6, -7, 3, -1, -1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, -6);
  ctx.bezierCurveTo(8, -10, 11, 1, 18, -3);
  ctx.stroke();

  // lunettes
  ctx.lineWidth = 3;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(-7, 4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(7, 4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 4);
  ctx.lineTo(1, 4);
  ctx.stroke();
  ctx.fillStyle = "#1A1A1A";
  ctx.beginPath();
  ctx.arc(-7, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(7, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // sourire
  ctx.beginPath();
  ctx.arc(0, 11, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

// Vue en perspective : ciel, skyline, voie ferrée, plots et panneaux de réponses.
function draw(ctx, s, item) {
  const { w, h } = s;
  if (!w || !h) return;

  const horizon = h * 0.34;
  const topHalf = w * 0.19;
  const botHalf = w * 0.52;
  const halfAt = (t) => topHalf + (botHalf - topHalf) * t;
  const yAt = (t) => horizon + (h - horizon) * t;
  const xAt = (t, lane) => w / 2 + (lane - 1) * (halfAt(t) * 0.66);

  // ── ciel ──
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#FBE3F1");
  sky.addColorStop(1, "#FFF3E4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);

  ctx.fillStyle = "#FFE7A3";
  ctx.beginPath();
  ctx.arc(w * 0.8, horizon * 0.42, Math.min(26, w * 0.07), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  const cloudX = (base) => (((base - s.t / 110) % (w + 160)) + (w + 160)) % (w + 160) - 80;
  [[0.25, 0.42, 10], [0.7, 0.66, 8]].forEach(([bx, by, r]) => {
    const cx = cloudX(w * bx);
    const cy = horizon * by;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.95, cy + 2, r * 0.72, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.95, cy + 3, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  });

  // ── immeubles qui défilent (parallaxe) ──
  const step = 26;
  const shift = (s.t / 22) % step;
  for (let i = -1; i * step - shift < w + step; i += 1) {
    const seed = Math.abs((i * 7919) % 11);
    const bh = 16 + seed * 3.4;
    ctx.fillStyle = i % 2 ? "#D6C2EE" : "#CBB4E9";
    ctx.fillRect(i * step - shift, horizon - bh, step - 4, bh);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(i * step - shift + 4, horizon - bh + 6, 3, 3);
  }

  // ── sol puis voie ──
  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, "#EFE2FF");
  ground.addColorStop(1, "#DFC9F8");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, w, h - horizon);

  ctx.fillStyle = "#D3BCF3";
  ctx.beginPath();
  ctx.moveTo(w / 2 - topHalf, horizon);
  ctx.lineTo(w / 2 + topHalf, horizon);
  ctx.lineTo(w / 2 + botHalf, h);
  ctx.lineTo(w / 2 - botHalf, h);
  ctx.closePath();
  ctx.fill();

  // séparateurs de voies
  ctx.strokeStyle = "#B99CE6";
  ctx.lineWidth = 2;
  [-0.33, 0.33].forEach((f) => {
    ctx.beginPath();
    ctx.moveTo(w / 2 + f * topHalf, horizon);
    ctx.lineTo(w / 2 + f * botHalf, h);
    ctx.stroke();
  });

  // traverses qui défilent vers le joueur
  const sleepers = 9;
  for (let i = 0; i < sleepers; i += 1) {
    const t = ((i / sleepers) + (s.t / 1500)) % 1;
    ctx.strokeStyle = `rgba(124, 58, 237, ${(0.05 + 0.16 * t).toFixed(3)})`;
    ctx.lineWidth = 1 + 3 * t;
    ctx.beginPath();
    ctx.moveTo(w / 2 - halfAt(t), yAt(t));
    ctx.lineTo(w / 2 + halfAt(t), yAt(t));
    ctx.stroke();
  }

  // plots de chantier sur les côtés (obstacles)
  for (let i = 0; i < 4; i += 1) {
    const t = ((i / 4) + (s.t / 1700) + 0.3) % 1;
    const y = yAt(t);
    const size = 0.4 + t * 1.1;
    const half = halfAt(t);
    [-1, 1].forEach((side) => {
      const x = w / 2 + side * (half + 14 * size);
      ctx.fillStyle = "#FDBA74";
      ctx.strokeStyle = "#1A1A1A";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y - 17 * size);
      ctx.lineTo(x - 6 * size, y);
      ctx.lineTo(x + 6 * size, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // voie visée
  const pT = 0.82;
  const playerX = xAt(pT, s.lane);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(playerX, yAt(pT) + 6, halfAt(pT) * 0.3, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── panneaux de réponses en perspective ──
  if (item) {
    const t = 0.35 + 0.47 * s.rowT;
    const y = yAt(t);
    const gap = (2 * halfAt(t)) / 3;
    const bw = Math.min(gap * 0.94, 175);
    const bh = 32 + 26 * t;
    const size = 10 + 5 * t;

    ctx.globalAlpha = Math.min(1, s.rowT * 8);
    for (let i = 0; i < 3; i += 1) {
      const cx = xAt(t, i);
      const x = cx - bw / 2;
      const by = y - bh / 2;
      const active = s.lane === i;

      roundRect(ctx, x, by, bw, bh, Math.min(14, bh / 3));
      ctx.fillStyle = active ? "#FFFFFF" : "#FBF6FF";
      ctx.fill();
      ctx.lineWidth = active ? 3 : 2;
      ctx.strokeStyle = active ? "#7C3AED" : "#E3D5F7";
      ctx.stroke();

      ctx.font = `700 ${size}px Montserrat, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#2A1F45";
      const lines = wrapText(ctx, item[i]?.text, bw - 12);
      lines.forEach((line, k) => {
        const dy = (k - (lines.length - 1) / 2) * (size + 3);
        ctx.fillText(line, cx, by + bh / 2 + dy);
      });
    }
    ctx.globalAlpha = 1;
  }

  drawBrain(ctx, playerX, yAt(pT), s.t, 0.9);
}

export default function RunnerGame({ challenges, onExit }) {
  const items = useMemo(() => (Array.isArray(challenges) ? challenges : []), [challenges]);
  const layout = useMemo(() => items.map(shuffleChoices), [items]);

  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState("countdown");
  const [hud, setHud] = useState({ score: 0, lives: MAX_LIVES, combo: 0, index: 0, correct: 0 });
  const [flash, setFlash] = useState(null);

  const move = (dir) => {
    const s = gameRef.current;
    if (!s) return;
    s.lane = Math.max(0, Math.min(2, s.lane + dir));
  };

  // Compte à rebours avant le départ
  useEffect(() => {
    if (phase !== "countdown") return undefined;
    setHud({ score: 0, lives: MAX_LIVES, combo: 0, index: 0, correct: 0 });
    setFlash(null);
    const id = setTimeout(() => setPhase("play"), 900);
    return () => clearTimeout(id);
  }, [phase, runId]);

  // Message de retour : disparaît tout seul
  useEffect(() => {
    if (!flash) return undefined;
    const id = setTimeout(() => setFlash(null), 1700);
    return () => clearTimeout(id);
  }, [flash]);

  // Clavier
  useEffect(() => {
    if (phase !== "play") return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "q") move(-1);
      if (e.key === "ArrowRight" || e.key === "d") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  // Boucle de jeu
  useEffect(() => {
    if (phase !== "play") return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const s = {
      lane: 1,
      rowT: 0,
      qi: 0,
      score: 0,
      lives: MAX_LIVES,
      combo: 0,
      correct: 0,
      t: 0,
      last: 0,
      w: 0,
      h: 0,
    };
    gameRef.current = s;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      s.w = canvas.clientWidth;
      s.h = canvas.clientHeight;
      canvas.width = Math.round(s.w * dpr);
      canvas.height = Math.round(s.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const resolve = (item) => {
      const chosen = item[s.lane];
      if (chosen?.correct) {
        s.combo += 1;
        s.correct += 1;
        const gain = 100 + (s.combo - 1) * 25;
        s.score += gain;
        setFlash({ ok: true, text: `Bien joué ! +${gain}` });
      } else {
        s.combo = 0;
        s.lives -= 1;
        const right = item.find((c) => c.correct)?.text || "";
        setFlash({ ok: false, text: `Raté — la bonne réponse : ${right}` });
      }
      s.rowT = 0;
      s.qi += 1;
      setHud({ score: s.score, lives: s.lives, combo: s.combo, index: s.qi, correct: s.correct });
      if (s.lives <= 0 || s.qi >= layout.length) setPhase("over");
    };

    let raf = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!s.last) s.last = now;
      const dt = Math.min(64, now - s.last);
      s.last = now;
      s.t += dt;

      const item = layout[s.qi];
      if (item) {
        const duration = Math.max(MIN_MS, BASE_MS - s.qi * 110);
        s.rowT = Math.min(1, s.rowT + dt / duration);
        if (s.rowT >= 1) resolve(item);
      }
      draw(ctx, s, item);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [phase, layout]);

  // Balayage tactile
  const touchX = useRef(null);
  const onPointerDown = (e) => {
    touchX.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (touchX.current === null) return;
    const dx = e.clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 24) return;
    move(dx > 0 ? 1 : -1);
  };

  const total = items.length;
  const question = items[hud.index]?.question || "";
  const accuracy = hud.index ? Math.round((hud.correct / hud.index) * 100) : 0;

  return (
    <div className="relative rounded-3xl overflow-hidden border border-pink-100 bg-white shadow-sm">
      {/* Bandeau : score, combo, vies */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-pink-100 bg-white/90">
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
          <Trophy className="w-3 h-3" /> {hud.score}
        </span>
        {hud.combo > 1 && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
            combo ×{hud.combo}
          </span>
        )}
        <span className="ml-auto flex items-center gap-0.5">
          {Array.from({ length: MAX_LIVES }).map((_, i) => (
            <Heart
              key={i}
              className={`w-3.5 h-3.5 ${i < hud.lives ? "text-rose-500" : "text-pink-100"}`}
              fill={i < hud.lives ? "#F43F5E" : "#FCE7F3"}
            />
          ))}
        </span>
        <span className="text-[11px] font-bold text-pink-900/40">
          {Math.min(hud.index + 1, total)}/{total}
        </span>
      </div>

      {/* Question en cours */}
      <div className="px-4 pt-3 pb-1">
        <p className="font-heading text-[14px] font-bold leading-snug text-pink-950">{question}</p>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="block w-full touch-pan-y"
        style={{ height: 380 }}
      />

      {/* Commandes tactiles */}
      <div className="flex items-center gap-2 px-3 pb-3">
        <button
          type="button"
          onClick={() => move(-1)}
          className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-violet-50 py-2 text-[12px] font-bold text-violet-700 active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Gauche
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-violet-50 py-2 text-[12px] font-bold text-violet-700 active:scale-95 transition"
        >
          Droite <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Message de correction */}
      {flash && (
        <div className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 px-3">
          <p
            className={`rounded-xl px-3 py-1.5 text-center text-[12px] font-bold shadow-sm ${
              flash.ok ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
            }`}
          >
            {flash.text}
          </p>
        </div>
      )}

      {phase === "countdown" && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">
          <div className="text-center">
            <p className="font-heading text-lg font-bold text-pink-950">Prêt ?</p>
            <p className="text-[12px] text-pink-900/60 mt-1">Choisis la bonne voie avant la rangée.</p>
          </div>
        </div>
      )}

      {phase === "over" && (
        <div className="absolute inset-0 flex items-center justify-center bg-pink-950/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-xl">
            <p className="font-heading text-base font-bold text-pink-950">
              {hud.lives > 0 ? "Parcours terminé !" : "Le cerveau a trébuché"}
            </p>
            <p className="mt-1 text-[12px] text-pink-900/60">
              {hud.score} points · {hud.correct}/{hud.index} bonnes réponses · {accuracy}%
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setRunId((n) => n + 1);
                  setPhase("countdown");
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-500 py-2 text-[12px] font-bold text-white hover:bg-violet-600"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Rejouer
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full rounded-xl border border-pink-100 py-2 text-[12px] font-bold text-pink-900/70 hover:bg-pink-50"
              >
                Retour aux jeux
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}