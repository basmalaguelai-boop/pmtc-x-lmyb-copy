// CircuitEditor — Real electrical components (PhET-style symbols) + quiz.
import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const COMPONENTS = [
  { id: "battery", name: "Pile", color: "#fbbf24", resistance: 0, voltage: 9 },
  { id: "wire", name: "Fil", color: "#64748b", resistance: 0 },
  { id: "bulb", name: "Ampoule", color: "#f59e0b", resistance: 10 },
  { id: "resistor", name: "Résistance", color: "#ef4444", resistance: 20 },
  { id: "switch", name: "Interrupteur", color: "#06b6d4", resistance: 0, toggleable: true },
  { id: "voltmeter", name: "Voltmètre", color: "#8b5cf6", resistance: 0 },
  { id: "ammeter", name: "Ampèremètre", color: "#ec4899", resistance: 0 },
];

const QUIZ = [
  { question: "Un circuit fermé permet:", options: ["Le courant de circuler", "Rien", "La lumière", "Le son"], correct: 0, explanation: "Un circuit fermé (boucle complète) permet au courant de circuler. Un circuit ouvert l'empêche." },
  { question: "L'intensité se mesure avec:", options: ["Un voltmètre", "Un ampèremètre (en série)", "Un thermomètre", "Rien"], correct: 1, explanation: "L'ampèremètre se branche en série pour mesurer l'intensité (en Ampères)." },
  { question: "La tension se mesure avec:", options: ["Un ampèremètre", "Un voltmètre (en dérivation)", "Un chronomètre", "Rien"], correct: 1, explanation: "Le voltmètre se branche en dérivation (parallèle) pour mesurer la tension (en Volts)." },
];

const ROWS = 4, COLS = 6, BATTERY_V = 9;

function ComponentSVG({ type, size = 40, dark, switchClosed = true, brightness = 0 }) {
  const stroke = dark ? "#e2e8f0" : "#1e293b";
  const sw = 2;
  switch (type) {
    case "battery": return (<svg width={size} height={size} viewBox="0 0 40 40"><line x1="14" y1="8" x2="14" y2="32" stroke="#fbbf24" strokeWidth="3" /><line x1="20" y1="14" x2="20" y2="26" stroke="#fbbf24" strokeWidth="2" /><line x1="22" y1="8" x2="22" y2="32" stroke="#fbbf24" strokeWidth="3" /><line x1="28" y1="14" x2="28" y2="26" stroke="#fbbf24" strokeWidth="2" /><text x="10" y="14" fill="#fbbf24" fontSize="8" fontWeight="bold">+</text><text x="30" y="14" fill="#94a3b8" fontSize="8" fontWeight="bold">−</text></svg>);
    case "wire": return (<svg width={size} height={size} viewBox="0 0 40 40"><line x1="4" y1="20" x2="36" y2="20" stroke={stroke} strokeWidth={sw} /><circle cx="4" cy="20" r="2" fill={stroke} /><circle cx="36" cy="20" r="2" fill={stroke} /></svg>);
    case "bulb": return (<svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill={brightness > 0 ? `rgba(250,204,21,${brightness * 0.4})` : "none"} stroke="#f59e0b" strokeWidth={sw} /><line x1="11" y1="11" x2="29" y2="29" stroke="#f59e0b" strokeWidth={sw} /><line x1="29" y1="11" x2="11" y2="29" stroke="#f59e0b" strokeWidth={sw} /><line x1="14" y1="4" x2="26" y2="4" stroke={stroke} strokeWidth={sw} /><line x1="14" y1="36" x2="26" y2="36" stroke={stroke} strokeWidth={sw} /></svg>);
    case "resistor": return (<svg width={size} height={size} viewBox="0 0 40 40"><line x1="4" y1="20" x2="8" y2="20" stroke={stroke} strokeWidth={sw} /><path d="M8,20 L11,14 L15,26 L19,14 L23,26 L27,14 L31,26 L33,20" fill="none" stroke="#ef4444" strokeWidth={sw} /><line x1="33" y1="20" x2="36" y2="20" stroke={stroke} strokeWidth={sw} /></svg>);
    case "switch": return (<svg width={size} height={size} viewBox="0 0 40 40"><circle cx="8" cy="20" r="2.5" fill={stroke} /><circle cx="32" cy="20" r="2.5" fill={stroke} /><line x1="8" y1="20" x2="32" y2="20" stroke={stroke} strokeWidth={sw} />{switchClosed ? <line x1="8" y1="20" x2="32" y2="20" stroke="#06b6d4" strokeWidth="3" /> : <line x1="8" y1="20" x2="28" y2="8" stroke="#06b6d4" strokeWidth="3" />}</svg>);
    case "voltmeter": return (<svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="#8b5cf6" strokeWidth={sw} /><text x="20" y="25" textAnchor="middle" fill="#8b5cf6" fontSize="14" fontWeight="bold">V</text><line x1="20" y1="2" x2="20" y2="6" stroke={stroke} strokeWidth={sw} /><line x1="20" y1="34" x2="20" y2="38" stroke={stroke} strokeWidth={sw} /></svg>);
    case "ammeter": return (<svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="#ec4899" strokeWidth={sw} /><text x="20" y="25" textAnchor="middle" fill="#ec4899" fontSize="14" fontWeight="bold">A</text><line x1="20" y1="2" x2="20" y2="6" stroke={stroke} strokeWidth={sw} /><line x1="20" y1="34" x2="20" y2="38" stroke={stroke} strokeWidth={sw} /></svg>);
    default: return null;
  }
}

