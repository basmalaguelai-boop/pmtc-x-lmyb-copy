import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Clock, Trophy, RefreshCw, Check, X, Zap } from "lucide-react";
import { useCoins } from "@/lib/CoinsContext";

// Chapter-aware problem generation based on chapter topics + school level
function generateProblem(level, chapter) {
  const topics = (chapter?.topics || []).join(" ").toLowerCase();
  const chapterTitle = (chapter?.title || "").toLowerCase();

  // ── EQUATIONS (Algèbre, Calcul Littéral) ──
  if (topics.includes("équation") || topics.includes("équations") || chapterTitle.includes("calcul littéral") || topics.includes("développement")) {
    return genEquation(level);
  }
  // ── FRACTIONS ──
  if (topics.includes("fraction")) {
    return genFraction(level);
  }
  // ── PUISSANCES ──
  if (topics.includes("puissance")) {
    return genPower(level);
  }
  // ── PYTHAGORE / GÉOMÉTRIE ──
  if (topics.includes("pythagore") || topics.includes("thalès") || chapterTitle.includes("géométrie")) {
    return genGeometry(level);
  }
  // ── FONCTIONS ──
  if (topics.includes("fonction")) {
    return genFunction(level);
  }
  // ── PROBABILITÉS / STATS ──
  if (topics.includes("probabilité") || topics.includes("moyenne") || topics.includes("médiane")) {
    return genStats(level);
  }
  // ── ARITHMÉTIQUE (PGCD, nombres premiers) ──
  if (topics.includes("pgcd") || topics.includes("nombre premier") || chapterTitle.includes("arithmétique")) {
    return genArithmetic(level);
  }
  // ── DEFAULT: arithmetic scaled by level ──
  return genArithmetic(level);
}

function makeOptions(answer) {
  const options = [answer];
  while (options.length < 4) {
    const delta = Math.floor(Math.random() * Math.max(6, Math.abs(answer) * 0.2)) - Math.floor(Math.max(3, Math.abs(answer) * 0.1));
    const distractor = answer + (delta === 0 ? 1 : delta);
    if (!options.includes(distractor)) options.push(distractor);
  }
  return options.sort(() => Math.random() - 0.5);
}

function genEquation(level) {
  // ax + b = c → find x
  const range = level >= 3 ? 12 : level >= 2 ? 8 : 5;
  const a = Math.floor(Math.random() * range) + 2;
  const b = Math.floor(Math.random() * range) + 1;
  const c = a * (Math.floor(Math.random() * range) + 1) + b;
  const x = (c - b) / a;
  const question = `${a}x + ${b} = ${c}`;
  return { question, answer: x, options: makeOptions(x), display: "x = ?" };
}

function genFraction(level) {
  const range = level >= 3 ? 10 : 6;
  const a = Math.floor(Math.random() * range) + 1;
  const b = Math.floor(Math.random() * range) + 2;
  const c = Math.floor(Math.random() * range) + 1;
  const d = Math.floor(Math.random() * range) + 2;
  const num = a * d + c * b;
  const den = b * d;
  const g = gcd(num, den);
  const answer = `${num / g}/${den / g}`;
  const question = `${a}/${b} + ${c}/${d}`;
  const options = [answer, `${num}/${den}`, `${a + c}/${b + d}`, `${(num + 1) / g}/${(den / g)}`].sort(() => Math.random() - 0.5);
  return { question, answer, options, display: "= ?" };
}

function genPower(level) {
  const base = Math.floor(Math.random() * (level >= 3 ? 8 : 5)) + 2;
  const exp = Math.floor(Math.random() * 3) + 2;
  const answer = Math.pow(base, exp);
  const question = `${base}^${exp}`;
  return { question, answer, options: makeOptions(answer), display: "= ?" };
}

function genGeometry(level) {
  // Pythagorean theorem: find hypotenuse
  const a = Math.floor(Math.random() * (level >= 3 ? 10 : 6)) + 3;
  const b = Math.floor(Math.random() * (level >= 3 ? 10 : 6)) + 3;
  const c2 = a * a + b * b;
  const c = Math.round(Math.sqrt(c2) * 100) / 100;
  const question = `Triangle rectangle, côtés ${a} et ${b}. Hypoténuse ?`;
  // Check if c is a clean number
  const isClean = Math.abs(c - Math.round(c)) < 0.01;
  const answer = isClean ? Math.round(c) : c.toFixed(1);
  const options = makeOptions(isClean ? Math.round(c) : parseFloat(c.toFixed(1)));
  if (!options.includes(answer)) options[0] = answer;
  return { question, answer, options: options.sort(() => Math.random() - 0.5), display: "" };
}

function genFunction(level) {
  // f(x) = ax + b, find f(k)
  const range = level >= 3 ? 10 : 6;
  const a = Math.floor(Math.random() * range) + 1;
  const b = Math.floor(Math.random() * range);
  const k = Math.floor(Math.random() * range) + 1;
  const answer = a * k + b;
  const question = `f(x) = ${a}x + ${b}, calculer f(${k})`;
  return { question, answer, options: makeOptions(answer), display: "= ?" };
}

function genStats(level) {
  // Average of 3 numbers
  const range = level >= 3 ? 20 : 12;
  const nums = Array.from({ length: 3 }, () => Math.floor(Math.random() * range) + 1);
  const sum = nums.reduce((a, b) => a + b, 0);
  const answer = sum % 3 === 0 ? sum / 3 : (sum / 3).toFixed(1);
  const question = `Moyenne de ${nums.join(", ")}`;
  return { question, answer, options: makeOptions(typeof answer === "string" ? parseFloat(answer) : answer), display: "" };
}

