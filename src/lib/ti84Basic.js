// Interpréteur TI-BASIC simplifié pour le simulateur TI-84
// Supporte: Disp, Input, sto→, If/Then/Else/End, For/End, While/End, Repeat/End,
//           Pause, ClrHome, Output(, Stop, expr math avec variables A-Z + θ + Ans

import { evaluate } from "./ti84Math";

// Liste des noms de variables valides (A-Z, θ)
const VAR_NAMES = "ABCDEFGHIJKLMNOPQRSTUVWXYZθ";

// Extrait le nom de variable d'une chaîne (premier caractère qui est une lettre ou θ)
function extractVar(str) {
  const m = str.match(/^[A-Zθ]/);
  return m ? m[0] : null;
}

// Évalue une condition (true si non-zéro)
function evalCondition(expr, vars, angleMode) {
  const v = evaluate(expr, angleMode, vars.Ans ?? 0, vars);
  if (v === "ERR") return false;
  return parseFloat(v) !== 0;
}

// Divise une chaîne en gardant les guillemets groupés
function splitArgs(s) {
  const parts = [];
  let depth = 0, inStr = false, cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') { inStr = !inStr; cur += c; }
    else if (!inStr && c === "(") { depth++; cur += c; }
    else if (!inStr && c === ")") { depth--; cur += c; }
    else if (!inStr && c === "," && depth === 0) { parts.push(cur); cur = ""; }
    else cur += c;
  }
  if (cur.trim() !== "") parts.push(cur);
  return parts.map(p => p.trim());
}

