import { Terminal as TerminalIcon, Play } from "lucide-react";
import { friendlyError } from "@/lib/pythonErrors";

// Pure terminal: shows only the raw stdout, or a clean standard Python error.
// No pedagogical hints, no expected/obtained diff — hints live in the editor.
export default function PythonTerminal({ output, onRun }) {
  return (
    <div className="flex flex-col h-full bg-[#0f1020] rounded-xl overflow-hidden border border-slate-700">
      <div className="flex items-center gap-2 px-3 py-2 bg-[#181825] border-b border-slate-700">
        <TerminalIcon className="w-4 h-4 text-emerald-400" />
        <span className="text-xs font-bold text-slate-300">Terminal Python</span>
        <button
          onClick={onRun}
          className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shadow"
        >
          <Play className="w-3.5 h-3.5" /> Exécuter
        </button>
      </div>

      <div className="flex-1 overflow-auto p-3 font-code text-xs leading-relaxed">
        {!output && <p className="text-slate-500">$ Clique sur ▶️ Exécuter pour lancer ton code.</p>}

        {output?.status === "loading" && (
          <p className="text-amber-400 animate-pulse">{output.text}</p>
        )}

        {output?.status === "ok" && (
          <pre className="text-emerald-300 whitespace-pre-wrap">{output.text}</pre>
        )}

        {output?.status === "error" && output.rawError && (
          <RawError raw={output.rawError} lineCount={output.lineCount} />
        )}
      </div>
    </div>
  );
}

function RawError({ raw, lineCount }) {
  const { line, type, detail } = friendlyError(raw);
  const safeLine = line && (!lineCount || line <= lineCount) ? line : null;
  return (
    <pre className="text-rose-300 whitespace-pre-wrap">
❌ {type}{safeLine ? ` (Ligne ${safeLine})` : ""} : {detail}
    </pre>
  );
}