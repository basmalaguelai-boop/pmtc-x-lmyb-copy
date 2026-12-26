// Convertit une formule LaTeX en texte lisible, sans KaTeX.
// Utilisé pour les PDF exportés en image : la capture du DOM (html2canvas)
// gère mal les fractions de KaTeX, qui se superposent au texte voisin.
// Un texte linéaire (« d[A]/dt », « 10⁻³ mol L⁻¹ ») reste toujours net.

const SUPERSCRIPTS = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "-": "⁻", "+": "⁺", "=": "⁼", "(": "⁽", ")": "⁾",
  "n": "ⁿ", "i": "ⁱ", "x": "ˣ", "a": "ᵃ", "b": "ᵇ", "c": "ᶜ",
};

const SUBSCRIPTS = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "-": "₋", "+": "₊", "(": "₍", ")": "₎",
  "a": "ₐ", "e": "ₑ", "o": "ₒ", "x": "ₓ", "n": "ₙ", "i": "ᵢ", "t": "ₜ",
};

const SYMBOLS = {
  "\\times": "×", "\\cdot": "·", "\\div": "÷", "\\pm": "±",
  "\\approx": "≈", "\\simeq": "≃", "\\leq": "≤", "\\le": "≤",
  "\\geq": "≥", "\\ge": "≥", "\\neq": "≠", "\\ne": "≠",
  "\\rightarrow": "→", "\\to": "→", "\\leftarrow": "←",
  "\\Rightarrow": "⇒", "\\Leftrightarrow": "⇔", "\\infty": "∞",
  "\\alpha": "α", "\\beta": "β", "\\gamma": "γ", "\\delta": "δ", "\\Delta": "Δ",
  "\\epsilon": "ε", "\\lambda": "λ", "\\mu": "μ", "\\pi": "π", "\\rho": "ρ",
  "\\sigma": "σ", "\\Sigma": "Σ", "\\tau": "τ", "\\varphi": "φ", "\\phi": "φ",
  "\\omega": "ω", "\\Omega": "Ω", "\\theta": "θ", "\\circ": "°", "\\degree": "°",
  "\\sum": "Σ", "\\int": "∫", "\\partial": "∂", "\\nabla": "∇",
  "\\%": "%", "\\{": "{", "\\}": "}", "\\_": "_", "\\&": "&", "\\#": "#",
  "\\left": "", "\\right": "", "\\displaystyle": "", "\\limits": "",
  "\\mathrm": "", "\\text": "", "\\mathbf": "", "\\mathit": "",
  "\\, ": " ", "\\ ": " ",
};

const SPACING = ["\\qquad", "\\quad", "\\,", "\\;", "\\:", "\\!", "\\ "];

const COMMANDS = Object.keys(SYMBOLS).sort((a, b) => b.length - a.length);

// Extrait le contenu d'un groupe {...} en gérant l'imbrication.
function takeGroup(src, start) {
  let depth = 0;
  for (let i = start; i < src.length; i += 1) {
    if (src[i] === "{") depth += 1;
    else if (src[i] === "}") {
      depth -= 1;
      if (depth === 0) return [src.slice(start + 1, i), i + 1];
    }
  }
  return [src.slice(start + 1), src.length];
}

function wrapTerm(text) {
  if (!text) return "";
  return /[\s+\-−=<>]/.test(text) && text.length > 1 ? `(${text})` : text;
}

function toScript(text, map, marker) {
  const chars = [...text];
  if (chars.length && chars.every((c) => map[c])) return chars.map((c) => map[c]).join("");
  return `${marker}${text.length > 1 ? `(${text})` : text}`;
}

function convert(src) {
  let out = "";
  let i = 0;

  while (i < src.length) {
    const rest = src.slice(i);

    // Fractions : \frac{a}{b} → a/b
    const frac = /^\\(?:d|t)?frac\s*/.exec(rest);
    if (frac) {
      const afterFrac = i + frac[0].length;
      if (src[afterFrac] === "{") {
        const [num, nextNum] = takeGroup(src, afterFrac);
        if (src[nextNum] === "{") {
          const [den, nextDen] = takeGroup(src, nextNum);
          out += `${wrapTerm(convert(num))}/${wrapTerm(convert(den))}`;
          i = nextDen;
          continue;
        }
      }
    }

    // Racines : \sqrt{x} → √(x)
    if (rest.startsWith("\\sqrt")) {
      let j = i + 5;
      if (src[j] === "{") {
        const [inner, next] = takeGroup(src, j);
        out += `√(${convert(inner)})`;
        i = next;
        continue;
      }
    }

    // Exposants et indices
    if (src[i] === "^" || src[i] === "_") {
      const isSup = src[i] === "^";
      let content;
      let next;
      if (src[i + 1] === "{") {
        [content, next] = takeGroup(src, i + 1);
      } else {
        content = src[i + 1] || "";
        next = i + 2;
      }
      out += toScript(convert(content), isSup ? SUPERSCRIPTS : SUBSCRIPTS, isSup ? "^" : "_");
      i = next;
      continue;
    }

    // Espacements LaTeX
    const space = SPACING.find((s) => rest.startsWith(s));
    if (space) {
      out += " ";
      i += space.length;
      continue;
    }

    // Commandes connues
    const command = COMMANDS.find((c) => rest.startsWith(c));
    if (command) {
      const value = SYMBOLS[command];
      i += command.length;
      if (value === "" && src[i] === "{") {
        const [inner, next] = takeGroup(src, i);
        out += convert(inner);
        i = next;
        continue;
      }
      out += value;
      continue;
    }

    if (src[i] === "{" || src[i] === "}") {
      i += 1;
      continue;
    }

    out += src[i];
    i += 1;
  }

  return out;
}

/**
 * Transforme un texte pouvant contenir du LaTeX ($...$) en texte lisible.
 * @param {string} text
 * @returns {string}
 */
export function toLinearMath(text) {
  if (!text) return "";
  return String(text)
    .replace(/\*\*/g, "")
    .split(/(\${1,2}[^$]*\${1,2})/g)
    .map((part) => {
      const match = /^\${1,2}([\s\S]*)\${1,2}$/.exec(part);
      if (!match) return part;
      return convert(match[1])
        .replace(/\s{2,}/g, " ")
        .trim();
    })
    .join("");
}