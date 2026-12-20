import { useMemo } from "react";
import { Check, X, Info } from "lucide-react";

// Minimal LCS-based line diff to flag which student lines are wrong
// (not present in the solution) and which solution lines are additions.
function diffLines(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push({ type: "equal", a: i, b: j }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ type: "del", a: i }); i++; }
    else { ops.push({ type: "ins", b: j }); j++; }
  }
  while (i < n) { ops.push({ type: "del", a: i }); i++; }
  while (j < m) { ops.push({ type: "ins", b: j }); j++; }
  return ops;
}

// Clean side-by-side compare: two fully independent code editors, each with its
// own line numbering, separated by an airy gap (not a divider line). Wrong
// student lines are tinted red; added solution lines are tinted green.
export default function CorrectionCompare({ studentCode, solutionCode, explanation }) {
  const studentLines = useMemo(() => studentCode.replace(/\r/g, "").split("\n"), [studentCode]);
  const solutionLines = useMemo(() => solutionCode.replace(/\r/g, "").split("\n"), [solutionCode]);
  const ops = useMemo(() => diffLines(studentLines, solutionLines), [studentLines, solutionLines]);

  const studentStatus = useMemo(() => {
    const s = new Array(studentLines.length).fill("equal");
    ops.forEach((op) => { if (op.type === "del") s[op.a] = "del"; });
    return s;
  }, [ops, studentLines.length]);
  const solutionStatus = useMemo(() => {
    const s = new Array(solutionLines.length).fill("equal");
    ops.forEach((op) => { if (op.type === "ins") s[op.b] = "ins"; });
    return s;
  }, [ops, solutionLines.length]);

  const Line = ({ num, text, status, side }) => (
    <div className={`flex items-start gap-2 px-3 py-0.5 font-code text-xs leading-relaxed ${
      status === "del" ? "bg-rose-500/15" : status === "ins" ? "bg-emerald-500/15" : ""
    }`}>
      <span className="text-slate-600 select-none w-7 text-right flex-shrink-0 tabular-nums">{num}</span>
      <pre className="whitespace-pre-wrap flex-1 text-slate-200 m-0">{text || "\u00A0"}</pre>
    </div>
  );

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Headers */}
      <div className="grid grid-cols-2 gap-3 flex-shrink-0">
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <X className="w-4 h-4 text-rose-500" />
          <span className="text-sm font-bold text-rose-600">Mon Code</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <Check className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-bold text-emerald-600">Correction / Solution</span>
        </div>
      </div>

      {/* Two independent editors with an airy gap */}
      <div className="flex-1 grid grid-cols-2 gap-3 min-h-0">
        <div className="overflow-auto rounded-xl border border-border bg-[#0f1020] py-1">
          {studentLines.map((line, i) => (
            <Line key={i} num={i + 1} text={line} status={studentStatus[i]} side="left" />
          ))}
        </div>
        <div className="overflow-auto rounded-xl border border-border bg-[#0f1020] py-1">
          {solutionLines.map((line, i) => (
            <Line key={i} num={i + 1} text={line} status={solutionStatus[i]} side="right" />
          ))}
        </div>
      </div>

      {explanation && (
        <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-primary/10 border border-primary/30 flex-shrink-0">
          <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-foreground font-body leading-relaxed">
            <span className="font-bold text-primary">Pourquoi c'est la bonne réponse : </span>
            {explanation}
          </p>
        </div>
      )}
    </div>
  );
}