// ttsTextCleaner — converts text containing LaTeX and markdown into clean,
// readable French for text-to-speech. Without this, ElevenLabs reads "\frac{a}{b}"
// literally which sounds extremely robotic.

/**
 * @param {string} text — raw text potentially containing LaTeX and markdown
 * @returns {string} — clean French text ready for TTS
 */
export function cleanTextForTTS(text) {
  if (!text || typeof text !== "string") return "";

  let r = text;

  // ── 1. Remove math delimiters (keep content for conversion) ──
  r = r.replace(/\$\$([\s\S]*?)\$\$/g, "$1");
  r = r.replace(/\$([^$]*?)\$/g, "$1");
  r = r.replace(/\\\(([\s\S]*?)\\\)/g, "$1");
  r = r.replace(/\\\[([\s\S]*?)\\\]/g, "$1");

  // ── 2. Complex LaTeX patterns (process before simple commands) ──

  // \frac{a}{b} → "a sur b"
  r = r.replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "$1 sur $2");
  r = r.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1 sur $2");
  r = r.replace(/\\tfrac\{([^}]*)\}\{([^}]*)\}/g, "$1 sur $2");

  // \sqrt[n]{x} → "racine n-ième de x"  (before \sqrt{x})
  r = r.replace(/\\sqrt\[([^\]]*)\]\{([^}]*)\}/g, "racine $1-ième de $2");
  // \sqrt{x} → "racine carrée de x"
  r = r.replace(/\\sqrt\{([^}]*)\}/g, "racine carrée de $1");

  // Exponents: ^{2} → "au carré", ^{3} → "au cube", ^{n} → "à la puissance n"
  r = r.replace(/\^\{2\}/g, " au carré");
  r = r.replace(/\^\{3\}/g, " au cube");
  r = r.replace(/\^\{([^}]*)\}/g, " à la puissance $1");
  r = r.replace(/\^2\b/g, " au carré");
  r = r.replace(/\^3\b/g, " au cube");
  r = r.replace(/\^([0-9])/g, " à la puissance $1");

  // Subscripts: _{n} → "indice n"
  r = r.replace(/_\{([^}]*)\}/g, " indice $1");
  r = r.replace(/_([a-zA-Z0-9])/g, " indice $1");

  // \binom{n}{k} → "k parmi n"
  r = r.replace(/\\binom\{([^}]*)\}\{([^}]*)\}/g, "$2 parmi $1");

  // \overline{x} → "x barre", \overrightarrow{x} → "vecteur x"
  r = r.replace(/\\overline\{([^}]*)\}/g, "$1 barre");
  r = r.replace(/\\overrightarrow\{([^}]*)\}/g, "vecteur $1");

  // ── 3. Greek letters ──
  const greek = {
    "\\alpha": "alpha", "\\beta": "bêta", "\\gamma": "gamma", "\\delta": "delta",
    "\\epsilon": "epsilon", "\\varepsilon": "epsilon", "\\zeta": "zêta",
    "\\eta": "êta", "\\theta": "thêta", "\\vartheta": "thêta", "\\iota": "iota",
    "\\kappa": "kappa", "\\lambda": "lambda", "\\mu": "mu", "\\nu": "nu",
    "\\xi": "xi", "\\pi": "pi", "\\varpi": "pi", "\\rho": "rho", "\\varrho": "rho",
    "\\sigma": "sigma", "\\varsigma": "sigma", "\\tau": "tau", "\\upsilon": "upsilon",
    "\\phi": "phi", "\\varphi": "phi", "\\chi": "chi", "\\psi": "psi", "\\omega": "oméga",
    "\\Gamma": "gamma", "\\Delta": "delta", "\\Theta": "thêta", "\\Lambda": "lambda",
    "\\Xi": "xi", "\\Pi": "pi", "\\Sigma": "sigma", "\\Upsilon": "upsilon",
    "\\Phi": "phi", "\\Psi": "psi", "\\Omega": "oméga",
  };
  for (const [latex, fr] of Object.entries(greek)) {
    r = r.replace(new RegExp(latex.replace(/\\/g, "\\\\"), "g"), fr);
  }

  // ── 4. Math operators and functions ──
  const ops = {
    "\\times": " fois ", "\\cdot": " fois ", "\\div": " divisé par ",
    "\\pm": " plus ou moins ", "\\mp": " moins ou plus ",
    "\\leq": " inférieur ou égal à ", "\\le": " inférieur ou égal à ",
    "\\geq": " supérieur ou égal à ", "\\ge": " supérieur ou égal à ",
    "\\neq": " différent de ", "\\ne": " différent de ",
    "\\approx": " environ égal à ", "\\simeq": " approximativement égal à ",
    "\\equiv": " équivaut à ", "\\sim": " similaire à ",
    "\\propto": " proportionnel à ",
    "\\rightarrow": " donne ", "\\to": " donne ",
    "\\Rightarrow": " implique ", "\\implies": " implique ",
    "\\leftarrow": " vient de ", "\\Leftarrow": " est impliqué par ",
    "\\leftrightarrow": " équivaut à ", "\\Leftrightarrow": " équivaut à ",
    "\\iff": " si et seulement si ",
    "\\mapsto": " associe à ",
    "\\in": " appartient à ", "\\notin": " n'appartient pas à ",
    "\\subset": " inclus dans ", "\\supset": " contient ",
    "\\subseteq": " inclus ou égal à ", "\\supseteq": " contient ou est égal à ",
    "\\cup": " union ", "\\cap": " intersection ",
    "\\setminus": " privé de ",
    "\\emptyset": " ensemble vide ", "\\varnothing": " ensemble vide ",
    "\\forall": " pour tout ", "\\exists": " il existe ", "\\nexists": " il n'existe pas ",
    "\\neg": " non ", "\\land": " et ", "\\lor": " ou ",
    "\\sum": " somme ", "\\prod": " produit ",
    "\\int": " intégrale ", "\\oint": " intégrale de contour ",
    "\\iint": " intégrale double ", "\\iiint": " intégrale triple ",
    "\\lim": " limite ", "\\max": " maximum ", "\\min": " minimum ",
    "\\sup": " supremum ", "\\inf": " infimum ",
    "\\cos": " cosinus ", "\\sin": " sinus ", "\\tan": " tangente ",
    "\\cot": " cotangente ", "\\sec": " sécante ", "\\csc": " cosécante ",
    "\\arccos": " arc cosinus ", "\\arcsin": " arc sinus ", "\\arctan": " arc tangente ",
    "\\log": " logarithme ", "\\ln": " ln ", "\\exp": " exponentielle ",
    "\\sinh": " sinus hyperbolique ", "\\cosh": " cosinus hyperbolique ", "\\tanh": " tangente hyperbolique ",
    "\\partial": " dérivée partielle ", "\\nabla": " nabla ",
    "\\infty": " infini ",
    "\\circ": " rond ", "\\star": " étoile ",
    "\\oplus": " plus direct ", "\\otimes": " produit tensoriel ",
    "\\det": " déterminant ", "\\dim": " dimension ", "\\ker": " noyau ",
    "\\deg": " degré ", "\\gcd": " PGCD ", "\\lcm": " PPCM ",
    "\\Re": " partie réelle ", "\\Im": " partie imaginaire ",
    "\\arg": " argument ", "\\mod": " modulo ",
  };
  for (const [latex, fr] of Object.entries(ops)) {
    r = r.replace(new RegExp(latex.replace(/\\/g, "\\\\"), "g"), fr);
  }

  // ── 5. Text and formatting commands ──
  r = r.replace(/\\(?:text|mathrm|mathbb|mathcal|mathsf|mathtt|mathfrak|operatorname)\{([^}]*)\}/g, "$1");

  // Remove layout/size commands
  r = r.replace(/\\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle|left|right|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|middle)/g, "");

  // Spacing commands → space
  r = r.replace(/\\(?:quad|qquad|hspace|vspace|thinspace|negthinspace|,|;|!|:|>)/g, " ");

  // Special escaped characters
  r = r.replace(/\\%/g, " pour cent ");
  r = r.replace(/\\&/g, " et ");
  r = r.replace(/\\_/g, " tiret bas ");
  r = r.replace(/\\#/g, " dièse ");
  r = r.replace(/\\\$/g, " dollar ");
  // Escaped braces \{...\} → content
  r = r.replace(/\\[{]([^}]*)[}]/g, " $1 ");
  r = r.replace(/\\[}]/g, " ");
  // Double backslash → space
  r = r.replace(/\\\\/g, " ");

  // Remove any remaining backslash commands (keep the word)
  r = r.replace(/\\([a-zA-Z]+)/g, "$1");
  // Remove stray backslashes
  r = r.replace(/\\/g, "");

  // ── 5bis. Structure de la parole : une ligne = une phrase ──
  // Sans cela, une liste à puces est lue d'un seul souffle et la voix respire
  // au hasard, au milieu d'une idée. Chaque ligne se termine par une ponctuation.
  r = r
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => {
      let l = line.trim();
      if (!l) return "";
      l = l
        .replace(/^#{1,6}\s+/, "")
        .replace(/^[-*+•]\s+/, "")
        .replace(/^\d+[.)]\s+/, "")
        .replace(/^>\s+/, "")
        .replace(/\*\*([^*]*)\*\*/g, "$1")
        .replace(/\*([^*]*)\*/g, "$1")
        .replace(/`([^`]*)`/g, "$1");
      if (l && !/[.!?…:;»)]$/.test(l)) l += ".";
      return l;
    })
    .filter(Boolean)
    .join("\n");

  // ── 6. Strip markdown formatting ──
  r = r
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .replace(/__([^_]*)__/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/~~([^~]*)~~/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/^\s*>\s+/gm, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\|/g, " ");

  // ── 7. Remove remaining braces/brackets but keep content ──
  r = r.replace(/[{]([^}]*)[}]/g, " $1 ");
  r = r.replace(/[\[\]]/g, "");

  // ── 8. Clean up whitespace and punctuation spacing ──
  // Les sauts de ligne sont conservés : ils deviennent les respirations.
  r = r
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/ +([.,;:!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();

  return r;
}