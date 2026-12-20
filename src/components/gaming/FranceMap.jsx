// FranceMap — Vrai fond de carte de France avec régions métropolitaines individuelles.
// Frontières régionales réelles en tracés fins. Mécanique de clic-pour-colorier :
// l'élève sélectionne un figuré de surface, puis clique sur les régions pour les colorier.
// Palette pastel : terres crème (#FBF8EE), mer bleu doux (#E0F2FE), frontières #64748B.

import franceData from "@/data/franceRegions.json";

const { regions } = franceData;

export function FranceMap({
  coloredRegions = {},
  figuréColors = {},
  onRegionClick,
  showResult = false,
  expectedRegions = {},
  activeSurface = false,
}) {
  return (
    <g>
      {/* Mer — bleu pastel doux */}
      <rect x="0" y="0" width="100" height="100" fill="#E0F2FE" />

      {/* Régions — frontières réelles, cliquables pour le coloriage */}
      {Object.entries(regions).map(([name, path]) => {
        const figuréId = coloredRegions[name];
        const isColored = !!figuréId;
        const color = figuréId ? figuréColors[figuréId] || "#FFB6C1" : null;
        const isExpected = showResult && expectedRegions[name];
        const isWrong = showResult && isColored && !expectedRegions[name];

        let fill = "#FBF8EE";
        let stroke = "#64748B";
        let strokeWidth = "0.15";

        if (showResult) {
          if (isExpected) { fill = "#10B98160"; stroke = "#10B981"; strokeWidth = "0.25"; }
          else if (isWrong) { fill = "#EF444440"; stroke = "#EF4444"; strokeWidth = "0.25"; }
        } else if (isColored) {
          fill = color + "AA";
          stroke = color;
          strokeWidth = "0.15";
        }

        return (
          <path
            key={name}
            d={path}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            onClick={() => onRegionClick?.(name)}
            style={{ cursor: onRegionClick ? "pointer" : "default", transition: "fill 0.15s" }}
          />
        );
      })}

      {/* Indicateur de mode coloriage actif */}
      {activeSurface && (
        <rect x="0" y="0" width="100" height="100" fill="none" stroke="#C4B5FD" strokeWidth="0.8" strokeDasharray="2,1" rx="2" />
      )}
    </g>
  );
}

export default FranceMap;