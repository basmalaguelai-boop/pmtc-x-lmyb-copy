import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Play, Plus, Trash2, Loader2, ChevronLeft, Terminal, Image as ImageIcon } from "lucide-react";
import { usePyodide } from "@/hooks/usePyodide";
import { TI_PYTHON_PREAMBLE } from "@/lib/tiPythonShim";

const DEFAULT_SCRIPTS = [
  {
    name: "HELLO",
    code: `from ti_system import *

disp("Bonjour !")
disp("2 + 2 =", 2 + 2)
disp("Python sur TI-83 !")`,
  },
  {
    name: "DESSIN",
    code: `from ti_draw import *

clear()
set_color(200, 50, 50)
fill_rect(50, 50, 100, 100)
set_color(50, 100, 200)
draw_circle(200, 120, 40)
set_color(50, 180, 50)
draw_string("TI-83 Python", 90, 200)
draw_line(10, 10, 310, 230)`,
  },
  {
    name: "COURBE",
    code: `import math
from ti_plotlib import *

window(-6.28, 6.28, -2, 2)
clear()
grid()
axes()
color(30, 80, 200)
xs = [-6.28 + i * 0.1 for i in range(126)]
ys = [math.sin(x) for x in xs]
for i in range(len(xs) - 1):
    line(xs[i], ys[i], xs[i+1], ys[i+1])
color(200, 30, 30)
title("y = sin(x)")`,
  },
  {
    name: "STATS",
    code: `import random
from ti_plotlib import *

data = [random.gauss(0, 1) for _ in range(100)]
moy = sum(data) / len(data)
print("Moyenne:", round(moy, 3))
print("Min:", round(min(data), 3))
print("Max:", round(max(data), 3))

window(-4, 4, 0, 20)
clear()
axes()
color(50, 120, 200)
bins = [-3, -2, -1, 0, 1, 2, 3]
heights = [0] * (len(bins) - 1)
for v in data:
    for i in range(len(bins) - 1):
        if bins[i] <= v < bins[i+1]:
            heights[i] += 1
            break
for i in range(len(heights)):
    fill_rect = None
    line(bins[i], 0, bins[i], heights[i])
    line(bins[i], heights[i], bins[i+1], heights[i])
    line(bins[i+1], heights[i], bins[i+1], 0)
color(200, 30, 30)
title("Histogramme gaussien")`,
  },
];