// Exécute un programme ligne par ligne. hooks = { onOutput, onInput, onPause, onClear, onDone }
export async function runProgram(rawLines, hooks, angleMode = "RADIAN") {
  const lines = rawLines.map(l => l.trim()).filter(l => l !== "");
  const vars = { Ans: 0 };
  for (const v of VAR_NAMES) vars[v] = 0;

  const output = hooks.onOutput || (() => {});
  const input = hooks.onInput || (async () => "0");
  const pause = hooks.onPause || (async () => {});
  const clear = hooks.onClear || (() => {});
  const done = hooks.onDone || (() => {});

  // Pile de blocs: { type: 'for'|'while'|'repeat'|'if', startLine, endLine, var, end, step, skip }
  const blocks = [];
  let pc = 0;
  let maxIter = 100000;

  function findMatchingEnd(startPc) {
    let depth = 1;
    for (let i = startPc; i < lines.length; i++) {
      const l = lines[i].toUpperCase();
      if (l.startsWith("FOR(") || l.startsWith("WHILE ") || l.startsWith("REPEAT ") || (l.startsWith("IF ") && (lines[i + 1] || "").toUpperCase() === "THEN")) depth++;
      if (l === "END") { depth--; if (depth === 0) return i; }
    }
    return -1;
  }

  function findMatchingElse(startPc) {
    let depth = 1;
    for (let i = startPc; i < lines.length; i++) {
      const l = lines[i].toUpperCase();
      if (l.startsWith("FOR(") || l.startsWith("WHILE ") || l.startsWith("REPEAT ") || (l.startsWith("IF ") && (lines[i + 1] || "").toUpperCase() === "THEN")) depth++;
      else if (l === "END") { depth--; if (depth === 0) return -1; }
      else if (depth === 1 && l === "ELSE") return i;
    }
    return -1;
  }

  try {
    while (pc < lines.length && maxIter-- > 0) {
      const raw = lines[pc];
      const line = raw.trim();
      const upper = line.toUpperCase();

      // --- ClrHome ---
      if (upper === "CLRHOME" || upper === "CLR HOME") {
        clear();
        pc++;
        continue;
      }

      // --- Stop ---
      if (upper === "STOP") {
        done();
        return;
      }

      // --- Disp ---
      if (upper.startsWith("DISP ")) {
        const arg = line.slice(5).trim();
        if (arg === "") { output(""); }
        else if (arg.startsWith('"') && arg.endsWith('"')) {
          output(arg.slice(1, -1));
        } else {
          const parts = splitArgs(arg);
          for (const p of parts) {
            if (p.startsWith('"') && p.endsWith('"')) output(p.slice(1, -1));
            else { const v = evaluate(p, angleMode, vars.Ans, vars); output(v === "ERR" ? "ERR" : v); }
          }
        }
        pc++;
        continue;
      }

      // --- Output(row,col,expr) ---
      if (upper.startsWith("OUTPUT(")) {
        const inner = line.slice(7, line.lastIndexOf(")"));
        const parts = splitArgs(inner);
        if (parts.length >= 3) {
          const row = parseInt(evaluate(parts[0], angleMode, vars.Ans, vars));
          const col = parseInt(evaluate(parts[1], angleMode, vars.Ans, vars));
          let val;
          if (parts[2].startsWith('"') && parts[2].endsWith('"')) val = parts[2].slice(1, -1);
          else val = evaluate(parts[2], angleMode, vars.Ans, vars);
          output(`__OUTPUT__${row}|${col}|${val}`);
        }
        pc++;
        continue;
      }

      // --- Input ---
      if (upper.startsWith("INPUT ")) {
        const arg = line.slice(6).trim();
        const parts = splitArgs(arg);
        let prompt = "?", varName;
        if (parts.length === 2) {
          if (parts[0].startsWith('"')) prompt = parts[0].slice(1, -1);
          varName = extractVar(parts[1]);
        } else {
          varName = extractVar(parts[0]);
        }
        if (varName) {
          const val = await input(prompt);
          const num = parseFloat(val);
          if (Number.isFinite(num)) vars[varName] = num;
          vars.Ans = vars[varName];
        }
        pc++;
        continue;
      }

      // --- Pause ---
      if (upper === "PAUSE") {
        await pause();
        pc++;
        continue;
      }
      if (upper.startsWith("PAUSE ")) {
        const arg = line.slice(6).trim();
        if (arg.startsWith('"') && arg.endsWith('"')) output(arg.slice(1, -1));
        else { const v = evaluate(arg, angleMode, vars.Ans, vars); output(v === "ERR" ? "ERR" : v); }
        await pause();
        pc++;
        continue;
      }

      // --- For(Var,start,end[,step]) ---
      if (upper.startsWith("FOR(")) {
        const inner = line.slice(4, line.lastIndexOf(")"));
        const parts = splitArgs(inner);
        if (parts.length >= 3) {
          const varName = extractVar(parts[0]);
          const start = parseFloat(evaluate(parts[1], angleMode, vars.Ans, vars));
          const end = parseFloat(evaluate(parts[2], angleMode, vars.Ans, vars));
          const step = parts[3] ? parseFloat(evaluate(parts[3], angleMode, vars.Ans, vars)) : 1;
          if (varName) {
            vars[varName] = start;
            const endLine = findMatchingEnd(pc + 1, "for");
            if (endLine === -1) { output("ERR: END MANQUANT"); done(); return; }
            // Vérifier condition avant d'entrer
            if ((step > 0 && vars[varName] > end) || (step < 0 && vars[varName] < end)) {
              pc = endLine + 1;
              continue;
            }
            blocks.push({ type: "for", startLine: pc, endLine, var: varName, end, step });
          }
        }
        pc++;
        continue;
      }

      // --- While condition ---
      if (upper.startsWith("WHILE ")) {
        const cond = line.slice(6).trim();
        const endLine = findMatchingEnd(pc + 1, "while");
        if (endLine === -1) { output("ERR: END MANQUANT"); done(); return; }
        if (evalCondition(cond, vars, angleMode)) {
          blocks.push({ type: "while", startLine: pc, endLine, cond });
          pc++;
        } else {
          pc = endLine + 1;
        }
        continue;
      }

      // --- Repeat condition (boucle jusqu'à condition vraie) ---
      if (upper.startsWith("REPEAT ")) {
        const cond = line.slice(7).trim();
        const endLine = findMatchingEnd(pc + 1, "repeat");
        if (endLine === -1) { output("ERR: END MANQUANT"); done(); return; }
        blocks.push({ type: "repeat", startLine: pc, endLine, cond });
        pc++;
        continue;
      }

      // --- If condition ---
      if (upper.startsWith("IF ") || upper === "IF") {
        const cond = line.replace(/^IF\s+/i, "").trim();
        const condVal = evalCondition(cond, vars, angleMode);
        // Chercher Then/Else/End
        const nextLine = lines[pc + 1] ? lines[pc + 1].toUpperCase().trim() : "";
        if (nextLine === "THEN") {
          const elseLine = findMatchingElse(pc + 2);
          const endLine = findMatchingEnd(pc + 1, "if");
          if (endLine === -1) { output("ERR: END MANQUANT"); done(); return; }
          if (condVal) { blocks.push({ type: "if" }); pc += 2; continue; }
          else if (elseLine !== -1) { blocks.push({ type: "if" }); pc = elseLine + 1; continue; }
          else { pc = endLine + 1; continue; }
        } else {
          // If sans Then: exécuter la ligne suivante si condition vraie
          if (condVal) { pc++; continue; }
          else { pc += 2; continue; }
        }
      }

      // --- Then (géré par If) ---
      if (upper === "THEN") { pc++; continue; }

      // --- Else (géré par If) ---
      if (upper === "ELSE") {
        blocks.pop();
        const endLine = findMatchingEnd(pc + 1);
        if (endLine === -1) { pc++; continue; }
        pc = endLine + 1;
        continue;
      }

      // --- End ---
      if (upper === "END") {
        if (blocks.length === 0) { pc++; continue; }
        const block = blocks[blocks.length - 1];
        if (block.type === "for") {
          vars[block.var] += block.step;
          if ((block.step > 0 && vars[block.var] <= block.end) || (block.step < 0 && vars[block.var] >= block.end)) {
            pc = block.startLine + 1;
          } else {
            blocks.pop();
            pc++;
          }
          continue;
        }
        if (block.type === "while") {
          if (evalCondition(block.cond, vars, angleMode)) {
            pc = block.startLine + 1;
          } else {
            blocks.pop();
            pc++;
          }
          continue;
        }
        if (block.type === "repeat") {
          if (!evalCondition(block.cond, vars, angleMode)) {
            pc = block.startLine + 1;
          } else {
            blocks.pop();
            pc++;
          }
          continue;
        }
        // If block end
        blocks.pop();
        pc++;
        continue;
      }

      // --- sto→ (affectation de variable) ---
      if (line.includes("→")) {
        const parts = line.split("→");
        const exprPart = parts[0].trim();
        const varPart = parts.slice(1).join("→").trim();
        const val = evaluate(exprPart, angleMode, vars.Ans, vars);
        if (val === "ERR") { output("ERR"); done(); return; }
        const varName = extractVar(varPart);
        if (varName) {
          vars[varName] = parseFloat(val);
          vars.Ans = vars[varName];
        }
        pc++;
        continue;
      }

      // --- Expression seule (affiche le résultat comme sur home screen) ---
      if (line !== "") {
        const v = evaluate(line, angleMode, vars.Ans, vars);
        if (v !== "ERR") { vars.Ans = parseFloat(v); }
        pc++;
        continue;
      }

      pc++;
    }
  } catch (e) {
    output("ERR: " + (e.message || "ERREUR"));
  }
  done();
}