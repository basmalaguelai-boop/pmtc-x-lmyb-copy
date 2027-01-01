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

function drawBrain(ctx, x, y, t) {
  const bob = Math.sin(t / 90) * 3;
  const swing = Math.sin(t / 70) * 7;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.lineCap = "round";

  // jambes qui courent
  ctx.strokeStyle = "#1A1A1A";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-6 + swing, 32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, 16);
  ctx.lineTo(6 - swing, 32);
  ctx.stroke();

  // corps
  ctx.fillStyle = "#FFB7C5";
  ctx.strokeStyle = "#1A1A1A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // circonvolutions
  ctx.beginPath();
  ctx.arc(-10, -7, 7.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(9, -8, 6.5, 0, Math.PI * 2);
  ctx.stroke();

  // lunettes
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

function draw(ctx, s, item) {
  const { w, h } = s;
  if (!w || !h) return;

  ctx.fillStyle = "#FDF2F8";
  ctx.fillRect(0, 0, w, h);

  const laneW = w / 3;
  const playerY = h - 74;

  // couloirs + séparateurs qui défilent (impression de course)
  ctx.fillStyle = "#F8F0FF";
  ctx.fillRect(laneW * 0.06, 0, laneW * 2.88, h);
  ctx.strokeStyle = "#E6D9F7";
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 18]);
  ctx.lineDashOffset = -((s.t / 8) % 34);
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(laneW * i, 0);
    ctx.lineTo(laneW * i, h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;

  // rangée de réponses qui descend vers le cerveau
  if (item) {
    const rowY = -70 + (playerY + 70) * s.rowT;
    for (let i = 0; i < 3; i += 1) {
      const cx = laneW * (i + 0.5);
      const bw = Math.min(laneW - 12, 150);
      const bh = 58;
      const x = cx - bw / 2;
      const y = rowY - bh / 2;
      const active = s.lane === i;

      roundRect(ctx, x, y, bw, bh, 14);
      ctx.fillStyle = active ? "#FFFFFF" : "#FBF6FF";
      ctx.fill();
      ctx.lineWidth = active ? 3 : 2;
      ctx.strokeStyle = active ? "#7C3AED" : "#E3D5F7";
      ctx.stroke();

      const size = bw < 105 ? 11 : 12.5;
      ctx.font = `700 ${size}px Montserrat, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#2A1F45";
      const lines = wrapText(ctx, item[i]?.text, bw - 14);
      lines.forEach((line, k) => {
        const dy = (k - (lines.length - 1) / 2) * (size + 3);
        ctx.fillText(line, cx, y + bh / 2 + dy);
      });
    }
  }

  drawBrain(ctx, laneW * (s.lane + 0.5), playerY, s.t);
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
        style={{ height: 330 }}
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