export default function PythonView({ onQuit }) {
  const { load } = usePyodide();
  const [scripts, setScripts] = useState(() => {
    try {
      const s = localStorage.getItem("ti_python_scripts");
      return s ? JSON.parse(s) : DEFAULT_SCRIPTS;
    } catch { return DEFAULT_SCRIPTS; }
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [pyStatus, setPyStatus] = useState("idle");
  const [showCanvas, setShowCanvas] = useState(false);
  const [error, setError] = useState(null);
  const pyRef = useRef(null);
  const preambleDone = useRef(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem("ti_python_scripts", JSON.stringify(scripts)); } catch { /* ignore */ }
  }, [scripts]);

  const activeScript = scripts[activeIdx];

  const ensurePyodide = useCallback(async () => {
    if (pyRef.current) return pyRef.current;
    setPyStatus("loading");
    const py = await load();
    if (!py) { setPyStatus("error"); return null; }
    if (!preambleDone.current) {
      try {
        py.runPython(TI_PYTHON_PREAMBLE);
        preambleDone.current = true;
      } catch (e) {
        console.error("[TI-Python] Preamble failed", e);
      }
    }
    pyRef.current = py;
    setPyStatus("ready");
    return py;
  }, [load]);

  async function handleRun() {
    if (!activeScript || running) return;
    setRunning(true);
    setError(null);
    setOutput("");
    setShowCanvas(true);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 320, 240);
      ctx.fillStyle = "#000";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.font = "12px monospace";
    }

    const py = await ensurePyodide();
    if (!py) {
      setOutput("Erreur : impossible de charger l'interpréteur Python (vérifiez votre connexion).");
      setRunning(false);
      return;
    }

    if (canvas) {
      const ctx = canvas.getContext("2d");
      py.globals.set("_js_draw_ctx", ctx);
    }

    let out = "";
    py.setStdout({ batched: (s) => { out += s; setOutput(out); } });
    py.setStderr({ batched: (s) => { out += s; setOutput(out); } });

    try {
      await py.runPythonAsync(activeScript.code);
      if (!out.trim()) setOutput("✓ Exécution terminée (pas de sortie)");
    } catch (e) {
      const msg = String(e?.message || e);
      setError(msg);
      setOutput(out + (out ? "\n" : "") + "❌ " + msg);
    }
    setRunning(false);
  }

  function handleNewScript() {
    const name = "SCRIPT" + (scripts.length + 1);
    setScripts(prev => [...prev, { name, code: "" }]);
    setActiveIdx(scripts.length);
  }

  function handleDeleteScript() {
    if (scripts.length <= 1) return;
    setScripts(prev => prev.filter((_, i) => i !== activeIdx));
    setActiveIdx(0);
  }

  function handleCodeChange(e) {
    setScripts(prev => prev.map((s, i) => i === activeIdx ? { ...s, code: e.target.value } : s));
  }

  function handleRename(e) {
    setScripts(prev => prev.map((s, i) => i === activeIdx ? { ...s, name: e.target.value.toUpperCase().slice(0, 8) } : s));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mt-4 rounded-2xl border-2 border-primary/30 bg-card shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-primary/10 border-b-2 border-primary/20">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">🐍</span>
          <div>
            <p className="font-heading font-bold text-sm text-foreground">Python — TI-83 Premium CE</p>
            <p className="text-[10px] text-muted-foreground font-body">
              {pyStatus === "idle" && "Prêt à charger"}
              {pyStatus === "loading" && "Chargement de l'interpréteur…"}
              {pyStatus === "ready" && "Interpréteur prêt"}
              {pyStatus === "error" && "Erreur de chargement"}
            </p>
          </div>
        </div>
        <button
          onClick={onQuit}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-bold hover:bg-secondary/80 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Quitter
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-0">
        {/* Script list */}
        <div className="md:w-40 flex-shrink-0 border-b-2 md:border-b-0 md:border-r-2 border-border bg-muted/30 p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Scripts</p>
          <div className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible">
            {scripts.map((s, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={`flex-shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  i === activeIdx ? "bg-primary text-primary-foreground" : "bg-card border border-border text-foreground hover:bg-muted"
                }`}
              >
                <span className="font-code text-[10px]">{s.name}</span>
              </button>
            ))}
            <button
              onClick={handleNewScript}
              className="flex-shrink-0 px-2.5 py-1.5 rounded-lg bg-secondary/50 border border-dashed border-border text-xs font-bold text-muted-foreground hover:bg-secondary transition flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Nouveau
            </button>
          </div>
          {scripts.length > 1 && (
            <button
              onClick={handleDeleteScript}
              className="hidden md:flex items-center gap-1 mt-2 px-2.5 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-bold hover:bg-destructive/20 transition w-full justify-center"
            >
              <Trash2 className="w-3 h-3" /> Supprimer
            </button>
          )}
        </div>

        {/* Editor + Output */}
        <div className="flex-1 p-3 space-y-3">
          {/* Script name */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground">Nom :</span>
            <input
              value={activeScript?.name || ""}
              onChange={handleRename}
              className="px-2 py-1 text-xs font-code font-bold border border-border rounded-lg bg-card text-foreground focus:outline-none focus:border-primary w-24"
              maxLength={8}
            />
          </div>

          {/* Code editor */}
          <div className="relative">
            <textarea
              value={activeScript?.code || ""}
              onChange={handleCodeChange}
              spellCheck={false}
              className="w-full h-44 p-3 text-xs font-code leading-relaxed bg-[#1e1e2e] text-[#cdd6f4] border-2 border-border rounded-xl resize-none focus:outline-none focus:border-primary scrollbar-hide"
              placeholder="from ti_system import *
disp('Hello!')"
            />
          </div>

          {/* Run button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRun}
              disabled={running}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 active:scale-95 transition disabled:opacity-50"
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {running ? "Exécution…" : "Exécuter"}
            </button>
            <button
              onClick={() => { setOutput(""); setError(null); setShowCanvas(false); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-secondary-foreground text-xs font-bold hover:bg-secondary/80 transition"
            >
              Effacer
            </button>
          </div>

          {/* Output + Canvas */}
          {(output || showCanvas) && (
            <div className="grid md:grid-cols-2 gap-3">
              {/* Console output */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Terminal className="w-3 h-3" /> Console
                </p>
                <pre className={`p-3 text-xs font-code leading-relaxed rounded-xl border-2 border-border max-h-40 overflow-auto scrollbar-hide ${
                  error ? "bg-destructive/5 text-destructive" : "bg-muted/50 text-foreground"
                }`}>
                  {output || "—"}
                </pre>
              </div>

              {/* Canvas (ti_draw / ti_plotlib) */}
              {showCanvas && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> Écran 320×240
                  </p>
                  <div className="rounded-xl border-2 border-border bg-white p-1 inline-block">
                    <canvas
                      ref={canvasRef}
                      width={320}
                      height={240}
                      className="rounded-lg"
                      style={{ imageRendering: "pixelated", maxWidth: "100%" }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Help footer */}
      <div className="px-4 py-2 bg-muted/20 border-t-2 border-border">
        <p className="text-[10px] text-muted-foreground font-body">
          Modules TI : <b>ti_system</b> (disp, get_key) · <b>ti_draw</b> (clear, set_color, draw_line, fill_rect, draw_string) · <b>ti_plotlib</b> (window, axes, grid, plot, line, scatter) · <b>math</b> · <b>random</b> · <b>time</b>
        </p>
      </div>
    </motion.div>
  );
}