function getNeighbors(r, c) { return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([nr,nc]) => nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS); }
function isConductive(comp, switchStates, key) { if (!comp) return false; if (comp === "switch") return switchStates[key] !== false; return true; }
function bfs(start, end, grid, switchStates, excludeKey) {
  const queue = [{ r: start.r, c: start.c, path: [start.key] }];
  const visited = new Set([start.key]);
  while (queue.length > 0) {
    const { r, c, path } = queue.shift();
    if (r === end.r && c === end.c) return path;
    for (const [nr, nc] of getNeighbors(r, c)) {
      const key = `${nr},${nc}`;
      if (key === excludeKey || visited.has(key)) continue;
      if (isConductive(grid[key], switchStates, key)) { visited.add(key); queue.push({ r: nr, c: nc, path: [...path, key] }); }
    }
  }
  return null;
}
function solveCircuit(grid, switchStates) {
  const batteryKey = Object.keys(grid).find(k => grid[k] === "battery");
  if (!batteryKey) return { isClosed: false, current: 0, voltage: 0, loop: [] };
  const [br, bc] = batteryKey.split(",").map(Number);
  const neighbors = getNeighbors(br, bc).map(([nr, nc]) => ({ r: nr, c: nc, key: `${nr},${nc}` })).filter(n => isConductive(grid[n.key], switchStates, n.key));
  if (neighbors.length < 2) return { isClosed: false, current: 0, voltage: BATTERY_V, loop: [] };
  for (let i = 0; i < neighbors.length; i++) {
    for (let j = i + 1; j < neighbors.length; j++) {
      const path = bfs(neighbors[i], neighbors[j], grid, switchStates, batteryKey);
      if (path) {
        const loop = [batteryKey, ...path];
        const totalR = loop.reduce((sum, key) => { const comp = grid[key]; if (comp === "bulb") return sum + 10; if (comp === "resistor") return sum + 20; return sum; }, 0);
        return { isClosed: true, current: totalR > 0 ? BATTERY_V / totalR : 0, voltage: BATTERY_V, loop };
      }
    }
  }
  return { isClosed: false, current: 0, voltage: BATTERY_V, loop: [] };
}

