import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import ModeMenuView from "@/components/calculatrice/ModeMenuView";
import CalcMenuView from "@/components/calculatrice/CalcMenuView";
import StatMenuView from "@/components/calculatrice/StatMenuView";
import StatEditView from "@/components/calculatrice/StatEditView";
import StatResultView from "@/components/calculatrice/StatResultView";
import PrgmMenuView from "@/components/calculatrice/PrgmMenuView";
import PrgmEditView from "@/components/calculatrice/PrgmEditView";
import PrgmRunView from "@/components/calculatrice/PrgmRunView";
import SequenceEditorView from "@/components/calculatrice/SequenceEditorView";
import SeqTableView from "@/components/calculatrice/SeqTableView";
import PythonView from "@/components/calculatrice/PythonView";
import MatrixView from "@/components/calculatrice/MatrixView";
import { emptyMatrices } from "@/lib/ti84Matrix";
import { MODE_ROWS, DEFAULT_MODE, formatResult } from "@/lib/ti84Mode";
import { MENUS } from "@/lib/ti84Menus";
import { scanRoot, findIntersection, scanExtremum, derivative, integrate, toFraction } from "@/lib/ti84Numeric";
import { STAT_LISTS, emptyLists, sortList, oneVarStats, twoVarStats, linReg, quadReg, expReg, medMed } from "@/lib/ti84Stats";
import { evaluateEx, compileY, compileVar } from "@/lib/ti84Math";
import { sampleParametric, samplePolar } from "@/lib/ti84Graph";
import { chiSquareGOF, statTestForm } from "@/lib/ti84Tests";
import { runProgram } from "@/lib/ti84Basic";
import GraphView from "@/components/calculatrice/GraphView";
import FormView from "@/components/calculatrice/FormView";
import StatPlotView from "@/components/calculatrice/StatPlotView";
import FinanceView from "@/components/calculatrice/FinanceView";
import YRowsView from "@/components/calculatrice/YRowsView";

import { GRAPH_ROW, CTRL_ROW, ROW1, ROW2, ROW3, ROW4, ROW5, ROW6, ROW7, ALL_KEYS } from "@/lib/ti84Keys";
import { Key, DPad } from "@/components/calculatrice/HardwareKeys";
import { StatusBar, TableView, WindowView } from "@/components/calculatrice/ScreenViews";

// ════════════════════════════════════════════════════════════
//  ÉCRAN LCD COULEUR — fond blanc rétroéclairé, barre de statut réelle
// ════════════════════════════════════════════════════════════
const LCD_BG = "#E9EDE5";
const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

// Construit la liste ordonnée des champs de l'éditeur de suites selon le type
function buildSeqFields(seqType) {
  const fields = [{ key: "type" }, { key: "nMin" }];
  ["u", "v", "w"].forEach((s) => {
    fields.push({ key: `${s}_n` });
    if (seqType >= 1) fields.push({ key: `${s}_init1` });
    if (seqType >= 2) fields.push({ key: `${s}_init2` });
  });
  return fields;
}

