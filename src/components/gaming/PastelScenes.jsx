// PastelScenes — arrière-plans Canva dédiés par matière, tuilés sans couture.
// MATHS (salmon-red), SVT (sage green), PHYSIQUE (periwinkle), CHIMIE (light purple).
// Overlay blanc subtil pour garantir la lisibilité du chemin et des labels.

const TILE = 500;

// Visuels Canva importés — patterns seamless haute définition
const CAMPAIGN_BG = {
  maths: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/adb4766aa_1.png",
  svt: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/a29721c35_BeigeIllustratedMathClassBanner.png",
  physique: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/8f88d82d7_3.png",
  chimie: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/4908a2efb_2.png",
};

// Couleur du trait pointillé par matière — ton pastel doux
const PATH_COLOR = {
  maths: "#A685E2",
  svt: "#7CB89A",
  physique: "#7B9BD8",
  chimie: "#D98AB0",
};

function CanvaScene({ width, height, pathD, bgKey }) {
  const bgUrl = CAMPAIGN_BG[bgKey] || CAMPAIGN_BG.maths;
  const patternId = `canva-bg-${bgKey}`;
  const stroke = PATH_COLOR[bgKey] || PATH_COLOR.maths;
  return (
    <svg className="absolute inset-0" width={width} height={height}>
      <defs>
        <pattern id={patternId} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <image href={bgUrl} width={TILE} height={TILE} preserveAspectRatio="xMidYMid slice" />
        </pattern>
      </defs>
      {/* Arrière-plan Canva tuilé */}
      <rect width={width} height={height} fill={`url(#${patternId})`} />
      {/* Overlay de lisibilité — blanc subtil pour garder textes/boutons lisibles */}
      <rect width={width} height={height} fill="rgba(255,255,255,0.42)" />
      {/* Chemin de progression — trait fin pointillé pastel, propre et minimaliste */}
      <path d={pathD} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1,14" opacity="0.7" />
    </svg>
  );
}

export function MathsPastel(props) { return <CanvaScene {...props} bgKey="maths" />; }
export function SvtPastel(props) { return <CanvaScene {...props} bgKey="svt" />; }
export function SpcPastel(props) { return <CanvaScene {...props} bgKey="physique" />; }
export function ChimiePastel(props) { return <CanvaScene {...props} bgKey="chimie" />; }

export function getPastelScene(subject, subSubject) {
  if (subject === "svt") return SvtPastel;
  if (subject === "physique" || subject === "spc") {
    return subSubject === "chimie" ? ChimiePastel : SpcPastel;
  }
  return MathsPastel;
}