export default function CircuitEditor({ chapter, onBack }) {
  const [grid, setGrid] = useState({});
  const [selected, setSelected] = useState(null);
  const [switchStates, setSwitchStates] = useState({});
  const [showQuiz, setShowQuiz] = useState(false);

  const result = solveCircuit(grid, switchStates);
  const bulbInLoop = result.loop.some(k => grid[k] === "bulb");
  const bulbBrightness = result.isClosed && bulbInLoop ? Math.min(1, result.current * 2) : 0;

  function placeCell(r, c) { const key = `${r},${c}`; if (grid[key] || !selected) return; setGrid({ ...grid, [key]: selected }); if (selected === "switch") setSwitchStates({ ...switchStates, [key]: true }); setSelected(null); }
  function removeCell(r, c) { const key = `${r},${c}`; const ng = { ...grid }; delete ng[key]; setGrid(ng); const ns = { ...switchStates }; delete ns[key]; setSwitchStates(ns); }
  function toggleSwitch(r, c) { const key = `${r},${c}`; setSwitchStates({ ...switchStates, [key]: !switchStates[key] }); }
  function reset() { setGrid({}); setSwitchStates({}); setSelected(null); }

  return (
    <LabShell title="Constructeur de Circuits" description="Circuits électriques interactifs" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les circuits électriques" description="Sélectionne un composant puis clique sur la grille. Crée une boucle fermée (pile + fils + ampoule) pour allumer!" color="#fbbf24" dark={dark} /></div>
                <div className="flex gap-4">
                  <div className="flex flex-col gap-2">
                    {COMPONENTS.map(comp => (
                      <button key={comp.id} onClick={() => setSelected(comp.id)} className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-lg border-2 transition ${selected === comp.id ? "border-amber-400 bg-amber-400/20" : dark ? "border-slate-600 bg-slate-700/30" : "border-slate-200 bg-slate-50"}`}>
                        <ComponentSVG type={comp.id} size={28} dark={dark} />
                        <span className={`text-[8px] font-bold ${dark ? "text-slate-200" : "text-slate-700"}`}>{comp.name}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
                      {Array.from({ length: ROWS * COLS }).map((_, i) => {
                        const r = Math.floor(i / COLS), c = i % COLS, key = `${r},${c}`;
                        const comp = grid[key];
                        const inLoop = result.loop.includes(key);
                        const isSwitch = comp === "switch";
                        const switchClosed = switchStates[key] !== false;
                        return (
                          <div key={key} onClick={() => comp ? (isSwitch ? toggleSwitch(r, c) : removeCell(r, c)) : placeCell(r, c)}
                            className={`relative w-10 h-10 rounded-lg border-2 flex items-center justify-center cursor-pointer transition ${comp ? (inLoop && result.isClosed ? "border-green-400 bg-green-400/10" : dark ? "border-slate-500 bg-slate-700/50" : "border-slate-300 bg-white") : selected ? dark ? "border-dashed border-amber-400/50 bg-slate-800/30" : "border-dashed border-amber-400/50 bg-slate-100" : dark ? "border-dashed border-slate-600 bg-slate-800/20" : "border-dashed border-slate-300 bg-slate-50"}`}>
                            {comp && <ComponentSVG type={comp} size={32} dark={dark} switchClosed={switchClosed} brightness={comp === "bulb" ? bulbBrightness : 0} />}
                            {comp === "bulb" && bulbBrightness > 0 && <div className="absolute inset-0 rounded-lg pointer-events-none" style={{ boxShadow: `0 0 ${20 * bulbBrightness}px ${5 * bulbBrightness}px rgba(250,204,21,${bulbBrightness * 0.6})` }} />}
                            {isSwitch && <span className={`absolute -top-1 -right-1 text-[7px] font-bold ${switchClosed ? "text-green-400" : "text-red-400"}`}>{switchClosed ? "ON" : "OFF"}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Tension" value={result.voltage} unit=" V" color="#fbbf24" dark={dark} info="La tension (U) est fournie par la pile. En Volts." />
                <Display label="Courant" value={result.current.toFixed(2)} unit=" A" color={result.isClosed ? "#10b981" : "#ef4444"} dark={dark} info="I = U/R. Le courant ne circule que si le circuit est fermé." />
                <Display label="État" value={result.isClosed ? "Fermé" : "Ouvert"} color={result.isClosed ? "#10b981" : "#ef4444"} dark={dark} info="Circuit fermé = boucle complète. Le courant peut circuler." />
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