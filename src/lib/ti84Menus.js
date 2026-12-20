// Menus MATH / PRGM / VARS / STAT / ZOOM / CALC / DISTR / ANGLE / LIST / DRAW de la TI-84
export const MENUS = {
  math: {
    key: "math", title: "MATH",
    items: [
      { label: "1:►Frac",  id: "frac" },
      { label: "2:►Dec",   id: "dec" },
      { label: "3:abs(",   insert: "abs(" },
      { label: "4:round(", insert: "round(" },
      { label: "5:³√(",    insert: "³√(" },
      { label: "6:nPr(",   insert: "nPr(" },
      { label: "7:nCr(",   insert: "nCr(" },
      { label: "8:gcd(",   insert: "gcd(" },
      { label: "9:lcm(",   insert: "lcm(" },
    ],
  },
  prgm: {
    key: "prgm", title: "PRGM",
    items: [
      { label: "1:EXEC" }, { label: "2:EDIT" }, { label: "3:NEW" },
      { label: "4:CTL" }, { label: "5:I/O" }, { label: "6:BLANK" },
    ],
  },
  vars: {
    key: "vars", title: "VARS",
    items: [
      { label: "1:Window..." }, { label: "2:Zoom..." }, { label: "3:GDB..." },
      { label: "4:Picture..." }, { label: "5:Statistics..." }, { label: "6:Y-VARS..." },
    ],
  },
  stat: {
    key: "stat", title: "STAT",
    items: [
      { label: "1:Edit..." }, { label: "2:SortA(" }, { label: "3:SortD(" },
      { label: "4:ClrList" }, { label: "5:SetUpEditor" },
    ],
  },
  zoom: {
    key: "zoom", title: "ZOOM",
    items: [
      { id: "std",     label: "1:ZStandard" },
      { id: "in",      label: "2:Zoom In" },
      { id: "out",     label: "3:Zoom Out" },
      { id: "fit",     label: "4:ZFit" },
      { id: "square",  label: "5:ZSquare" },
      { id: "decimal", label: "6:ZDecimal" },
      { id: "stat",    label: "9:ZoomStat" },
    ],
  },
  calc: {
    key: "calc", title: "CALCULATE",
    items: [
      { id: "value",     label: "1:value" },
      { id: "zero",      label: "2:zero" },
      { id: "intersect", label: "3:intersection" },
      { id: "minimum",   label: "4:minimum" },
      { id: "maximum",   label: "5:maximum" },
      { id: "dydx",      label: "6:dy/dx" },
      { id: "integral",  label: "7:∫f(x)dx" },
    ],
  },
  distr: {
    key: "distr", title: "DISTR",
    items: [
      { label: "1:normalpdf(",  insert: "normalpdf(" },
      { label: "2:normalcdf(",  insert: "normalcdf(" },
      { label: "3:invNorm(",    insert: "invNorm(" },
      { label: "4:binompdf(",   insert: "binompdf(" },
      { label: "5:binomcdf(",   insert: "binomcdf(" },
      { label: "6:poissonpdf(", insert: "poissonpdf(" },
      { label: "7:poissoncdf(", insert: "poissoncdf(" },
      { label: "8:tcdf(",       insert: "tcdf(" },
      { label: "9:χ²cdf(",      insert: "χ²cdf(" },
      { label: "0:invT(",       insert: "invT(" },
    ],
  },
  matrix: {
    key: "matrix", title: "MATRIX",
    items: [
      { label: "1:[A]", insert: "[A]" },
      { label: "2:[B]", insert: "[B]" },
      { label: "3:[C]", insert: "[C]" },
      { label: "4:det(",  insert: "det(" },
      { label: "5:rref(", insert: "rref(" },
      { label: "6:ref(",  insert: "ref(" },
      { label: "7:T",     insert: "ᵀ" },
      { label: "8:⁻¹",    insert: "^(-1)" },
    ],
  },
  angle: {
    key: "angle", title: "ANGLE",
    items: [
      { label: "1:°",   insert: "°" },
      { label: "2:'",   insert: "'" },
      { label: '3:"',   insert: '"' },
      { label: "4:R►D(", insert: "R►D(" },
      { label: "5:►DMS", insert: "►DMS" },
    ],
  },
  list: {
    key: "list", title: "LIST",
    items: [
      { id: "sortA1", label: "1:SortA(L1)" },
      { id: "sortD1", label: "2:SortD(L1)" },
      { label: "3:sum(",     insert: "sum(" },
      { label: "4:mean(",    insert: "mean(" },
      { label: "5:median(",  insert: "median(" },
      { label: "6:prod(",    insert: "prod(" },
      { label: "7:dim(",     insert: "dim(" },
      { label: "8:cumSum(",  insert: "cumSum(" },
    ],
  },
  draw: {
    key: "draw", title: "DRAW",
    items: [
      { label: "1:ClrDraw",   insert: "ClrDraw" },
      { label: "2:Line(",     insert: "Line(" },
      { label: "3:Horizontal ", insert: "Horizontal " },
      { label: "4:Vertical ",   insert: "Vertical " },
      { label: "5:Circle(",   insert: "Circle(" },
      { label: "6:Text(",     insert: "Text(" },
      { label: "7:Pt-On(",    insert: "Pt-On(" },
      { label: "8:Pt-Off(",   insert: "Pt-Off(" },
    ],
  },
  prgmctl: {
    key: "prgmctl", title: "PRGM CTL",
    items: [
      { label: "1:If ",       insert: "If " },
      { label: "2:Then",      insert: "Then" },
      { label: "3:Else",      insert: "Else" },
      { label: "4:For(",      insert: "For(" },
      { label: "5:While ",    insert: "While " },
      { label: "6:Repeat ",  insert: "Repeat " },
      { label: "7:End",       insert: "End" },
      { label: "8:Pause ",    insert: "Pause " },
      { label: "9:Stop",      insert: "Stop" },
    ],
  },
  prgmio: {
    key: "prgmio", title: "PRGM I/O",
    items: [
      { label: "1:Disp ",       insert: "Disp " },
      { label: "2:Input ",     insert: "Input " },
      { label: "3:Output(",    insert: "Output(" },
      { label: "4:ClrHome",    insert: "ClrHome" },
    ],
  },
};