// ════════════════════════════════════════════════════════════
//  COMPOSANT PRINCIPAL
// ════════════════════════════════════════════════════════════
export default function TI83Simulator({ hideCaption = false }) {
  const [expr, setExpr] = useState("");
  // Y= : jusqu'à 10 fonctions, 3 paires paramétriques, 6 fonctions polaires
  const [fnRows, setFnRows] = useState({
    function: ["X²-3X+1", "", "", "", "", "", "", "", "", ""],
    parametric: ["T", "T^2", "", "", "", ""],
    polar: ["", "", "", "", "", ""],
  });
  const yExprs = fnRows.function;
  const [activeY, setActiveY] = useState(0);
  const [secondActive, setSecondActive] = useState(false);
  const [alphaActive, setAlphaActive] = useState(false);
  const [modeSel, setModeSel] = useState(DEFAULT_MODE);
  const [modeRow, setModeRow] = useState(0);
  const [modeCol, setModeCol] = useState(0);
  const [menu, setMenu] = useState(null);
  const [menuReturnMode, setMenuReturnMode] = useState(null);
  const [calcResult, setCalcResult] = useState(null);
  const [statLists, setStatLists] = useState(emptyLists);
  const [matrices, setMatrices] = useState(emptyMatrices);
  const [statCol, setStatCol] = useState(0);
  const [statSel, setStatSel] = useState(0);
  const [statEditCol, setStatEditCol] = useState(0);
  const [statEditRow, setStatEditRow] = useState(0);
  const [statEditBuf, setStatEditBuf] = useState(null);
  const [statResult, setStatResult] = useState(null);
  const [statPlot, setStatPlot] = useState({ on: true, type: 0, x: 0, y: 1 });
  const [statPlotSel, setStatPlotSel] = useState(0);
  const [form, setForm] = useState(null);
  const [ansValue, setAnsValue] = useState("0");
  const [homeLog, setHomeLog] = useState([]);
  const [calcVars, setCalcVars] = useState({});
  const [lastEntry, setLastEntry] = useState("");
  const [errInfo, setErrInfo] = useState(null);
  const [errSel, setErrSel] = useState(0);
  // SEQ — éditeur de suites (mode SEQ)
  const [seqType, setSeqType] = useState(1); // 0=SEQ(n), 1=SEQ(n+1), 2=SEQ(n+2)
  const [seqNMin, setSeqNMin] = useState(1);
  const [seqData, setSeqData] = useState({ u_n: "u(n-1)+1", v_n: "", w_n: "", u_init1: "1", v_init1: "", w_init1: "", u_init2: "", v_init2: "", w_init2: "" });
  const [seqSelField, setSeqSelField] = useState(2); // 0=type, 1=nMin, 2+=u_n...
  const [seqEditBuf, setSeqEditBuf] = useState(null);
  // PRGM — programmes, éditeur, exécution
  const [programs, setPrograms] = useState([
    { name: "TABLE", lines: ["Disp \"TABLE DE 7\"", "For(X,1,10)", "Disp 7*X", "End", "Disp \"FIN\""] },
    { name: "SOMME", lines: ["0→S", "For(X,1,100)", "S+X→S", "End", "Disp \"SOMME=\",S"] },
    { name: "FACTOR", lines: ["Disp \"ENTIER N:\"", "Input N", "1→F", "For(X,1,N)", "F*X→F", "End", "Disp \"N!=\",F"] },
  ]);
  const [prgmTab, setPrgmTab] = useState(0); // 0=EXEC, 1=EDIT, 2=NEW
  const [prgmMenuSel, setPrgmMenuSel] = useState(0);
  const [prgmNewName, setPrgmNewName] = useState("");
  const [prgmEditIdx, setPrgmEditIdx] = useState(-1);
  const [prgmEditLines, setPrgmEditLines] = useState([""]);
  const [prgmEditLine, setPrgmEditLine] = useState(0);
  const [prgmEditCol, setPrgmEditCol] = useState(0);
  const [prgmEditBuf, setPrgmEditBuf] = useState(null);
  const [prgmRunOutput, setPrgmRunOutput] = useState([]);
  const [prgmRunWaiting, setPrgmRunWaiting] = useState(false);
  const [prgmWaitType, setPrgmWaitType] = useState(null);
  const [prgmInputBuf, setPrgmInputBuf] = useState("");
  const [prgmInputPrompt, setPrgmInputPrompt] = useState("?");
  const [prgmRunDone, setPrgmRunDone] = useState(false);
  const [prgmRunName, setPrgmRunName] = useState("");
  const prgmInputResolver = useRef(null);
  const prgmPauseResolver = useRef(null);
  const angleMode = modeSel.angle === 1 ? "DEGREE" : "RADIAN";

  // ── Édition Y= selon le mode : fonction (0), paramétrique (1), polaire (2) ──
  const fnMode = modeSel.func;
  const rowSet = fnMode === 1 ? "parametric" : fnMode === 2 ? "polar" : "function";
  const rows = fnRows[rowSet];
  const setRows = (upd) =>
    setFnRows((prev) => ({ ...prev, [rowSet]: typeof upd === "function" ? upd(prev[rowSet]) : upd }));
  const varToken = fnMode === 1 ? "T" : fnMode === 2 ? "θ" : "X";
  const rowLabels =
    fnMode === 1
      ? ["X1T=", "Y1T=", "X2T=", "Y2T=", "X3T=", "Y3T="]
      : fnMode === 2
      ? ["r1=", "r2=", "r3=", "r4=", "r5=", "r6="]
      : yExprs.map((_, i) => `Y${i + 1}=`);
  const curRow = Math.min(activeY, rows.length - 1);

  function applyZoom(id) {
    setCalcResult(null);
    if (id === "std") setWin({ xMin: -10, xMax: 10, yMin: -10, yMax: 10 });
    else if (id === "in" || id === "out") {
      const f = id === "in" ? 0.5 : 2;
      const cx = (win.xMin + win.xMax) / 2, cy = (win.yMin + win.yMax) / 2;
      const hw = (win.xMax - win.xMin) / 2 * f, hh = (win.yMax - win.yMin) / 2 * f;
      setWin({ xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh });
    } else if (id === "fit") {
      let mn = Infinity, mx = -Infinity;
      activeFns.forEach(({ fn }) => { if (fn) for (let i = 0; i <= 200; i++) { const x = win.xMin + (win.xMax - win.xMin) * i / 200; const y = fn(x); if (Number.isFinite(y)) { mn = Math.min(mn, y); mx = Math.max(mx, y); } } });
      if (Number.isFinite(mn) && Number.isFinite(mx)) { const pad = ((mx - mn) * 0.1) || 1; setWin(p => ({ ...p, yMin: mn - pad, yMax: mx + pad })); }
    } else if (id === "square") {
      const xr = win.xMax - win.xMin, cy = (win.yMin + win.yMax) / 2, yr = xr * 0.75;
      setWin(p => ({ ...p, yMin: cy - yr / 2, yMax: cy + yr / 2 }));
    } else if (id === "decimal") setWin({ xMin: -4.7, xMax: 4.7, yMin: -3.1, yMax: 3.1 });
    else if (id === "stat") {
      const xs = (statLists[STAT_LISTS[statPlot.x]] || []).filter((v) => Number.isFinite(v));
      const ys = (statLists[STAT_LISTS[statPlot.y]] || []).filter((v) => Number.isFinite(v));
      const allX = xs.length ? xs : ys;
      if (!allX.length) { showFlash("LISTES VIDES"); return; }
      const xLo = Math.min(...allX), xHi = Math.max(...allX);
      const yLo = ys.length ? Math.min(...ys, ...xs) : xLo;
      const yHi = ys.length ? Math.max(...ys, ...xs) : xHi;
      const px = (xHi - xLo) * 0.1 || 1, py = (yHi - yLo) * 0.1 || 1;
      setWin({ xMin: xLo - px, xMax: xHi + px, yMin: yLo - py, yMax: yHi + py });
    }
  }

  function applyCalc(id) {
    setCalcResult(null);
    const af = activeFns.filter(f => f.fn);
    if (af.length === 0) { showFlash("AUCUNE FONCTION"); return; }
    const fn = af[Math.min(traceFn, af.length - 1)].fn;
    if (id === "value") { setScreenMode("trace"); return; }
    if (id === "zero") {
      const r = scanRoot(fn, win.xMin, win.xMax, traceX);
      if (r == null) { showFlash("ERR: AUCUN ZÉRO"); return; }
      setTraceX(r); setCalcResult({ type: "Zero", x: r, y: 0 }); setScreenMode("graph"); return;
    }
    if (id === "intersect") {
      if (af.length < 2) { showFlash("ERR: 2 FONCTIONS"); return; }
      const r = findIntersection(af[0].fn, af[1].fn, win.xMin, win.xMax, traceX);
      if (r == null) { showFlash("ERR: AUCUNE INTERSECTION"); return; }
      setTraceX(r); setCalcResult({ type: "Intersection", x: r, y: af[0].fn(r) }); setScreenMode("graph"); return;
    }
    if (id === "minimum") {
      const r = scanExtremum(fn, win.xMin, win.xMax, traceX, true);
      if (r == null) { showFlash("ERR: AUCUN MINIMUM"); return; }
      setTraceX(r); setCalcResult({ type: "Minimum", x: r, y: fn(r) }); setScreenMode("graph"); return;
    }
    if (id === "maximum") {
      const r = scanExtremum(fn, win.xMin, win.xMax, traceX, false);
      if (r == null) { showFlash("ERR: AUCUN MAXIMUM"); return; }
      setTraceX(r); setCalcResult({ type: "Maximum", x: r, y: fn(r) }); setScreenMode("graph"); return;
    }
    if (id === "dydx") {
      const d = derivative(fn, traceX);
      if (!Number.isFinite(d)) { showFlash("ERR"); return; }
      setCalcResult({ type: "dy/dx", x: traceX, y: d }); setScreenMode("graph"); return;
    }
    if (id === "integral") {
      openForm({
        title: "∫f(x)dx",
        fields: [
          { label: "Borne inf.", value: String(win.xMin) },
          { label: "Borne sup.", value: String(win.xMax) },
        ],
        onDone: (vals) => {
          const [lo, hi] = vals;
          const v = integrate(fn, lo, hi);
          if (!Number.isFinite(v)) { showFlash("ERR"); setScreenMode("home"); return; }
          setCalcResult({ type: "∫f(x)dx", text: `[${lo} ; ${hi}]  =  ${Number(v.toPrecision(9))}` });
          setScreenMode("graph");
        },
      });
      return;
    }
    showFlash("NON DISPONIBLE");
  }

  // ── Formulaire numérique (CALC ▸ intégrale, STAT ▸ TESTS) ──
  function openForm({ title, fields, onDone }) {
    setForm({ title, fields: fields.map((f) => ({ ...f })), sel: 0, buf: null, onDone });
    setScreenMode("form");
  }

  function handleFormKey(k) {
    if (!form) return;
    const withBuf = () =>
      form.buf === null
        ? form
        : { ...form, fields: form.fields.map((f, i) => (i === form.sel ? { ...f, value: form.buf } : f)), buf: null };
    setSecondActive(false);
    setAlphaActive(false);
    if (k.id === "clear" || k.id === "mode") { setForm(null); setScreenMode("home"); return; }
    if (k.id === "up" || k.id === "down") {
      const nf = withBuf();
      const sel = k.id === "up" ? Math.max(0, nf.sel - 1) : Math.min(nf.fields.length - 1, nf.sel + 1);
      setForm({ ...nf, sel });
      return;
    }
    if (k.id === "enter") {
      const nf = withBuf();
      if (nf.sel < nf.fields.length - 1) { setForm({ ...nf, sel: nf.sel + 1 }); return; }
      const values = nf.fields.map((f) => {
        const v = parseFloat(String(f.value).replace(",", "."));
        return Number.isFinite(v) ? v : 0;
      });
      const done = nf.onDone;
      setForm(null);
      done?.(values);
      return;
    }
    if (k.id === "del") {
      const cur = form.buf !== null ? form.buf : String(form.fields[form.sel].value);
      setForm({ ...form, buf: cur.slice(0, -1) });
      return;
    }
    let ch = "";
    if (k.type === "num") ch = k.insert === "(-)" ? "-" : k.insert;
    else if (k.id === "neg" || k.id === "sub") ch = "-";
    if (!ch || !/[0-9.\-]/.test(ch)) return;
    const cur = form.buf !== null ? form.buf : "";
    setForm({ ...form, buf: cur + ch });
  }

  // ── STAT PLOTS : configuration du tracé ──
  function handleStatPlotKey(k) {
    if (k.id === "up") setStatPlotSel((s) => Math.max(0, s - 1));
    else if (k.id === "down") setStatPlotSel((s) => Math.min(3, s + 1));
    else if (k.id === "enter") {
      setStatPlot((p) => {
        if (statPlotSel === 0) return { ...p, on: !p.on };
        if (statPlotSel === 1) return { ...p, type: (p.type + 1) % 4 };
        if (statPlotSel === 2) return { ...p, x: (p.x + 1) % 6 };
        return { ...p, y: (p.y + 1) % 6 };
      });
    } else if (k.id === "graph") { setScreenMode("graph"); }
    else if (k.id === "clear" || k.id === "mode") setScreenMode("home");
    setSecondActive(false);
    setAlphaActive(false);
  }

  function commitStatCell() {
    if (statEditBuf === null) return;
    const col = STAT_LISTS[statEditCol];
    const next = { ...statLists, [col]: [...statLists[col]] };
    if (statEditBuf === "") { next[col][statEditRow] = undefined; }
    else { const v = parseFloat(statEditBuf); if (Number.isFinite(v)) next[col][statEditRow] = v; }
    setStatLists(next);
    setStatEditBuf(null);
  }

  // ── STAT ▸ TESTS : tests d'hypothèses et intervalles de confiance ──
  function runStatTest(index) {
    const show = (r) => {
      if (!r) { showFlash("DONNÉES INSUFF."); return; }
      setStatResult(r);
      setScreenMode("statResult");
    };
    if (index === 4) { show(chiSquareGOF(statLists.L1, statLists.L2)); return; }
    const test = statTestForm(index, statLists);
    openForm({ title: test.title, fields: test.fields, onDone: (values) => show(test.compute(values)) });
  }

  function handleStatKey(k) {
    if (screenMode === "statMenu") {
      const sizes = [5, 6, 7];
      if (k.id === "left" || k.id === "right") {
        setStatCol((c) => (k.id === "right" ? (c + 1) % 3 : (c + 2) % 3));
        setStatSel(0);
      } else if (k.id === "up") setStatSel((s) => Math.max(0, s - 1));
      else if (k.id === "down") setStatSel((s) => Math.min(sizes[statCol] - 1, s + 1));
      else if (k.id === "enter") {
        if (statCol === 0) {
          const id = ["edit", "sortA", "sortD", "clr", "setup"][statSel];
          if (id === "edit") { setScreenMode("statEdit"); setStatEditCol(0); setStatEditRow(0); setStatEditBuf(null); }
          else if (id === "sortA") { setStatLists((p) => ({ ...p, L1: sortList(p.L1, true) })); showFlash("L1 TRIÉE ↑"); }
          else if (id === "sortD") { setStatLists((p) => ({ ...p, L1: sortList(p.L1, false) })); showFlash("L1 TRIÉE ↓"); }
          else if (id === "clr") { setStatLists((p) => ({ ...p, L1: [] })); showFlash("L1 EFFACÉE"); }
          else if (id === "setup") { setStatLists(emptyLists()); showFlash("RESET"); }
        } else if (statCol === 1) {
          const id = ["1var", "2var", "medmed", "linreg", "quadreg", "expreg"][statSel];
          const X = statLists.L1, Y = statLists.L2;
          const r =
            id === "1var" ? oneVarStats(X, Y.length === X.length ? Y : undefined)
            : id === "2var" ? twoVarStats(X, Y)
            : id === "linreg" ? linReg(X, Y)
            : id === "quadreg" ? quadReg(X, Y)
            : id === "expreg" ? expReg(X, Y)
            : medMed(X, Y);
          if (r) { setStatResult(r); setScreenMode("statResult"); }
          else showFlash(id === "1var" ? "L1 VIDE" : "DONNÉES INSUFF.");
        } else {
          runStatTest(statSel);
        }
      } else if (k.id === "clear" || k.id === "mode") setScreenMode("home");
      setSecondActive(false); setAlphaActive(false); return;
    }
    if (screenMode === "statEdit") {
      if (k.id === "enter") { commitStatCell(); setStatEditRow((r) => r + 1); }
      else if (k.id === "up") { commitStatCell(); setStatEditRow((r) => Math.max(0, r - 1)); }
      else if (k.id === "down") { commitStatCell(); setStatEditRow((r) => r + 1); }
      else if (k.id === "left") { commitStatCell(); setStatEditCol((c) => Math.max(0, c - 1)); setStatEditRow(0); }
      else if (k.id === "right") { commitStatCell(); setStatEditCol((c) => Math.min(5, c + 1)); setStatEditRow(0); }
      else if (k.id === "del") setStatEditBuf((b) => (b ?? "").slice(0, -1));
      else if (k.id === "clear") { setScreenMode("statMenu"); setStatEditBuf(null); }
      else if (k.type === "num") {
        const ch = k.insert === "(-)" ? "-" : k.insert;
        if (/[0-9.\-]/.test(ch)) setStatEditBuf((b) => (b === null ? ch : b + ch));
      }
      setSecondActive(false); setAlphaActive(false); return;
    }
    if (screenMode === "statResult") {
      if (["enter", "clear", "up", "down", "left", "right", "mode"].includes(k.id)) setScreenMode("statMenu");
      setSecondActive(false); setAlphaActive(false); return;
    }
  }

  // ── PRGM: démarrer l'exécution d'un programme ──
  const startProgramRun = useCallback((prog) => {
    setPrgmRunName(prog.name);
    setPrgmRunOutput([]);
    setPrgmRunDone(false);
    setPrgmRunWaiting(false);
    setScreenMode("prgmRun");
    const hooks = {
      onOutput: (text) => setPrgmRunOutput(prev => [...prev, text]),
      onClear: () => setPrgmRunOutput([]),
      onInput: async (prompt) => {
        setPrgmInputPrompt(prompt);
        setPrgmInputBuf("");
        setPrgmRunWaiting(true);
        setPrgmWaitType("input");
        return new Promise(resolve => { prgmInputResolver.current = resolve; });
      },
      onPause: async () => {
        setPrgmRunWaiting(true);
        setPrgmWaitType("pause");
        return new Promise(resolve => { prgmPauseResolver.current = resolve; });
      },
      onDone: () => setPrgmRunDone(true),
    };
    runProgram(prog.lines, hooks, angleMode);
  }, [angleMode]);

  // ── PRGM: handler de touches pour menu/éditeur/exécution ──
  function handlePrgmKey(k) {
    // Écran d'exécution
    if (screenMode === "prgmRun") {
      if (prgmRunWaiting && prgmWaitType === "input") {
        if (k.id === "enter") {
          const val = prgmInputBuf || "0";
          setPrgmRunWaiting(false);
          setPrgmWaitType(null);
          setPrgmRunOutput(prev => [...prev, `${prgmInputPrompt}${val}`]);
          if (prgmInputResolver.current) { prgmInputResolver.current(val); prgmInputResolver.current = null; }
          setPrgmInputBuf("");
        } else if (k.id === "del") {
          setPrgmInputBuf(b => b.slice(0, -1));
        } else if (k.type === "num" || k.id === "neg" || k.id === "dot") {
          const ch = k.insert === "(-)" ? "-" : k.insert;
          if (/[0-9.\-]/.test(ch)) setPrgmInputBuf(b => b + ch);
        } else if (k.id === "clear") {
          setPrgmInputBuf("");
        }
        setSecondActive(false); setAlphaActive(false); return;
      }
      if (prgmRunWaiting && prgmWaitType === "pause") {
        if (k.id === "enter" || k.id === "clear") {
          setPrgmRunWaiting(false);
          setPrgmWaitType(null);
          if (prgmPauseResolver.current) { prgmPauseResolver.current(); prgmPauseResolver.current = null; }
        }
        setSecondActive(false); setAlphaActive(false); return;
      }
      // Exécution terminée — toute touche retourne au menu
      if (prgmRunDone || !prgmRunWaiting) {
        if (["enter", "clear", "mode"].includes(k.id)) {
          setScreenMode("home"); setPrgmRunOutput([]); setPrgmRunDone(false);
        }
      }
      setSecondActive(false); setAlphaActive(false); return;
    }

    // Éditeur de programme
    if (screenMode === "prgmEdit") {
      // PRGM dans l'éditeur → menu de commandes CTL/I/O
      if (k.id === "prgm") {
        const menuKey = secondActive ? "prgmio" : "prgmctl";
        setMenu({ ...MENUS[menuKey], sel: 0 });
        setMenuReturnMode("prgmEdit");
        setScreenMode("menu");
        setSecondActive(false); setAlphaActive(false);
        return;
      }
      const curLineStr = prgmEditBuf !== null ? prgmEditBuf : (prgmEditLines[prgmEditLine] || "");
      if (k.id === "enter") {
        // Valider la ligne courante, ajouter une nouvelle ligne
        const newLines = [...prgmEditLines];
        if (prgmEditBuf !== null) { newLines[prgmEditLine] = prgmEditBuf; setPrgmEditBuf(null); }
        newLines.splice(prgmEditLine + 1, 0, "");
        setPrgmEditLines(newLines);
        setPrgmEditLine(l => l + 1);
        setPrgmEditCol(0);
      } else if (k.id === "up") {
        if (prgmEditBuf !== null) { const n = [...prgmEditLines]; n[prgmEditLine] = prgmEditBuf; setPrgmEditLines(n); setPrgmEditBuf(null); }
        setPrgmEditLine(l => Math.max(0, l - 1));
        setPrgmEditCol((prgmEditLines[prgmEditLine - 1] || "").length);
      } else if (k.id === "down") {
        if (prgmEditBuf !== null) { const n = [...prgmEditLines]; n[prgmEditLine] = prgmEditBuf; setPrgmEditLines(n); setPrgmEditBuf(null); }
        setPrgmEditLine(l => Math.min(prgmEditLines.length - 1, l + 1));
        setPrgmEditCol((prgmEditLines[prgmEditLine + 1] || "").length);
      } else if (k.id === "left") {
        if (prgmEditBuf !== null) { const n = [...prgmEditLines]; n[prgmEditLine] = prgmEditBuf; setPrgmEditLines(n); }
        setPrgmEditBuf(null);
        setPrgmEditCol(c => Math.max(0, c - 1));
      } else if (k.id === "right") {
        if (prgmEditBuf !== null) { const n = [...prgmEditLines]; n[prgmEditLine] = prgmEditBuf; setPrgmEditLines(n); }
        setPrgmEditBuf(null);
        setPrgmEditCol(c => Math.min((prgmEditLines[prgmEditLine] || "").length, c + 1));
      } else if (k.id === "del") {
        if (prgmEditCol > 0) {
          const ln = curLineStr;
          const newLn = ln.slice(0, prgmEditCol - 1) + ln.slice(prgmEditCol);
          setPrgmEditBuf(newLn);
          setPrgmEditCol(c => c - 1);
        } else if (prgmEditLine > 0) {
          // Fusionner avec la ligne précédente
          const newLines = [...prgmEditLines];
          if (prgmEditBuf !== null) newLines[prgmEditLine] = prgmEditBuf;
          const prevLen = (newLines[prgmEditLine - 1] || "").length;
          newLines[prgmEditLine - 1] = (newLines[prgmEditLine - 1] || "") + (newLines[prgmEditLine] || "");
          newLines.splice(prgmEditLine, 1);
          setPrgmEditLines(newLines);
          setPrgmEditBuf(null);
          setPrgmEditLine(l => l - 1);
          setPrgmEditCol(prevLen);
        }
      } else if (k.id === "clear") {
        // Effacer la ligne courante
        if (curLineStr !== "") { setPrgmEditBuf(""); setPrgmEditCol(0); }
        else if (prgmEditLine > 0) {
          const newLines = [...prgmEditLines];
          newLines.splice(prgmEditLine, 1);
          setPrgmEditLines(newLines);
          setPrgmEditLine(l => l - 1);
          setPrgmEditCol((newLines[prgmEditLine - 1] || "").length);
        }
      } else {
        // Insertion de texte
        let ins = "";
        if (secondActive && k.secondInsert) ins = k.secondInsert;
        else if (alphaActive && k.al) ins = k.al;
        else ins = k.insert || "";
        if (ins) {
          const ch = ins.replace("−", "-").replace("(-)", "-");
          const newLn = curLineStr.slice(0, prgmEditCol) + ch + curLineStr.slice(prgmEditCol);
          setPrgmEditBuf(newLn);
          setPrgmEditCol(c => c + ch.length);
        }
      }
      setSecondActive(false); setAlphaActive(false); return;
    }

    // Menu PRGM (EXEC / EDIT / NEW)
    if (screenMode === "prgmMenu") {
      if (k.id === "left" || k.id === "right") {
        setPrgmTab(t => k.id === "left" ? Math.max(0, t - 1) : Math.min(2, t + 1));
        setPrgmMenuSel(0);
      } else if (k.id === "up") {
        setPrgmMenuSel(s => Math.max(0, s - 1));
      } else if (k.id === "down") {
        setPrgmMenuSel(s => Math.min(programs.length - 1, s + 1));
      } else if (k.id === "enter") {
        if (prgmTab === 2) {
          // NEW — créer un programme
          const name = prgmNewName.trim();
          if (name) {
            const newProg = { name, lines: [""] };
            setPrograms(prev => [...prev, newProg]);
            setPrgmNewName("");
            setPrgmEditIdx(programs.length);
            setPrgmEditLines([""]);
            setPrgmEditLine(0);
            setPrgmEditCol(0);
            setPrgmEditBuf(null);
            setScreenMode("prgmEdit");
          }
        } else if (programs.length > 0) {
          const prog = programs[Math.min(prgmMenuSel, programs.length - 1)];
          if (prgmTab === 0) {
            // EXEC
            startProgramRun(prog);
          } else {
            // EDIT
            setPrgmEditIdx(Math.min(prgmMenuSel, programs.length - 1));
            setPrgmEditLines([...prog.lines]);
            setPrgmEditLine(0);
            setPrgmEditCol(0);
            setPrgmEditBuf(null);
            setScreenMode("prgmEdit");
          }
        }
      } else if (k.id === "clear" || k.id === "mode") {
        setScreenMode("home");
      } else if (prgmTab === 2) {
        // Saisie du nom en mode NEW
        if (k.id === "del") setPrgmNewName(s => s.slice(0, -1));
        else if (alphaActive && k.al) setPrgmNewName(s => (s + k.al).slice(0, 8));
        else if (k.type === "num") setPrgmNewName(s => (s + k.insert).slice(0, 8));
      }
      setSecondActive(false); setAlphaActive(false); return;
    }
  }

  function insertToken(ins) {
    if (screenMode === "yedit") {
      setRows(prev => { const n = [...prev]; n[curRow] = n[curRow].slice(0, yCursor) + ins + n[curRow].slice(yCursor); return n; });
      setYCursor(p => p + ins.length);
    } else {
      setExpr(e => e.slice(0, cursorPos) + ins + e.slice(cursorPos));
      setCursorPos(p => p + ins.length);
      setScreenMode("home");
    }
  }

  function handleModeNav(id) {
    if (id === "up" || id === "down") {
      const nr = id === "up" ? Math.max(0, modeRow - 1) : Math.min(MODE_ROWS.length - 1, modeRow + 1);
      setModeRow(nr); setModeCol(modeSel[MODE_ROWS[nr].key]);
    } else if (id === "left" || id === "right") {
      const max = MODE_ROWS[modeRow].opts.length - 1;
      setModeCol(c => id === "left" ? Math.max(0, c - 1) : Math.min(max, c + 1));
    } else if (id === "enter") {
      setModeSel(s => ({ ...s, [MODE_ROWS[modeRow].key]: modeCol }));
    }
  }
  const [screenMode, setScreenMode] = useState("home");
  const [win, setWin] = useState({ xMin: -10, xMax: 10, yMin: -10, yMax: 10 });
  const [traceX, setTraceX] = useState(0);
  const [traceFn, setTraceFn] = useState(0);
  const [flashMsg, setFlashMsg] = useState(null);
  const [cursorPos, setCursorPos] = useState(0);
  const [yCursor, setYCursor] = useState(0);
  const [tableStart, setTableStart] = useState(-10);
  const [tableRow, setTableRow] = useState(0);
  const [tableCol, setTableCol] = useState(0);
  const [winField, setWinField] = useState(0);
  const [winBuf, setWinBuf] = useState(null);
  const WIN_KEYS = ["xMin", "xMax", "yMin", "yMax"];

  function commitWin() {
    if (winBuf === null) return;
    const v = parseFloat(winBuf);
    if (Number.isFinite(v)) setWin(prev => ({ ...prev, [WIN_KEYS[winField]]: v }));
    setWinBuf(null);
  }
  const containerRef = useRef(null);

  const compiledFns = useMemo(() => yExprs.map(e => compileY(e, angleMode)), [yExprs, angleMode]);
  const activeFns = useMemo(
    () =>
      compiledFns.map((fn, i) => ({
        fn,
        color: ["#1565C0", "#C62828", "#2E7D32", "#6A1B9A", "#EF6C00", "#00838F", "#4E342E", "#AD1457", "#37474F", "#827717"][i],
      })),
    [compiledFns]
  );

  // Courbes paramétriques / polaires
  const curves = useMemo(() => {
    if (fnMode === 1) {
      const out = [];
      for (let p = 0; p < 3; p++) {
        const xf = compileVar(fnRows.parametric[p * 2] || "", angleMode, "T");
        const yf = compileVar(fnRows.parametric[p * 2 + 1] || "", angleMode, "T");
        const pts = sampleParametric(xf, yf, win.xMin, win.xMax, win);
        if (pts) out.push(pts);
      }
      return out;
    }
    if (fnMode === 2) {
      const out = [];
      fnRows.polar.forEach((expr) => {
        const rf = compileVar(expr || "", angleMode, "θ");
        const pts = samplePolar(rf, 0, 2 * Math.PI, win);
        if (pts) out.push(pts);
      });
      return out;
    }
    return null;
  }, [fnMode, fnRows.parametric, fnRows.polar, angleMode, win]);

  const plotData = useMemo(
    () =>
      statPlot.on
        ? {
            on: true,
            type: statPlot.type,
            xs: statLists[STAT_LISTS[statPlot.x]] || [],
            ys: statLists[STAT_LISTS[statPlot.y]] || [],
          }
        : null,
    [statPlot, statLists]
  );

  function showFlash(msg) {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 1500);
  }

  function press(k) {
    // 2nde toggle — auto-deactivates after the NEXT key press
    if (k.id === "2nd") { setSecondActive(v => !v); setAlphaActive(false); return; }
    // ALPHA toggle — same behavior
    if (k.id === "alpha") { setAlphaActive(v => !v); setSecondActive(false); return; }
    // mode: 2nde+mode = QUIT (return to home screen), else open MODE menu
    if (k.id === "mode") {
      if (secondActive) { setScreenMode("home"); setSecondActive(false); return; }
      setScreenMode("mode"); setModeRow(0); setModeCol(modeSel[MODE_ROWS[0].key]);
      setSecondActive(false); setAlphaActive(false); return;
    }
    // on: 2nde+on = OFF (reset), else go home
    if (k.id === "on") {
      if (secondActive) { setScreenMode("home"); setExpr(""); setCursorPos(0); setHomeLog([]); setSecondActive(false); setAlphaActive(false); return; }
      setScreenMode("home"); setExpr(""); setCursorPos(0); setSecondActive(false); setAlphaActive(false); return;
    }
    // Écran d'erreur : 1:Quit / 2:Goto
    if (screenMode === "error") {
      if (k.id === "up" || k.id === "down") setErrSel(s => 1 - s);
      else if (k.id === "1" || k.id === "2" || k.id === "enter" || k.id === "clear") {
        const goto = k.id === "2" || (k.id === "enter" && errSel === 1);
        setScreenMode("home");
        if (goto && errInfo) { setExpr(errInfo.expr); setCursorPos(errInfo.expr.length); }
        else { setExpr(""); setCursorPos(0); }
        setErrInfo(null);
      }
      setSecondActive(false); setAlphaActive(false); return;
    }
    // Formulaire numérique (intégrale, tests statistiques)
    if (screenMode === "form") { handleFormKey(k); return; }
    // STAT PLOTS
    if (screenMode === "statplot") { handleStatPlotKey(k); return; }
    // Écrans STAT (menu / éditeur / résultats) — navigation dédiée
    if (screenMode === "statMenu" || screenMode === "statEdit" || screenMode === "statResult") {
      handleStatKey(k);
      return;
    }
    // Écrans PRGM (menu / éditeur / exécution) — navigation dédiée
    if (screenMode === "prgmMenu" || screenMode === "prgmEdit" || screenMode === "prgmRun") {
      // 2nd+mode = QUIT depuis l'éditeur → sauvegarder et retour home
      if (k.id === "mode" && secondActive && screenMode === "prgmEdit") {
        const newLines = [...prgmEditLines];
        if (prgmEditBuf !== null) { newLines[prgmEditLine] = prgmEditBuf; }
        setPrograms(prev => prev.map((p, i) => i === prgmEditIdx ? { ...p, lines: newLines } : p));
        setPrgmEditBuf(null);
        setScreenMode("home");
        setSecondActive(false); setAlphaActive(false);
        return;
      }
      handlePrgmKey(k);
      return;
    }
    // SEQ — éditeur de suites (mode SEQ dans y=)
    if (screenMode === "yedit" && modeSel.func === 3) {
      // Touches menu (MATH, etc.) → ouvrir le menu, retour à l'éditeur SEQ
      if (k.menu && !secondActive && !alphaActive) {
        setMenu({ ...MENUS[k.menu], sel: 0 });
        setMenuReturnMode("seqYedit");
        setScreenMode("menu");
        setSecondActive(false); setAlphaActive(false);
        return;
      }
      // Touches de mode écran (y=, window, zoom, trace, graph) — 2nd+graph = table
      if (k.mode) {
        if (secondActive && k.id === "graph") {
          setScreenMode("table"); setTableStart(seqNMin); setTableRow(0); setTableCol(0);
        } else if (secondActive && k.id === "trace") {
          setMenu({ ...MENUS.calc, sel: 0 }); setScreenMode("menu");
        } else {
          setScreenMode(k.mode);
          if (k.id === "trace") { setTraceX(seqNMin); setCalcResult(null); }
          if (k.mode === "window") { setWinField(0); setWinBuf(null); }
        }
        setSecondActive(false); setAlphaActive(false);
        return;
      }
      const seqFields = buildSeqFields(seqType);
      const curFieldKey = seqFields[seqSelField]?.key;
      const commitSeq = () => {
        if (seqEditBuf === null) return;
        if (curFieldKey === "nMin") { const v = parseInt(seqEditBuf); if (Number.isFinite(v)) setSeqNMin(v); }
        else if (curFieldKey && curFieldKey !== "type") setSeqData(prev => ({ ...prev, [curFieldKey]: seqEditBuf }));
        setSeqEditBuf(null);
      };
      if (k.id === "up") { commitSeq(); setSeqSelField(f => Math.max(0, f - 1)); }
      else if (k.id === "down" || k.id === "enter") { commitSeq(); setSeqSelField(f => Math.min(seqFields.length - 1, f + 1)); }
      else if (k.id === "left" && curFieldKey === "type") setSeqType(t => Math.max(0, t - 1));
      else if (k.id === "right" && curFieldKey === "type") setSeqType(t => Math.min(2, t + 1));
      else if (k.id === "del") {
        if (curFieldKey !== "type") {
          if (seqEditBuf !== null) setSeqEditBuf(b => b.slice(0, -1));
          else if (curFieldKey === "nMin") setSeqEditBuf(String(seqNMin).slice(0, -1));
          else setSeqEditBuf((seqData[curFieldKey] || "").slice(0, -1));
        }
      }
      else if (k.id === "clear") {
        if (seqEditBuf !== null && seqEditBuf !== "") setSeqEditBuf("");
        else setScreenMode("home");
      }
      else if (k.id === "mode" && secondActive) { commitSeq(); setScreenMode("home"); }
      else {
        let ins = "";
        if (k.id === "xt") ins = "n";
        else if (secondActive && k.secondInsert) ins = k.secondInsert;
        else if (alphaActive && k.al) ins = k.al.toLowerCase();
        else ins = k.insert || "";
        if (ins && curFieldKey && curFieldKey !== "type") {
          if (curFieldKey === "nMin") {
            const ch = ins === "(-)" ? "-" : ins.replace("−", "-");
            if (/^[0-9.\-]+$/.test(ch)) setSeqEditBuf(b => (b === null ? String(seqNMin) : b) + ch);
          } else {
            const ch = ins.replace("−", "-").replace("(-)", "-");
            setSeqEditBuf(b => (b === null ? (seqData[curFieldKey] || "") : b) + ch);
          }
        }
      }
      setSecondActive(false); setAlphaActive(false); return;
    }
    // 2nd + touche avec secondMenu → ouvrir ce menu (DISTR, ANGLE, LIST, DRAW)
    if (secondActive && k.secondMenu) {
      setMenu({ ...MENUS[k.secondMenu], sel: 0 });
      setScreenMode("menu");
      setSecondActive(false); setAlphaActive(false);
      return;
    }
    // clear: clear line if editing, clear all if line is empty
    if (k.action === "clear" || k.id === "clear") {
      if (screenMode !== "home") { setScreenMode("home"); setExpr(""); setCursorPos(0); setSecondActive(false); return; }
      if (expr) { setExpr(""); setCursorPos(0); } else { setHomeLog([]); }
      setSecondActive(false); return;
    }
    // Menu MATH/PRGM/VARS/STAT : ↑↓ naviguent, entrer choisit, autres touches ignorées
    if (screenMode === "menu" && !k.mode) {
      if (k.id === "clear" || k.id === "mode") {
        setMenu(null); setScreenMode(menuReturnMode || "home"); setMenuReturnMode(null);
        setSecondActive(false); setAlphaActive(false); return;
      }
      if (k.id === "up" || k.id === "down") {
        setMenu(m => m ? { ...m, sel: (m.sel + (k.id === "down" ? 1 : -1) + m.items.length) % m.items.length } : m);
      } else if (k.id === "enter") {
        const item = menu?.items[menu.sel];
        const retMode = menuReturnMode;
        if (menu.key === "zoom") { applyZoom(item.id); setMenu(null); setScreenMode("graph"); }
        else if (menu.key === "calc") { applyCalc(item.id); setMenu(null); }
        else if (menu.key === "apps") {
          setMenu(null); setMenuReturnMode(null);
          if (item.id === "finance") setScreenMode("finance");
          else if (item.id === "python") setScreenMode("python");
        }
        else if (item?.id === "frac") {
          const fr = toFraction(Number(ansValue));
          if (fr) setHomeLog(log => [...log, { expr: "Ans►Frac", result: fr }].slice(-20));
          else showFlash("ERR");
          setMenu(null); setMenuReturnMode(null); setScreenMode("home");
        }
        else if (item?.id === "dec") {
          setHomeLog(log => [...log, { expr: "Ans►Dec", result: String(Number(Number(ansValue).toPrecision(12))) }].slice(-20));
          setMenu(null); setMenuReturnMode(null); setScreenMode("home");
        }
        else if (item?.id === "sortA1" || item?.id === "sortD1") {
          setStatLists(p => ({ ...p, L1: sortList(p.L1.filter(v => Number.isFinite(v)), item.id === "sortA1") }));
          showFlash(item.id === "sortA1" ? "L1 TRIÉE ↑" : "L1 TRIÉE ↓");
          setMenu(null); setMenuReturnMode(null); setScreenMode(retMode || "home");
        }
        else if (item?.insert) {
          if (retMode === "prgmEdit") {
            // Insérer dans la ligne courante de l'éditeur PRGM
            const curLineStr = prgmEditBuf !== null ? prgmEditBuf : (prgmEditLines[prgmEditLine] || "");
            const newLn = curLineStr.slice(0, prgmEditCol) + item.insert + curLineStr.slice(prgmEditCol);
            setPrgmEditBuf(newLn);
            setPrgmEditCol(c => c + item.insert.length);
            setMenu(null); setMenuReturnMode(null); setScreenMode("prgmEdit");
          } else if (retMode === "seqYedit") {
            // Insérer dans le champ SEQ courant
            const sf = buildSeqFields(seqType);
            const fk = sf[seqSelField]?.key;
            if (fk && fk !== "type" && fk !== "nMin") {
              setSeqData(prev => ({ ...prev, [fk]: (prev[fk] || "") + item.insert }));
            }
            setMenu(null); setMenuReturnMode(null); setScreenMode("yedit");
          } else if (retMode === "yedit") {
            const tok = item.insert;
            setRows(prev => { const n = [...prev]; n[curRow] = n[curRow].slice(0, yCursor) + tok + n[curRow].slice(yCursor); return n; });
            setYCursor(p => p + tok.length);
            setMenu(null); setMenuReturnMode(null); setScreenMode("yedit");
          } else {
            insertToken(item.insert); setMenu(null); setMenuReturnMode(null); setScreenMode("home");
          }
        }
        else { showFlash("NON DISPONIBLE"); setMenu(null); setScreenMode(retMode || "home"); setMenuReturnMode(null); }
      }
      setSecondActive(false); setAlphaActive(false); return;
    }
    // Écran MODE : flèches = déplacer, entrer = choisir ; autres touches ignorées
    if (screenMode === "mode" && !k.mode) {
      if (["up", "down", "left", "right", "enter"].includes(k.id)) handleModeNav(k.id);
      setSecondActive(false); setAlphaActive(false); return;
    }
    // del (backspace): 2nde+del = INS (no-op, flash message)
    if (k.id === "del") {
      if (secondActive) { showFlash("INS"); setSecondActive(false); return; }
      if (screenMode === "yedit") {
        if (yCursor > 0) {
          setRows(prev => { const n = [...prev]; n[curRow] = n[curRow].slice(0, yCursor - 1) + n[curRow].slice(yCursor); return n; });
          setYCursor(p => p - 1);
        }
      }
      else if (screenMode === "window") { setWinBuf(b => (b ?? String(win[WIN_KEYS[winField]])).slice(0, -1)); }
      else if (cursorPos > 0) {
        setExpr(e => e.slice(0, cursorPos - 1) + e.slice(cursorPos));
        setCursorPos(p => p - 1);
      }
      setSecondActive(false); return;
    }
    // enter
    if (k.id === "enter") {
      if (screenMode === "yedit") { setScreenMode("home"); setSecondActive(false); return; }
      if (screenMode === "window") {
        if (winBuf !== null) { commitWin(); setWinField(f => Math.min(3, f + 1)); }
        else setScreenMode("graph");
        setSecondActive(false); return;
      }
      if (screenMode === "table") { setSecondActive(false); return; }
      if (secondActive) {
        if (lastEntry) { setExpr(lastEntry); setCursorPos(lastEntry.length); }
        setSecondActive(false); return;
      }
      if (expr.trim() === "") { setSecondActive(false); return; }
      let calcExpr = expr, storeVar = null;
      const stoIdx = expr.lastIndexOf("→");
      if (stoIdx !== -1) {
        const target = expr.slice(stoIdx + 1).trim();
        if (/^[A-Z]$/.test(target)) { storeVar = target; calcExpr = expr.slice(0, stoIdx); }
        else { setErrInfo({ type: "SYNTAX", expr }); setErrSel(0); setLastEntry(expr); setScreenMode("error"); setSecondActive(false); return; }
      }
      const res = evaluateEx(calcExpr, angleMode, ansValue, calcVars, statLists);
      if (res.error) { setErrInfo({ type: res.error, expr }); setErrSel(0); setLastEntry(expr); setScreenMode("error"); setSecondActive(false); return; }
      setHomeLog(log => [...log, { expr, result: res.value }].slice(-20));
      setLastEntry(expr);
      setAnsValue(res.value);
      if (storeVar) setCalcVars(v => ({ ...v, [storeVar]: Number(res.value) }));
      setExpr(""); setCursorPos(0);
      setSecondActive(false); return;
    }
    // D-Pad: navigate cursor in expression (home), Y1/Y2 in editor, functions in trace
    if (k.id === "up" || k.id === "down") {
      if (screenMode === "home") {
        if (k.id === "up") {
          if (homeLog.length) { const prevExpr = homeLog[homeLog.length - 1].expr; setExpr(prevExpr); setCursorPos(prevExpr.length); }
        } else if (k.id === "down") {
          setExpr(""); setCursorPos(0);
        }
      } else if (screenMode === "yedit") {
        const nextY = k.id === "up" ? Math.max(0, curRow - 1) : Math.min(rows.length - 1, curRow + 1);
        setActiveY(nextY);
        setYCursor(rows[nextY].length);
      } else if (screenMode === "table") {
        if (k.id === "down") { if (tableRow < 5) setTableRow(r => r + 1); else setTableStart(s => s + 1); }
        else { if (tableRow > 0) setTableRow(r => r - 1); else setTableStart(s => s - 1); }
      } else if (screenMode === "window") {
        commitWin();
        setWinField(f => k.id === "up" ? Math.max(0, f - 1) : Math.min(3, f + 1));
      } else if (screenMode === "trace") {
        setTraceFn(prev => {
          let next = k.id === "up" ? prev - 1 : prev + 1;
          while (next >= 0 && next < activeFns.length && !activeFns[next].fn) next = k.id === "up" ? next - 1 : next + 1;
          if (next < 0 || next >= activeFns.length) return prev;
          return next;
        });
      }
      setSecondActive(false); return;
    }
    if (k.id === "left" || k.id === "right") {
      if (screenMode === "home") {
        setCursorPos(p => k.id === "left" ? Math.max(0, p - 1) : Math.min(expr.length, p + 1));
      } else if (screenMode === "yedit") {
        setYCursor(p => k.id === "left" ? Math.max(0, p - 1) : Math.min(rows[curRow].length, p + 1));
      } else if (screenMode === "table") {
        const maxCol = modeSel.func === 3
          ? [seqData.u_n, seqData.v_n, seqData.w_n].filter(e => e && e.trim()).length
          : activeFns.filter(f => f.fn).length;
        setTableCol(c => k.id === "left" ? Math.max(0, c - 1) : Math.min(maxCol, c + 1));
      } else if (screenMode === "trace") {
        setCalcResult(null);
        const step = (win.xMax - win.xMin) / 100;
        setTraceX(x => k.id === "left" ? Math.max(win.xMin, +(x - step).toFixed(2)) : Math.min(win.xMax, +(x + step).toFixed(2)));
      }
      setSecondActive(false); return;
    }
    // Screen mode keys (y=, window, zoom, trace, graph)
    if (k.mode) {
      if (secondActive && k.id === "graph") {
        setScreenMode("table");
        setTableStart(modeSel.func === 3 ? seqNMin : win.xMin);
        setTableRow(0); setTableCol(0);
      } else if (secondActive && k.secondMode) {
        setScreenMode(k.secondMode);
      } else if (secondActive && k.id === "trace") {
        setMenu({ ...MENUS.calc, sel: 0 }); setScreenMode("menu");
      } else {
        setScreenMode(k.mode);
        if (k.id === "trace") { setTraceX(0); setCalcResult(null); }
        if (k.mode === "yedit") {
          if (modeSel.func === 3) { setSeqSelField(2); setSeqEditBuf(null); }
          else { setActiveY(0); setYCursor(rows[0].length); }
        }
        if (k.mode === "window") { setWinField(0); setWinBuf(null); }
      }
      setSecondActive(false); return;
    }
    // VARS → variables statistiques (disponibles après un 1-Var Stats)
    if (k.id === "vars" && !secondActive && !alphaActive) {
      const get = (label) => {
        const row = statResult?.lines?.find(([l]) => l === label);
        return row ? row[1] : null;
      };
      const items = [
        { label: "1:x̄", insert: get("x̄") },
        { label: "2:Σx", insert: get("Σx") },
        { label: "3:Σx²", insert: get("Σx²") },
        { label: "4:Sx", insert: get("Sx") },
        { label: "5:σx", insert: get("σx") },
        { label: "6:n", insert: get("n") },
        { label: "7:minX", insert: get("minX") },
        { label: "8:Q1", insert: get("Q1") },
        { label: "9:Med", insert: get("Med") },
        { label: "0:Q3", insert: get("Q3") },
      ].filter((i) => i.insert != null).map((i) => ({ ...i, insert: String(i.insert) }));
      if (!items.length) { showFlash("1-VAR D'ABORD"); setSecondActive(false); setAlphaActive(false); return; }
      setMenu({ key: "vars", title: "VARS · STATS", items, sel: 0 });
      setScreenMode("menu");
      setSecondActive(false); setAlphaActive(false); return;
    }
    // Touches menu (MATH, PRGM, VARS, STAT) — 2nde = fonction secondaire, sinon ouvrir le menu
    if (k.menu) {
      if (secondActive) {
        if (k.secondInsert) insertToken(k.secondInsert);
        else if (k.secondMsg) showFlash(k.secondMsg);
        setSecondActive(false); setAlphaActive(false); return;
      }
      if (k.id === "stat") {
        setScreenMode("statMenu"); setStatCol(0); setStatSel(0);
        setSecondActive(false); setAlphaActive(false); return;
      }
      if (k.id === "prgm") {
        if (secondActive) { showFlash("DRAW"); setSecondActive(false); setAlphaActive(false); return; }
        setScreenMode("prgmMenu"); setPrgmTab(0); setPrgmMenuSel(0);
        setSecondActive(false); setAlphaActive(false); return;
      }
      setMenu({ ...MENUS[k.menu], sel: 0 });
      setMenuReturnMode(screenMode === "yedit" ? "yedit" : null);
      setScreenMode("menu");
      setSecondActive(false); setAlphaActive(false); return;
    }
    // 2nd + x⁻¹ → ouvrir l'éditeur de matrices
    if (k.id === "xinv" && secondActive) {
      setScreenMode("matrix");
      setSecondActive(false); setAlphaActive(false);
      return;
    }
    // APPS → menu des applications (Finance, Python)
    if (k.id === "apps" && !secondActive && !alphaActive) {
      setMenu({
        key: "apps",
        title: "APPS",
        sel: 0,
        items: [
          { id: "finance", label: "1:Finance..." },
          { id: "python", label: "2:Python" },
        ],
      });
      setScreenMode("menu");
      setSecondActive(false); setAlphaActive(false); return;
    }
    // 2nd + APPS = menu ANGLE (comportement original)
    if (k.id === "apps" && secondActive && k.secondMenu) {
      setMenu({ ...MENUS[k.secondMenu], sel: 0 });
      setScreenMode("menu");
      setSecondActive(false); setAlphaActive(false);
      return;
    }
    // Flash message keys (apps — menu non implémenté)
    if (k.msg && !secondActive && !alphaActive) {
      showFlash(k.msg);
      setSecondActive(false); setAlphaActive(false); return;
    }
    // Insertion (numbers, operators, functions, X variable)
    let ins = "";
    if (secondActive && k.secondInsert) ins = k.secondInsert;
    else if (alphaActive && k.al) ins = k.al;
    else if (k.id === "xt") ins = varToken;
    else ins = k.insert || "";
    if (ins) {
      if (screenMode === "window") {
        const ch = ins === "(-)" ? "-" : ins.replace("−", "-");
        if (/^[0-9.\-]+$/.test(ch)) setWinBuf(b => (b ?? "") + ch);
      }
      else if (screenMode === "table") { /* lecture seule */ }
      else if (screenMode === "yedit") {
        setRows(prev => { const n = [...prev]; n[curRow] = n[curRow].slice(0, yCursor) + ins + n[curRow].slice(yCursor); return n; });
        setYCursor(p => p + ins.length);
      }
      else {
        let tok = ins;
        if (expr === "" && screenMode === "home" && ["+", "−", "×", "÷", "^", "^2", "^(-1)"].includes(ins)) tok = "Ans" + ins;
        setExpr(e => e.slice(0, cursorPos) + tok + e.slice(cursorPos));
        setCursorPos(p => p + tok.length);
        setScreenMode("home");
      }
    }
    setSecondActive(false);
    setAlphaActive(false);
  }

  // Raccourcis clavier
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onKey(e) {
      const map = {
        "0": "0", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6",
        "7": "7", "8": "8", "9": "9", ".": "dot",
        "+": "add", "-": "sub", "*": "mul", "/": "div", "^": "pow",
        "(": "lp", ")": "rp", ",": "comma",
        "x": "xt", "X": "xt",
        "s": "sin", "c": "cos", "t": "tan",
        "l": "ln", "g": "log",
      };
      if (e.key === "Enter") { e.preventDefault(); press({ id: "enter" }); return; }
      if (e.key === "Backspace") { e.preventDefault(); press({ id: "del" }); return; }
      if (e.key === "Escape") { e.preventDefault(); press({ id: "clear" }); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); press({ id: "up" }); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); press({ id: "down" }); return; }
      if (e.key === "ArrowLeft") { e.preventDefault(); press({ id: "left" }); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); press({ id: "right" }); return; }
      const id = map[e.key];
      if (!id) return;
      e.preventDefault();
      const k = ALL_KEYS.find(x => x.id === id);
      if (k) press(k);
    }
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  });

  return (
    <div className="w-full flex flex-col items-center">
      <div
        ref={containerRef}
        tabIndex={0}
        className="w-full max-w-[320px] outline-none focus:ring-2 focus:ring-violet-400"
        onClick={() => containerRef.current?.focus()}
        style={{
          borderRadius: 22,
          background:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.014) 0 1px, rgba(255,255,255,0) 1px 3px), linear-gradient(176deg, #FEFEFC 0%, #F5F4F0 38%, #E9E7E0 78%, #E1DFD7 100%)",
          boxShadow:
            "0 16px 34px rgba(0,0,0,0.3), 0 2px 0 rgba(255,255,255,0.9) inset, 0 -7px 14px rgba(0,0,0,0.09) inset, 0 0 0 1px #D5D2CA",
          padding: 13,
        }}
      >
        {/* ── Bandeau de marque imprimé sur le plastique ── */}
        <div className="flex items-center justify-between px-1 mb-2">
          <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 8.5, letterSpacing: 0.7, color: "#3B5D80" }}>TI-83 Premium CE</span>
          <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 6, letterSpacing: 0.8, color: "#9A968D" }}>TEXAS INSTRUMENTS</span>
        </div>

        {/* ── Bezel anthracite + écran LCD ── */}
        <div
          style={{
            background: "linear-gradient(180deg, #3D3D40 0%, #26262A 55%, #1B1B1E 100%)",
            borderRadius: 9,
            padding: 7,
            marginBottom: 11,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -1px 2px rgba(0,0,0,0.65), 0 2px 5px rgba(0,0,0,0.22)",
          }}
        >
          <div style={{ background: LCD_BG, border: "1px solid #0A0A0B", borderRadius: 3, overflow: "hidden", boxShadow: "inset 0 2px 7px rgba(0,0,0,0.32), 0 0 0 1px rgba(255,255,255,0.07)" }}>
            <StatusBar modeSel={modeSel} secondActive={secondActive} alphaActive={alphaActive} />
            <div style={{ padding: "6px 8px", minHeight: 118, display: "flex", flexDirection: "column" }}>
              {flashMsg ? (
                <div className="flex-1 flex items-center justify-center">
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 700, color: LCD_BLUE, textAlign: "center" }}>
                    {flashMsg}
                  </p>
                </div>
              ) : screenMode === "home" ? (
                <div className="flex-1 flex flex-col justify-end" style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: LCD_DARK }}>
                  {homeLog.slice(-3).map((h, i) => (
                    <div key={i}>
                      <div style={{ textAlign: "left", wordBreak: "break-all" }}>{h.expr}</div>
                      <div style={{ textAlign: "right" }}>{formatResult(h.result, modeSel)}</div>
                    </div>
                  ))}
                  <div style={{ textAlign: "left", wordBreak: "break-all" }}>
                    {expr.slice(0, cursorPos)}
                    <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>
                    {expr.slice(cursorPos)}
                  </div>
                </div>
              ) : screenMode === "error" && errInfo ? (
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 700, color: LCD_DARK, lineHeight: 1.6 }}>
                  <div style={{ borderBottom: "1px solid #B8C8B8", marginBottom: 3 }}>ERR:{errInfo.type}</div>
                  <div style={{ background: errSel === 0 ? LCD_DARK : "transparent", color: errSel === 0 ? "#FFF" : LCD_DARK, padding: "0 3px" }}>1:Quit</div>
                  <div style={{ background: errSel === 1 ? LCD_DARK : "transparent", color: errSel === 1 ? "#FFF" : LCD_DARK, padding: "0 3px" }}>2:Goto</div>
                </div>
              ) : screenMode === "mode" ? (
                <ModeMenuView sel={modeSel} row={modeRow} col={modeCol} />
              ) : screenMode === "menu" && menu ? (
                <CalcMenuView menu={menu} />
              ) : screenMode === "yedit" && modeSel.func === 3 ? (
                <SequenceEditorView
                  seqType={seqType}
                  nMin={seqNMin}
                  seqData={seqData}
                  selField={seqSelField}
                  editBuf={seqEditBuf}
                />
              ) : screenMode === "yedit" ? (
                <YRowsView rows={rows} labels={rowLabels} activeIndex={curRow} cursor={yCursor} />
              ) : screenMode === "form" && form ? (
                <FormView title={form.title} fields={form.fields} sel={form.sel} buf={form.buf} />
              ) : screenMode === "statplot" ? (
                <StatPlotView plot={statPlot} sel={statPlotSel} />
              ) : screenMode === "graph" ? (
                <div className="flex-1 relative">
                  <GraphView fns={activeFns} curves={curves} plot={plotData} xMin={win.xMin} xMax={win.xMax} yMin={win.yMin} yMax={win.yMax} traceX={calcResult ? traceX : undefined} traceFn={calcResult ? 0 : undefined} />
                  {calcResult && (
                    <div style={{ position: "absolute", top: 3, left: 4, fontFamily: "'Inter', sans-serif", fontSize: 8.5, fontWeight: 700, color: LCD_DARK, background: "rgba(255,255,255,0.85)", padding: "2px 4px", borderRadius: 2, border: "1px solid #B8C8B8" }}>
                      {calcResult.type}
                      <br />
                      {calcResult.text || `X=${calcResult.x.toFixed(4)}  Y=${calcResult.y.toFixed(4)}`}
                    </div>
                  )}
                </div>
              ) : screenMode === "trace" ? (
                <div className="flex-1"><GraphView fns={activeFns} curves={curves} plot={plotData} xMin={win.xMin} xMax={win.xMax} yMin={win.yMin} yMax={win.yMax} traceX={traceX} traceFn={traceFn} /></div>
              ) : screenMode === "window" ? (
                <WindowView win={win} setWin={setWin} selField={winField} editBuf={winBuf} />
              ) : screenMode === "table" ? (
                modeSel.func === 3 ? (
                  <SeqTableView seqData={seqData} seqType={seqType} nMin={tableStart} selRow={tableRow} selCol={tableCol} angleMode={angleMode} />
                ) : (
                  <TableView fns={activeFns} xMin={tableStart} selRow={tableRow} selCol={tableCol} />
                )
              ) : screenMode === "statMenu" ? (
                <StatMenuView col={statCol} sel={statSel} />
              ) : screenMode === "statEdit" ? (
                <StatEditView lists={statLists} selCol={statEditCol} selRow={statEditRow} editBuf={statEditBuf} />
              ) : screenMode === "statResult" ? (
                <StatResultView result={statResult} />
              ) : screenMode === "prgmMenu" ? (
                <PrgmMenuView tab={prgmTab} sel={prgmMenuSel} programs={programs} />
              ) : screenMode === "prgmEdit" ? (
                <PrgmEditView
                  name={programs[prgmEditIdx]?.name || prgmNewName || "NEW"}
                  lines={prgmEditLines}
                  curLine={prgmEditLine}
                  curCol={prgmEditCol}
                  lineBuf={prgmEditBuf}
                />
              ) : screenMode === "prgmRun" ? (
                <PrgmRunView
                  output={prgmRunOutput}
                  waiting={prgmRunWaiting}
                  waitType={prgmWaitType}
                  inputBuf={prgmInputBuf}
                  inputPrompt={prgmInputPrompt}
                  done={prgmRunDone}
                  name={prgmRunName}
                />
              ) : screenMode === "python" ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-3">
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 18, fontWeight: 700, color: LCD_DARK }}>🐍 Python</span>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 8, color: LCD_GRAY, textAlign: "center", lineHeight: 1.4 }}>
                    IDE Python ci-dessous ↓<br />2nd + mode pour quitter
                  </p>
                </div>
              ) : screenMode === "matrix" ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-3">
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 700, color: LCD_DARK }}>📊 Matrices</span>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 8, color: LCD_GRAY, textAlign: "center", lineHeight: 1.4 }}>
                    Éditeur ci-dessous ↓<br />2nd + mode pour quitter
                  </p>
                </div>
              ) : screenMode === "finance" ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-3">
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 700, color: LCD_DARK }}>🏦 Finance</span>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 8, color: LCD_GRAY, textAlign: "center", lineHeight: 1.4 }}>
                    Solveur TVM ci-dessous ↓<br />2nd + mode pour quitter
                  </p>
                </div>
              ) : null}
            </div>
            <div style={{ padding: "3px 8px", borderTop: "1px solid #B8C8B8", fontFamily: "'Inter', sans-serif", fontSize: 8.5, color: LCD_DARK }}>
              {screenMode === "trace" && activeFns[traceFn]?.fn ? (
                <span>Y{traceFn + 1}={yExprs[traceFn]?.slice(0, 12) || ""}  X={traceX.toFixed(2)}  Y={(() => { try { const v = activeFns[traceFn].fn(traceX); return Number.isFinite(v) ? v.toFixed(2) : "ERR"; } catch { return "ERR"; } })()}</span>
              ) : screenMode === "table" ? (
                <span>{(() => {
                  const x = tableStart + tableRow;
                  if (modeSel.func === 3) {
                    if (tableCol === 0) return `n=${x}`;
                    const seqs = [{ n: "u", e: seqData.u_n }, { n: "v", e: seqData.v_n }, { n: "w", e: seqData.w_n }].filter(s => s.e && s.e.trim());
                    const s = seqs[tableCol - 1];
                    return s ? `${s.n}(${x})` : "";
                  }
                  if (tableCol === 0) return `X=${x}`;
                  const f = activeFns.filter(a => a.fn)[tableCol - 1];
                  try { const v = f.fn(x); return `Y${tableCol}=${Number.isFinite(v) ? Number(v.toFixed(6)) : "ERR"}`; } catch { return `Y${tableCol}=ERR`; }
                })()}</span>
              ) : screenMode === "form" && form ? (
                <span style={{ fontWeight: 700 }}>{form.title} — {form.sel + 1}/{form.fields.length}</span>
              ) : screenMode === "statplot" ? (
                <span style={{ fontWeight: 700 }}>STAT PLOTS — Plot1</span>
              ) : screenMode === "finance" ? (
                <span style={{ fontWeight: 700 }}>🏦 Finance — TVM Solver</span>
              ) : screenMode === "statMenu" ? (
                <span>STAT — {["EDIT", "CALC", "TESTS"][statCol]}</span>
              ) : screenMode === "statEdit" ? (
                <span>{STAT_LISTS[statEditCol]}[{statEditRow + 1}]={statEditBuf ?? statLists[STAT_LISTS[statEditCol]]?.[statEditRow] ?? ""}</span>
              ) : screenMode === "statResult" ? (
                <span style={{ fontWeight: 700 }}>{statResult?.type}</span>
              ) : screenMode === "prgmMenu" ? (
                <span>PRGM — {prgmTab === 0 ? "EXEC" : prgmTab === 1 ? "EDIT" : "NEW"}</span>
              ) : screenMode === "prgmEdit" ? (
                <span>{programs[prgmEditIdx]?.name || "NEW"} · L{prgmEditLine + 1}/{prgmEditLines.length}</span>
              ) : screenMode === "prgmRun" ? (
                <span>{prgmRunDone ? "Done — ENTRER pour quitter" : prgmRunWaiting ? "En attente…" : "Exécution…"}</span>
              ) : screenMode === "python" ? (
                <span style={{ fontWeight: 700 }}>🐍 Python App — IDE ci-dessous</span>
              ) : screenMode === "matrix" ? (
                <span style={{ fontWeight: 700 }}>📊 Matrices — Éditeur ci-dessous</span>
              ) : calcResult ? (
                <span style={{ fontWeight: 700 }}>
                  {calcResult.type} {calcResult.text || `X=${calcResult.x.toFixed(4)}  Y=${calcResult.y.toFixed(4)}`}
                </span>
              ) : (
                <>X=<motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span></>
              )}
            </div>
          </div>
        </div>

        {/* ── CLAVIER ── */}
        {/* Rangée graphique — y= / window / zoom / trace / graph */}
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {GRAPH_ROW.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        {/* Rangée contrôle — 2nd / mode / del / DPad / alpha / X,T,θ,n (6 colonnes) */}
        <div className="grid grid-cols-6 gap-[5px] mb-[5px]">
          <Key k={CTRL_ROW[0]} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />
          <Key k={CTRL_ROW[1]} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />
          <Key k={CTRL_ROW[2]} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />
          <DPad onPress={press} />
          <Key k={CTRL_ROW[3]} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />
          <Key k={CTRL_ROW[4]} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />
        </div>
        {/* Grille principale — 7 rangées × 5 colonnes */}
        <div className="grid grid-cols-6 gap-[5px] mb-[5px]">
          {ROW1.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {ROW2.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {ROW3.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {ROW4.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {ROW5.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mb-[5px]">
          {ROW6.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>
        <div className="grid grid-cols-5 gap-[5px]">
          {ROW7.map(k => <Key key={k.id} k={k} secondActive={secondActive} alphaActive={alphaActive} onPress={press} />)}
        </div>

      </div>

      {screenMode === "python" && <PythonView onQuit={() => setScreenMode("home")} />}
      {screenMode === "matrix" && <MatrixView matrices={matrices} setMatrices={setMatrices} onQuit={() => setScreenMode("home")} />}
      {screenMode === "finance" && <FinanceView onQuit={() => setScreenMode("home")} />}

      {!hideCaption && (
      <p className="mt-3 text-[11px] text-muted-foreground font-body text-center max-w-[320px]">
        Simulateur TI-83 Premium CE Édition Python — <b>apps</b> Finance & Python · <b>2nd</b>+<b>x⁻¹</b> matrices · <b>y=</b> éditeur (10 fonctions, paramétrique, polaire) · <b>2nd</b>+<b>y=</b> STAT PLOTS · <b>zoom</b> (dont ZoomStat) · <b>trace</b> curseur · <b>2nd</b>+<b>trace</b> CALC (zéro, min, max, intersection, dy/dx, ∫) · <b>2nd</b>+<b>graph</b> table · <b>2nd</b>+<b>vars</b> DISTR · <b>stat</b> EDIT/CALC/TESTS · <b>2nd</b>+<b>mode</b> QUIT · <b>prgm</b> TI-Basic. Clavier physique supporté.
      </p>
      )}
    </div>
  );
}