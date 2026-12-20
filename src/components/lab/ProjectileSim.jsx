// ProjectileSim — Projectile motion with adjustable angle and speed.
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const G = 9.81;

const QUIZ = [
  { question: "La trajectoire d'un projectile est:", options: ["Droite", "Parabolique", "Circulaire", "Aléatoire"], correct: 1, explanation: "Dans un champ de pesanteur uniforme, la trajectoire est une parabole." },
  { question: "L'angle optimal pour la portée maximale est:", options: ["30°", "45°", "60°", "90°"], correct: 1, explanation: "À 45°, la portée est maximale (sans frottements). C'est le compromis hauteur/vitesse." },
  { question: "Au sommet de la trajectoire:", options: ["Vitesse nulle", "Vy = 0 (mais Vx ≠ 0)", "Vitesse max", "Tout est nul"], correct: 1, explanation: "Au sommet, la composante verticale Vy = 0, mais la composante horizontale Vx reste constante." },
];

export default function ProjectileSim({ chapter, onBack }) {
  const [angle, setAngle] = useState(45);
  const [speed, setSpeed] = useState(20);
  const [animating, setAnimating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  const rad = (angle * Math.PI) / 180;
  const vx = speed * Math.cos(rad);
  const vy = speed * Math.sin(rad);
  const tFlight = (2 * vy) / G;
  const range = vx * tFlight;
  const maxH = (vy * vy) / (2 * G);

  const trajectory = useMemo(() => {
    const points = [];
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * tFlight;
      const x = vx * t;
      const y = vy * t - 0.5 * G * t * t;
      points.push({ x, y, t });
    }
    return points;
  }, [angle, speed]);

  const svgW = 500, svgH = 300;
  const maxX = Math.max(range * 1.1, 10);
  const maxY = Math.max(maxH * 1.2, 5);
  const scaleX = (svgW - 40) / maxX;
  const scaleY = (svgH - 40) / maxY;

  function play() {
    setAnimating(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 1) { clearInterval(interval); setAnimating(false); return 1; }
        return p + 0.02;
      });
    }, 30);
  }

  const currentPoint = trajectory[Math.min(Math.floor(progress * trajectory.length), trajectory.length - 1)] || { x: 0, y: 0 };
  const pathD = trajectory.map((p, i) => `${i === 0 ? "M" : "L"} ${20 + p.x * scaleX} ${svgH - 20 - p.y * scaleY}`).join(" ");
  const ballX = 20 + currentPoint.x * scaleX;
  const ballY = svgH - 20 - currentPoint.y * scaleY;

  return (
    <LabShell title="Tir Parabolique — Champ de Pesanteur" description="Mouvement parabolique et portée" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le tir parabolique" description="Dans un champ de pesanteur, la trajectoire est parabolique. x = v₀cos(α)·t, y = -½g·t² + v₀sin(α)·t." color="#fbbf24" dark={dark} /></div>
                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-64">
                  <line x1="20" y1={svgH - 20} x2={svgW - 20} y2={svgH - 20} stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="2" />
                  {[0.25, 0.5, 0.75].map(f => (
                    <line key={f} x1="20" y1={svgH - 20 - maxY * scaleY * f} x2={svgW - 20} y2={svgH - 20 - maxY * scaleY * f} stroke={dark ? "#1e293b" : "#e2e8f0"} strokeWidth="1" strokeDasharray="3 3" />
                  ))}
                  <motion.path d={pathD} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 3"
                    initial={{ pathLength: 0 }} animate={{ pathLength: progress > 0 ? 1 : 0 }} />
                  {!animating && progress === 0 && (
                    <line x1="20" y1={svgH - 20} x2={20 + vx * 3} y2={svgH - 20 - vy * 3} stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrowhead)" />
                  )}
                  <motion.circle cx={ballX} cy={ballY} r="8" fill="#3b82f6" stroke="#fff" strokeWidth="2"
                    animate={{ cx: ballX, cy: ballY }} transition={{ duration: 0.03 }} />
                  {progress >= 1 && (
                    <>
                      <line x1="20" y1={svgH - 10} x2={20 + range * scaleX} y2={svgH - 10} stroke="#10b981" strokeWidth="2" />
                      <text x={20 + range * scaleX / 2} y={svgH - 2} textAnchor="middle" fill="#10b981" style={{ fontSize: 10, fontWeight: 700 }}>Portée = {range.toFixed(1)} m</text>
                    </>
                  )}
                  <defs><marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" /></marker></defs>
                </svg>
              </div>
              <Slider label="Angle de tir" value={angle} min={0} max={90} unit="°" onChange={setAngle} color="#fbbf24" dark={dark} info="L'angle optimal pour la portée maximale est 45°." />
              <Slider label="Vitesse initiale" value={speed} min={5} max={40} unit=" m/s" onChange={setSpeed} color="#ef4444" dark={dark} info="Plus la vitesse est grande, plus la portée et la hauteur sont grandes." />
              <div className="flex gap-2">
                <Button label={animating ? "En cours..." : "Lancer"} active={animating} color="#3b82f6" dark={dark} onClick={play} />
                <Button label="Reset" color="#64748b" dark={dark} onClick={() => { setProgress(0); setAnimating(false); }} />
                <Button label="Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Portée" value={range.toFixed(1)} unit=" m" color="#10b981" dark={dark} info="Distance horizontale maximale. Max à α=45°." />
                <Display label="Hauteur max" value={maxH.toFixed(1)} unit=" m" color="#8b5cf6" dark={dark} info="Hauteur maximale atteinte. Max à α=90°." />
                <Display label="Temps de vol" value={tFlight.toFixed(1)} unit=" s" color="#fbbf24" dark={dark} info="t = 2v₀sin(α)/g. Temps total du vol." />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}