// WorldMap — Vrai fond de carte mondial vectoriel avec pays individuels.
// Continents aux côtes réelles et précises (projection équirectangulaire, 0-100).
// Mécanique de clic-pour-colorier : l'élève sélectionne un figuré de surface,
// puis clique sur les pays pour les colorier en aplat semi-transparent.
// Palette pastel : terres crème (#FBF8EE), océans bleu doux (#E0F2FE),
// lignes de repère pointillées (#94A3B8), contours propres (#64748B).

import worldData from "@/data/worldCountries.json";

const { countries } = worldData;

export function WorldMap({
  coloredCountries = {},
  figuréColors = {},
  onCountryClick,
  showResult = false,
  expectedCountries = {},
  activeSurface = false,
}) {
  return (
    <g>
      {/* Océan — bleu pastel doux */}
      <rect x="0" y="0" width="100" height="100" fill="#E0F2FE" />

      {/* Grille académique — lignes de repère pointillées */}
      <g stroke="#94A3B8" strokeWidth="0.2" fill="none" strokeDasharray="0.8,0.8">
        <line x1="0" y1="37" x2="100" y2="37" />
        <line x1="0" y1="63" x2="100" y2="63" />
        <line x1="0" y1="13" x2="100" y2="13" />
        <line x1="0" y1="87" x2="100" y2="87" />
        <line x1="50" y1="2" x2="50" y2="88" />
      </g>
      <line x1="0" y1="50" x2="100" y2="50" stroke="#94A3B8" strokeWidth="0.3" strokeDasharray="1.5,0.8" fill="none" />

      {/* Labels océans */}
      <g fill="#3B82F6" fontFamily="Montserrat, sans-serif" fontWeight="600" opacity="0.35">
        <text x="30" y="47" fontSize="2.2" textAnchor="middle" fontStyle="italic">OCÉAN ATLANTIQUE</text>
        <text x="11" y="50" fontSize="1.8" textAnchor="middle" fontStyle="italic" transform="rotate(-90 11 50)">PACIFIQUE</text>
        <text x="89" y="52" fontSize="1.8" textAnchor="middle" fontStyle="italic" transform="rotate(90 89 52)">PACIFIQUE</text>
        <text x="73" y="60" fontSize="2" textAnchor="middle" fontStyle="italic">OCÉAN INDIEN</text>
      </g>

      {/* Pays — contours réels, cliquables pour le coloriage */}
      {Object.entries(countries).map(([name, path]) => {
        const figuréId = coloredCountries[name];
        const isColored = !!figuréId;
        const color = figuréId ? figuréColors[figuréId] || "#FFB6C1" : null;
        const isExpected = showResult && expectedCountries[name];
        const isWrong = showResult && isColored && !expectedCountries[name];

        let fill = "#FBF8EE";
        let stroke = "#64748B";
        let strokeWidth = "0.12";

        if (showResult) {
          if (isExpected) { fill = "#10B98160"; stroke = "#10B981"; strokeWidth = "0.2"; }
          else if (isWrong) { fill = "#EF444440"; stroke = "#EF4444"; strokeWidth = "0.2"; }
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
            onClick={() => onCountryClick?.(name)}
            style={{ cursor: onCountryClick ? "pointer" : "default", transition: "fill 0.15s" }}
          />
        );
      })}

      {/* Indicateur de mode coloriage actif — halo autour de la carte */}
      {activeSurface && (
        <rect x="0" y="0" width="100" height="100" fill="none" stroke="#C4B5FD" strokeWidth="0.8" strokeDasharray="2,1" rx="2" />
      )}
    </g>
  );
}

export default WorldMap;