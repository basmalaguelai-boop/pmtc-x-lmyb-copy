// Disposition complète du clavier TI-84 / TI-83 Premium CE
// TI-83 Premium CE : touches ivoire, 2nd bleu, alpha vert, ENTER ivoire.
const IVORY = { top: "#FEFEFC", bot: "#E4E2DB", text: "#33322E", border: "#C2BFB6" };

export const KEY_STYLES = {
  graph:  IVORY,
  second: { top: "#8FBDE8", bot: "#5488C0", text: "#FFFFFF", border: "#44749F" },
  alpha:  { top: "#93D08F", bot: "#579E59", text: "#FFFFFF", border: "#478349" },
  mode:   IVORY,
  del:    IVORY,
  func:   IVORY,
  op:     IVORY,
  num:    IVORY,
  enter:  { top: "#FEFEFC", bot: "#DFDCD4", text: "#2B2A26", border: "#B5B2A9" },
  on:     IVORY,
};

export const BEVEL =
  "inset 0 1px 0 rgba(255,255,255,0.95), 0 1px 0 rgba(0,0,0,0.13), 0 2px 3px rgba(0,0,0,0.15)";

// Rangée graphique (5 touches) — touches fonction primaires
export const GRAPH_ROW = [
  { id: "yeq",    label: "y=",     sub: "statplot", type: "graph", mode: "yedit", secondMode: "statplot" },
  { id: "window", label: "window", sub: "tblset",   type: "graph", mode: "window" },
  { id: "zoom",   label: "zoom",   sub: "format",   type: "graph", menu: "zoom", secondMsg: "FORMAT" },
  { id: "trace",  label: "trace",  sub: "calc",     type: "graph", mode: "trace" },
  { id: "graph",  label: "graph",  sub: "table",    type: "graph", mode: "graph" },
];

// Rangée contrôle (6 emplacements) — 2nd, mode, del, DPad, alpha, X,T,θ,n
export const CTRL_ROW = [
  { id: "2nd",   label: "2nd",   type: "second" },
  { id: "mode",  label: "mode",  sub: "quit", type: "mode" },
  { id: "del",   label: "del",   sub: "ins",  type: "del" },
  // DPad prend une colonne (rendu séparément)
  { id: "alpha", label: "alpha", sub: "A-lock", type: "alpha" },
  { id: "xt",    label: "X,T,θ,n", sub: "π", al: "A", type: "func", insert: "X", secondInsert: "π" },
];

export const ROW1 = [
  { id: "stat",  label: "stat",  sub: "list",   type: "graph", menu: "stat", secondMenu: "list" },
  { id: "math",  label: "math",  sub: "test",   al: "A", type: "func", menu: "math", secondInsert: "≤" },
  { id: "apps",  label: "apps",  sub: "angle",  al: "B", type: "func", msg: "APPS", secondMenu: "angle" },
  { id: "prgm",  label: "prgm",  sub: "draw",   al: "C", type: "func", menu: "prgm", secondMenu: "draw" },
  { id: "vars",  label: "vars",  sub: "distr",  al: "",   type: "func", menu: "vars", secondMenu: "distr" },
  { id: "clear", label: "clear", sub: "préc",   type: "del", action: "clear" },
];

export const ROW2 = [
  { id: "xinv", label: "x⁻¹", sub: "matrix", al: "D", type: "func", insert: "^(-1)", msg2: "MATRIX" },
  { id: "sin",  label: "sin", sub: "sin⁻¹",  al: "E", type: "func", insert: "sin(", secondInsert: "asin(" },
  { id: "cos",  label: "cos", sub: "cos⁻¹",  al: "F", type: "func", insert: "cos(", secondInsert: "acos(" },
  { id: "tan",  label: "tan", sub: "tan⁻¹",  al: "G", type: "func", insert: "tan(", secondInsert: "atan(" },
  { id: "pow",  label: "^",   sub: "π",      al: "H", type: "op",   insert: "^", secondInsert: "π" },
];

export const ROW3 = [
  { id: "sq",    label: "x²", sub: "√",  al: "I", type: "func", insert: "^2", secondInsert: "√(" },
  { id: "comma", label: ",",  sub: "EE", al: "J", type: "op",   insert: "," },
  { id: "lp",    label: "(",  sub: "{",  al: "K", type: "op",   insert: "(", secondInsert: "{" },
  { id: "rp",    label: ")",  sub: "}",  al: "L", type: "op",   insert: ")", secondInsert: "}" },
  { id: "div",   label: "÷",  sub: "ᴇ",  al: "M", type: "op",   insert: "÷", secondInsert: "ᴇ" },
];

export const ROW4 = [
  { id: "log", label: "log", sub: "10ˣ", al: "N", type: "func", insert: "log(", secondInsert: "10^(" },
  { id: "7",   label: "7",   sub: "u",   al: "O", type: "num",  insert: "7", secondInsert: "u" },
  { id: "8",   label: "8",   sub: "v",   al: "P", type: "num",  insert: "8", secondInsert: "v" },
  { id: "9",   label: "9",   sub: "w",   al: "Q", type: "num",  insert: "9", secondInsert: "w" },
  { id: "mul", label: "×",   sub: "[",   al: "R", type: "op",   insert: "×", secondInsert: "[" },
];

export const ROW5 = [
  { id: "ln",  label: "ln", sub: "eˣ", al: "S", type: "func", insert: "ln(", secondInsert: "e^(" },
  { id: "4",   label: "4",  sub: "L4", al: "T", type: "num",  insert: "4" },
  { id: "5",   label: "5",  sub: "L5", al: "U", type: "num",  insert: "5" },
  { id: "6",   label: "6",  sub: "L6", al: "V", type: "num",  insert: "6" },
  { id: "sub", label: "−",  sub: "]",  al: "W", type: "op",   insert: "−", secondInsert: "]" },
];

export const ROW6 = [
  { id: "sto", label: "sto→", sub: "rcl", al: "X", type: "op",   insert: "→" },
  { id: "1",   label: "1",    sub: "L1",  al: "Y", type: "num",  insert: "1" },
  { id: "2",   label: "2",    sub: "L2",  al: "Z", type: "num",  insert: "2" },
  { id: "3",   label: "3",    sub: "L3",  al: "θ", type: "num",  insert: "3" },
  { id: "add", label: "+",    sub: "mem", al: "\"", type: "op",  insert: "+" },
];

export const ROW7 = [
  { id: "on",    label: "on",    sub: "off",     type: "on" },
  { id: "0",     label: "0",     sub: "catalog", al: "∟", type: "num", insert: "0" },
  { id: "dot",   label: ".",     sub: "i",       al: ":", type: "num", insert: "." },
  { id: "neg",   label: "(−)",   sub: "ans",     al: "?", type: "num", insert: "(-)", secondInsert: "Ans" },
  { id: "enter", label: "enter", sub: "entry",   al: "solve", type: "enter" },
];

export const ALL_KEYS = [...CTRL_ROW, ...ROW1, ...ROW2, ...ROW3, ...ROW4, ...ROW5, ...ROW6, ...ROW7];