function genArithmetic(level) {
  const ops = level >= 3 ? ["+", "-", "×", "÷"] : level >= 2 ? ["+", "-", "×"] : ["+", "-"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  const range = level >= 3 ? 50 : level >= 2 ? 25 : 15;
  if (op === "+") { a = Math.floor(Math.random() * range) + 1; b = Math.floor(Math.random() * range) + 1; answer = a + b; }
  else if (op === "-") { a = Math.floor(Math.random() * range) + 10; b = Math.floor(Math.random() * a) + 1; answer = a - b; }
  else if (op === "×") { a = Math.floor(Math.random() * (level >= 3 ? 12 : 9)) + 2; b = Math.floor(Math.random() * (level >= 3 ? 12 : 9)) + 2; answer = a * b; }
  else { b = Math.floor(Math.random() * 9) + 2; answer = Math.floor(Math.random() * 9) + 2; a = b * answer; }
  const options = makeOptions(answer);
  return { question: `${a} ${op} ${b}`, answer, options, display: "= ?" };
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

export default function SpeedMathGame({ onBack, level: schoolLevel, chapter }) {
  const { awardCoins } = useCoins();
  const initialDiff = schoolLevel ? (["2nde", "1re"].includes(schoolLevel) ? 3 : ["4e", "3e"].includes(schoolLevel) ? 2 : 1) : 1;
  const [level, setLevel] = useState(initialDiff);
  const [problem, setProblem] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [selected, setSelected] = useState(null);
  const [finished, setFinished] = useState(false);
  const [streak, setStreak] = useState(0);
  const timerRef = useRef(null);

  function startGame(lvl = level) {
    setScore(0); setStreak(0); setTimeLeft(60); setFinished(false); setSelected(null);
    setProblem(generateProblem(lvl, chapter));
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); setFinished(true); return 0; }
        return t - 1;
      });
    }, 1000);
  }

  useEffect(() => { startGame(); return () => clearInterval(timerRef.current); }, []);

  function answer(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = String(problem.options[idx]) === String(problem.answer);
    if (correct) {
      setScore(s => s + 1 + Math.floor(streak / 3));
      setStreak(s => s + 1);
    } else {
      setStreak(0);
    }
    setTimeout(() => { setSelected(null); setProblem(generateProblem(level, chapter)); }, 800);
  }

  useEffect(() => {
    if (finished) {
      const coins = score >= 20 ? 40 : score >= 15 ? 25 : score >= 10 ? 15 : score >= 5 ? 10 : 5;
      awardCoins(coins, `Speed Math: ${score} réponses`);
    }
  }, [finished]);

  if (finished) {
    return (
      <div className="p-6 max-w-md mx-auto text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-card border-2 border-border p-8 shadow-xl">
          <Trophy className="w-14 h-14 mx-auto mb-3 text-amber-500" />
          <h2 className="font-heading text-2xl font-bold text-foreground">{score >= 15 ? "Bravo ! 🎉" : "Bien joué ! 💪"}</h2>
          <p className="text-3xl font-bold text-primary mt-2">{score}</p>
          <p className="text-xs text-muted-foreground font-body">bonnes réponses en 60s</p>
          <div className="flex gap-2 mt-6">
            <button onClick={onBack} className="flex-1 px-4 py-2.5 rounded-xl bg-muted text-foreground text-sm font-bold hover:bg-muted/70 transition"><ArrowLeft className="w-4 h-4 inline mr-1" /> Retour</button>
            <button onClick={() => startGame()} className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:scale-105 transition"><RefreshCw className="w-4 h-4 inline mr-1" /> Rejouer</button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!problem) return null;

  return (
    <div className="p-4 sm:p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-xl bg-muted text-foreground font-bold hover:bg-muted/70 transition"><ArrowLeft className="w-3.5 h-3.5 inline mr-1" /> Retour</button>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${timeLeft <= 10 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"}`}>
            <Clock className="w-3.5 h-3.5" /> {timeLeft}s
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-bold">Score: {score}</div>
        </div>
      </div>

      {chapter && (
        <p className="text-center text-[10px] font-bold text-muted-foreground mb-2">{chapter.title} · {chapter.topics?.join(" · ")}</p>
      )}

      {streak >= 3 && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-xs font-bold"><Zap className="w-3 h-3" /> Streak x{streak} !</span>
        </motion.div>
      )}

      <motion.div key={score + "-" + problem.question} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 p-8 text-center shadow-xl mb-4">
        <p className="text-2xl sm:text-3xl font-heading font-bold text-white break-words">{problem.question}</p>
        <p className="text-white/60 text-xs font-body mt-2">{problem.display}</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
        {problem.options.map((opt, i) => {
          const isCorrect = selected !== null && String(opt) === String(problem.answer);
          const isWrong = selected === i && String(opt) !== String(problem.answer);
          return (
            <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => answer(i)} disabled={selected !== null}
              className={`py-4 rounded-2xl text-xl font-bold border-2 transition ${isCorrect ? "bg-emerald-50 border-emerald-400 text-emerald-600" : isWrong ? "bg-red-50 border-red-400 text-red-600" : "bg-card border-border hover:border-primary/40 text-foreground"}`}>
              {isCorrect && <Check className="w-4 h-4 inline mr-1" />}{isWrong && <X className="w-4 h-4 inline mr-1" />}{opt}
            </motion.button>
          );
        })}
      </div>

      <div className="flex gap-1 mt-4 justify-center">
        {[1, 2, 3].map(l => (
          <button key={l} onClick={() => { setLevel(l); startGame(l); }} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${level === l ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>Niv. {l}</button>
        ))}
      </div>
    </div>
  );
}