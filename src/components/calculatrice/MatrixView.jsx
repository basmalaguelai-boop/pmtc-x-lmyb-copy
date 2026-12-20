import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Grid3x3, ArrowRight } from "lucide-react";
import { MATRIX_NAMES, det, transpose, inverse, rref, ref, identity, matAdd, matMul, fmtNum } from "@/lib/ti84Matrix";

export default function MatrixView({ matrices, setMatrices, onQuit }) {
  const [selName, setSelName] = useState(0);
  const [result, setResult] = useState(null);
  const [resultLabel, setResultLabel] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [operand, setOperand] = useState(1);
  const [tab, setTab] = useState(0);
  const name = MATRIX_NAMES[selName];
  const mat = matrices[name];
  const [rows, setRows] = useState(mat.length);
  const [cols, setCols] = useState(mat[0].length);

  function resizeMat(newR, newC) {
    const newMat = Array(newR).fill(0).map((_, i) =>
      Array(newC).fill(0).map((_, j) => (i < mat.length && j < mat[0].length ? mat[i][j] : 0))
    );
    setMatrices((prev) => ({ ...prev, [name]: newMat }));
    setRows(newR);
    setCols(newC);
  }

  function setCell(r, c, val) {
    const v = parseFloat(val);
    setMatrices((prev) => {
      const m = prev[name].map((row) => [...row]);
      m[r][c] = Number.isFinite(v) ? v : 0;
      return { ...prev, [name]: m };
    });
  }

  function runOp(op) {
    const m = matrices[name];
    const otherName = MATRIX_NAMES[operand];
    const other = matrices[otherName];
    let res = null, label = "", err = "";
    try {
      if (op === "det") { res = det(m); label = `det([${name}])`; }
      else if (op === "rref") { res = rref(m); label = `rref([${name}])`; }
      else if (op === "ref") { res = ref(m); label = `ref([${name}])`; }
      else if (op === "transpose") { res = transpose(m); label = `[${name}]ᵀ`; }
      else if (op === "inverse") { res = inverse(m); label = `[${name}]⁻¹`; }
      else if (op === "identity") { res = identity(m.length); label = `identity(${m.length})`; }
      else if (op === "add") {
        label = `[${name}]+[${otherName}]`;
        const sameSize = m.length === other.length && m[0].length === other[0].length;
        if (!sameSize) err = "Dimensions incompatibles pour l'addition";
        else res = matAdd(m, other);
      } else if (op === "mul") {
        label = `[${name}]×[${otherName}]`;
        if (m[0].length !== other.length) err = "Dimensions incompatibles pour le produit";
        else res = matMul(m, other);
      }
    } catch { res = "ERR"; label = op; }
    setResult(res);
    setResultLabel(label);
    setErrMsg(err);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mt-4 rounded-2xl border-2 border-primary/30 bg-card shadow-xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-primary/10 border-b-2 border-primary/20">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Grid3x3 className="w-4 h-4" />
          </span>
          <p className="font-heading font-bold text-sm text-foreground">Matrices — TI-83 Premium CE</p>
        </div>
        <button
          onClick={onQuit}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-bold hover:bg-secondary/80 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Quitter
        </button>
      </div>

      <div className="flex gap-1 px-4 pt-3">
        <button
          onClick={() => setTab(0)}
          className={`px-3 py-1.5 rounded-t-lg text-xs font-bold transition ${tab === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
        >
          ✏️ Éditer
        </button>
        <button
          onClick={() => setTab(1)}
          className={`px-3 py-1.5 rounded-t-lg text-xs font-bold transition ${tab === 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
        >
          🔢 Opérations
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          <span className="text-xs font-bold text-muted-foreground">Matrice :</span>
          {MATRIX_NAMES.map((n, i) => (
            <button
              key={n}
              onClick={() => { setSelName(i); const m = matrices[n]; setRows(m.length); setCols(m[0].length); setResult(null); }}
              className={`px-2 py-1 rounded-lg text-xs font-code font-bold transition ${
                i === selName ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              [{n}]
            </button>
          ))}
        </div>

        {tab === 0 ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-muted-foreground">Lignes :</span>
                <button onClick={() => resizeMat(Math.max(1, rows - 1), cols)} className="w-6 h-6 rounded-lg bg-secondary text-secondary-foreground font-bold text-xs hover:bg-secondary/80">−</button>
                <span className="text-sm font-bold w-6 text-center">{rows}</span>
                <button onClick={() => resizeMat(Math.min(10, rows + 1), cols)} className="w-6 h-6 rounded-lg bg-secondary text-secondary-foreground font-bold text-xs hover:bg-secondary/80">+</button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-muted-foreground">Colonnes :</span>
                <button onClick={() => resizeMat(rows, Math.max(1, cols - 1))} className="w-6 h-6 rounded-lg bg-secondary text-secondary-foreground font-bold text-xs hover:bg-secondary/80">−</button>
                <span className="text-sm font-bold w-6 text-center">{cols}</span>
                <button onClick={() => resizeMat(rows, Math.min(10, cols + 1))} className="w-6 h-6 rounded-lg bg-secondary text-secondary-foreground font-bold text-xs hover:bg-secondary/80">+</button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border-2 border-border bg-muted/30 p-2">
              <table className="border-collapse mx-auto">
                <tbody>
                  {matrices[name].map((row, r) => (
                    <tr key={r}>
                      {row.map((val, c) => (
                        <td key={c} className="p-0.5">
                          <input
                            type="number"
                            value={val}
                            onChange={(e) => setCell(r, c, e.target.value)}
                            className="w-14 h-9 text-center text-xs font-code border border-border rounded-lg bg-card text-foreground focus:outline-none focus:border-primary"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 font-body">
              Modifie les valeurs directement. Dimensions 1×1 à 10×10.
            </p>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
              <button onClick={() => runOp("det")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">det([<b>{name}</b>])</button>
              <button onClick={() => runOp("rref")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">rref([<b>{name}</b>])</button>
              <button onClick={() => runOp("ref")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">ref([<b>{name}</b>])</button>
              <button onClick={() => runOp("transpose")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">[<b>{name}</b>]ᵀ</button>
              <button onClick={() => runOp("inverse")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">[<b>{name}</b>]⁻¹</button>
              <button onClick={() => runOp("identity")} className="px-3 py-2.5 rounded-xl bg-primary/10 border-2 border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition">identité({rows})</button>
            </div>

            <div className="flex items-center gap-1.5 mb-3 flex-wrap">
              <span className="text-xs font-bold text-muted-foreground">2ᵉ matrice :</span>
              {MATRIX_NAMES.map((n, i) => (
                <button
                  key={`op-${n}`}
                  onClick={() => setOperand(i)}
                  className={`px-2 py-1 rounded-lg text-xs font-code font-bold transition ${
                    i === operand ? "bg-amber-500 text-white" : "bg-muted text-foreground hover:bg-muted/70"
                  }`}
                >
                  [{n}]
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={() => runOp("add")}
                className="px-3 py-2.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs font-bold hover:bg-amber-100 transition"
              >
                [{name}] + [{MATRIX_NAMES[operand]}]
              </button>
              <button
                onClick={() => runOp("mul")}
                className="px-3 py-2.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs font-bold hover:bg-amber-100 transition"
              >
                [{name}] × [{MATRIX_NAMES[operand]}]
              </button>
            </div>

            {result !== null && (
              <div className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-3">
                <p className="text-xs font-bold text-amber-700 mb-2 flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5" /> {resultLabel} =
                </p>
                {typeof result === "number" ? (
                  <p className="text-2xl font-code font-bold text-foreground text-center py-2">{fmtNum(result)}</p>
                ) : result === null ? (
                  <p className="text-sm text-destructive text-center py-2">{errMsg || "Matrice singulière — pas d'inverse"}</p>
                ) : Array.isArray(result) ? (
                  <div className="overflow-x-auto">
                    <table className="border-collapse mx-auto">
                      <tbody>
                        {result.map((row, r) => (
                          <tr key={r}>
                            {row.map((val, c) => (
                              <td key={c} className="px-2 py-1 text-center text-xs font-code font-bold text-foreground border border-amber-200/50 bg-card rounded">
                                {fmtNum(val)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-destructive text-center py-2">ERR</p>
                )}
              </div>
            )}

            <div className="mt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">[{name}] actuelle :</p>
              <div className="overflow-x-auto rounded-lg border border-border bg-muted/20 p-2">
                <table className="border-collapse mx-auto">
                  <tbody>
                    {matrices[name].map((row, r) => (
                      <tr key={r}>
                        {row.map((val, c) => (
                          <td key={c} className="px-2 py-1 text-center text-xs font-code text-foreground">{fmtNum(val)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}