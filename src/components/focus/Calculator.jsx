// Theme-aware scientific calculator — adapts to global theme (Pastel/Nature/Dark/Minimal).
// Compact design for the Focus Mode left column. Real math symbols, no escape codes.

import { useState } from "react";
import { motion } from "framer-motion";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [history, setHistory] = useState("");
  const FUNCS = ["sin(", "cos(", "tan(", "√("];

  function input(val) {
    setDisplay(prev => (prev === "0" && val !== "." && !FUNCS.includes(val)) ? val : prev + val);
  }

  function clearAll() { setDisplay("0"); setHistory(""); }

  function backspace() {
    setDisplay(prev => {
      if (prev.length <= 1) return "0";
      for (const token of FUNCS) {
        if (prev.endsWith(token)) return prev.slice(0, -token.length) || "0";
      }
      return prev.slice(0, -1);
    });
  }

  function calculate() {
    try {
      const expr = display
        .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")
        .replace(/π/g, "Math.PI").replace(/√\(/g, "Math.sqrt(")
        .replace(/sin\(/g, "Math.sin(Math.PI/180*")
        .replace(/cos\(/g, "Math.cos(Math.PI/180*")
        .replace(/tan\(/g, "Math.tan(Math.PI/180*")
        .replace(/\^/g, "**");
      // eslint-disable-next-line no-eval
      const result = eval(expr);
      setHistory(display + " =");
      setDisplay(String(Math.round(result * 1e10) / 1e10));
    } catch { setDisplay("Erreur"); }
  }

  function btnStyle(variant) {
    const styles = {
      op:      { background: "hsl(var(--secondary))", color: "hsl(var(--secondary-foreground))" },
      fn:      { background: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" },
      eq:      { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" },
      clear:   { background: "hsl(var(--destructive) / 0.15)", color: "hsl(var(--destructive))" },
      default: { background: "hsl(var(--card))", color: "hsl(var(--foreground))", border: "1px solid hsl(var(--border))" },
    };
    return styles[variant] || styles.default;
  }

  const Btn = ({ label, onClick, variant = "default", colSpan = 1 }) => (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={`flex items-center justify-center rounded-xl text-sm font-bold transition active:scale-90 select-none py-2.5 ${colSpan === 2 ? "col-span-2" : ""}`}
      style={btnStyle(variant)}
    >{label}</motion.button>
  );

  return (
    <div className="rounded-3xl p-3.5 w-full shadow-sm bg-card border border-border">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2.5 px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Calculator</span>
      </div>

      {/* Display */}
      <div className="mb-2.5 p-3 rounded-2xl text-right bg-background border border-border">
        <p className="text-[11px] text-muted-foreground h-4 truncate font-body">{history}</p>
        <motion.p
          key={display}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          className="text-2xl font-bold truncate font-heading text-foreground"
        >{display}</motion.p>
      </div>

      {/* Scientific functions row */}
      <div className="grid grid-cols-5 gap-1.5 mb-1.5">
        <Btn label="sin" onClick={() => input("sin(")} variant="fn" />
        <Btn label="cos" onClick={() => input("cos(")} variant="fn" />
        <Btn label="tan" onClick={() => input("tan(")} variant="fn" />
        <Btn label="√" onClick={() => input("√(")} variant="fn" />
        <Btn label="π" onClick={() => input("π")} variant="fn" />
      </div>

      {/* Main pad */}
      <div className="grid grid-cols-4 gap-1.5">
        <Btn label="C" onClick={clearAll} variant="clear" />
        <Btn label="(" onClick={() => input("(")} variant="fn" />
        <Btn label=")" onClick={() => input(")")} variant="fn" />
        <Btn label="⌫" onClick={backspace} variant="fn" />

        <Btn label="7" onClick={() => input("7")} />
        <Btn label="8" onClick={() => input("8")} />
        <Btn label="9" onClick={() => input("9")} />
        <Btn label="÷" onClick={() => input("÷")} variant="op" />

        <Btn label="4" onClick={() => input("4")} />
        <Btn label="5" onClick={() => input("5")} />
        <Btn label="6" onClick={() => input("6")} />
        <Btn label="×" onClick={() => input("×")} variant="op" />

        <Btn label="1" onClick={() => input("1")} />
        <Btn label="2" onClick={() => input("2")} />
        <Btn label="3" onClick={() => input("3")} />
        <Btn label="−" onClick={() => input("-")} variant="op" />

        <Btn label="0" onClick={() => input("0")} />
        <Btn label="." onClick={() => input(".")} />
        <Btn label="^" onClick={() => input("^")} variant="fn" />
        <Btn label="+" onClick={() => input("+")} variant="op" />

        <Btn label="=" onClick={calculate} variant="eq" colSpan={4} />
      </div>
    </div>
  );
}