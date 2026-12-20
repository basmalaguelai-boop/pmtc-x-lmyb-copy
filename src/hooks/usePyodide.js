import { useState, useRef, useCallback } from "react";

// Lazy-loads Pyodide once (from CDN) and exposes run(code) → { output, error }.
// Pyodide is a real CPython compiled to WASM; loading it is heavy but cached.

const PYODIDE_VERSION = "0.26.2";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`;

let pyodidePromise = null;

function loadPyodideOnce() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise((resolve, reject) => {
    if (window.loadPyodide) {
      window.loadPyodide().then(resolve).catch(reject);
      return;
    }
    const s = document.createElement("script");
    s.src = PYODIDE_URL;
    s.async = true;
    s.onload = () => window.loadPyodide().then(resolve).catch(reject);
    s.onerror = () => reject(new Error("Pyodide unreachable"));
    document.head.appendChild(s);
  });
  return pyodidePromise;
}

export function usePyodide() {
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const pyRef = useRef(null);

  const load = useCallback(async () => {
    if (pyRef.current) return pyRef.current;
    setStatus("loading");
    try {
      const py = await loadPyodideOnce();
      pyRef.current = py;
      setStatus("ready");
      return py;
    } catch {
      setStatus("error");
      return null;
    }
  }, []);

  const run = useCallback(
    async (code) => {
      const py = await load();
      if (!py) return { output: "", error: "Impossible de charger l'interpréteur Python (réseau)." };
      let out = "";
      try {
        py.setStdout({ batched: (s) => { out += s; } });
        py.setStderr({ batched: (s) => { out += s; } });
        await py.runPythonAsync(code);
        return { output: out, error: null };
      } catch (e) {
        return { output: out, error: String(e?.message || e) };
      }
    },
    [load]
  );

  return { status, load, run };
}