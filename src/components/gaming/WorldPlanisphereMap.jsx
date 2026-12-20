// WorldPlanisphereMap — Fond de carte mondial vectoriel réaliste (projection équirectangulaire).
// Continents aux contours réels détaillés (lat/lon → x/y), grille académique (équateur, tropiques,
// cercles polaires, méridien d'origine) et océans labellisés. viewBox 0 0 100 100.
// Compatible avec le système de coordonnées 0-100 du GeoMapStickerGame.
//
// Palette pastel : terres crème (#FBF8EE), océans bleu doux (#E0F2FE),
// lignes de repère bleu-gris pointillées (#94A3B8), contours propres (#64748B).
//
// Conversion equirectangulaire : x = (lon + 180) / 3.6 , y = (90 - lat) / 1.8

// ── Continents (contours réels détaillés, ordonnés le long du littoral) ──

// Amérique du Nord — Alaska, Canada, USA, Mexique, Amérique centrale
const NORTH_AMERICA =
  "M3.9,15.6 L6.1,13.3 L8.9,11.7 L12.2,11.1 L15.6,11.7 L18.9,11.1 L22.2,10.6 L25.6,11.1 L27.8,12.2 " +
  "L26.4,14.4 L27.8,15.6 L26.4,16.7 L28.3,18.3 L27.2,20.6 L28.9,22.2 L30.6,23.9 L32.2,25.6 L33.3,27.8 " +
  "L32.2,29.4 L30.6,30.6 L29.4,32.8 L28.3,35 L27.8,36.7 L26.4,38.3 L24.4,39.4 L22.8,40 L25,40.6 " +
  "L26.4,42.2 L27.8,44.4 L28.3,45.6 L27.8,46.1 L26.7,45 L25.6,43.9 L23.9,43.3 L22.2,41.7 " +
  "L20.6,39.4 L19.4,36.7 L18.3,33.9 L17.2,31.1 L16.1,28.3 L15,25.6 L13.9,23.3 L12.8,21.1 " +
  "L11.7,19.4 L10.6,18.3 L9.4,17.2 L8.3,16.7 L6.7,16.1 L5,15.6 Z";

// Groenland
const GREENLAND =
  "M35.6,7.8 L38.9,5.6 L42.2,5 L45,6.1 L46.1,8.9 L44.4,11.1 L41.7,12.2 L38.9,11.7 L36.7,10 L35.6,8.9 Z";

// Amérique du Sud — contours détaillés
const SOUTH_AMERICA =
  "M27.8,45.6 L28.9,46.7 L30.6,47.8 L31.7,49.4 L32.8,51.7 L33.3,54.4 L33.9,57.2 L34.4,60 " +
  "L33.9,62.8 L33.3,65.6 L32.2,68.3 L31.1,70.6 L30,72.8 L29.4,75 L30,77.2 L30.6,79.4 " +
  "L31.1,81.1 L30,80.6 L28.9,78.9 L28.3,76.1 L27.8,73.3 L27.2,70 L26.7,66.7 L26.4,63.3 " +
  "L26.7,60 L27.2,56.7 L27.8,53.3 L28.3,50 L28.3,47.8 Z";

// Europe — péninsule ibérique, France, Scandinavie, Italie, Balkans, Europe de l'Est
const EUROPE =
  "M47.2,18.3 L48.3,16.7 L50,15.6 L51.7,16.1 L53.3,17.2 L54.4,18.9 L53.9,20.6 L52.8,22.2 " +
  "L51.7,23.3 L52.2,24.4 L53.3,25 L54.4,26.1 L55.6,27.2 L56.7,28.3 L57.8,29.4 L58.9,30.6 " +
  "L57.8,31.7 L56.1,32.2 L54.4,32.8 L52.8,33.3 L51.1,33.9 L49.4,34.4 L48.3,33.9 L47.2,32.8 " +
  "L46.7,31.1 L46.1,29.4 L46.7,27.8 L47.2,26.1 L47.8,24.4 L48.3,22.8 L48.9,21.1 L48.3,19.4 Z";

// Scandinavie (séparée pour plus de détail)
const SCANDINAVIA =
  "M52.8,10 L54.4,8.9 L56.1,7.8 L57.8,8.9 L58.9,10.6 L58.3,12.8 L56.7,14.4 L55,15.6 " +
  "L53.3,16.1 L52.2,15 L51.7,13.3 L52.2,11.7 Z";

// Asie — Moyen-Orient, Inde, Asie du Sud-Est, Chine, Sibérie, Japon
const ASIA =
  "M55.6,17.8 L57.8,16.1 L60,15 L62.2,14.4 L64.4,13.9 L66.7,13.3 L69.4,12.8 L72.2,12.2 " +
  "L75,11.7 L77.8,11.1 L80.6,10.6 L83.3,10.6 L86.1,11.1 L88.9,11.7 L91.7,12.2 L94.4,13.3 " +
  "L96.1,14.4 L97.2,16.1 L96.7,18.3 L95,20.6 L93.3,22.8 L91.7,25 L90,27.2 L88.9,29.4 " +
  "L87.8,31.7 L86.7,33.9 L85.6,36.1 L84.4,38.3 L83.3,40.6 L82.2,42.8 L81.1,44.4 L80,45.6 " +
  "L78.9,44.4 L77.8,42.8 L76.7,41.1 L75.6,39.4 L74.4,37.8 L73.3,36.1 L72.2,34.4 L71.1,33.3 " +
  "L69.4,32.8 L67.8,32.2 L66.1,31.7 L64.4,31.1 L62.8,30.6 L61.1,30 L59.4,29.4 L57.8,28.9 " +
  "L56.7,27.8 L55.6,26.1 L54.4,24.4 L53.9,22.8 L53.3,21.1 L53.9,19.4 L54.4,17.8 Z";

// Afrique — contours détaillés
const AFRICA =
  "M46.7,33.9 L48.3,33.3 L50,32.8 L51.7,32.2 L53.3,31.7 L55,31.1 L56.7,30.6 L58.3,31.1 " +
  "L60,32.2 L61.1,33.9 L62.2,35.6 L63.3,37.2 L64.4,38.9 L65,40.6 L65.6,42.8 L66.1,45 " +
  "L66.7,47.2 L67.2,49.4 L67.8,51.7 L68.3,53.9 L68.9,56.1 L69.4,58.3 L68.9,60.6 L68.3,62.8 " +
  "L67.2,65 L65.6,67.2 L63.9,69.4 L62.2,70.6 L60,71.1 L57.8,70.6 L56.1,69.4 L55,67.8 " +
  "L54.4,66.1 L53.9,64.4 L53.3,62.8 L52.8,61.1 L52.2,59.4 L51.7,57.8 L51.1,56.1 L50.6,54.4 " +
  "L50,52.8 L49.4,51.1 L48.9,49.4 L48.3,47.8 L47.8,46.1 L47.2,44.4 L46.7,42.8 L46.1,41.1 " +
  "L45.6,39.4 L45.6,37.8 L46.1,36.1 L46.7,34.4 Z";

// Australie
const AUSTRALIA =
  "M79.4,56.1 L81.1,55 L82.8,54.4 L84.4,54.4 L86.1,55 L87.8,56.1 L89.4,57.8 L90.6,59.4 " +
  "L91.7,61.1 L92.2,63.3 L91.7,65.6 L90.6,67.8 L88.9,69.4 L87.2,70.6 L85.6,71.1 L83.9,70.6 " +
  "L82.2,69.4 L80.6,67.8 L79.4,66.1 L78.3,64.4 L77.8,62.2 L78.3,60 L79.4,57.8 Z";

// Antarctique
const ANTARCTICA = "M3,83 Q15,80 28,82 Q42,79 55,82 Q68,80 82,83 Q95,81 97,84 L97,95 L3,95 Z";

// Îles
const JAPAN = "M88.9,26.1 L90,27.8 L90.6,29.4 L89.4,31.1 L88.3,29.4 L88.3,27.8 Z";
const UK = "M47.8,18.9 L48.9,18.3 L49.4,19.4 L48.9,21.1 L47.8,20.6 L47.5,19.4 Z";
const MADAGASCAR = "M63.3,56.1 L64.4,56.7 L64.4,58.9 L63.9,61.1 L63.3,60.6 L62.8,58.3 Z";
const INDONESIA = "M75,47.2 L77,46.7 L78.9,47.2 L80,48.3 L78.9,48.9 L77,48.3 Z";
const NEW_ZEALAND = "M93.3,68.3 L94.4,67.8 L95,69.4 L94.4,71.1 L93.3,70.6 Z";

export const WORLD_PATH = [
  NORTH_AMERICA, GREENLAND, SOUTH_AMERICA, EUROPE, SCANDINAVIA, ASIA, AFRICA,
  AUSTRALIA, ANTARCTICA, JAPAN, UK, MADAGASCAR, INDONESIA, NEW_ZEALAND,
].join(" ");

// Composant de fond de carte mondial — océan + grille académique + continents réels.
export default function WorldPlanisphereMap({ landFill = "#FBF8EE", landStroke = "#64748B", oceanFill = "#E0F2FE" }) {
  return (
    <g>
      {/* Océan — bleu pastel doux */}
      <rect x="0" y="0" width="100" height="100" fill={oceanFill} />

      {/* Grille académique — lignes de repère pointillées bleu-gris */}
      <g stroke="#94A3B8" strokeWidth="0.2" fill="none" strokeDasharray="0.8,0.8">
        {/* Tropique du Cancer (~23.5° N) */}
        <line x1="0" y1="37" x2="100" y2="37" />
        {/* Tropique du Capricorne (~23.5° S) */}
        <line x1="0" y1="63" x2="100" y2="63" />
        {/* Cercle Polaire Arctique (~66.5° N) */}
        <line x1="0" y1="13" x2="100" y2="13" />
        {/* Cercle Polaire Antarctique (~66.5° S) */}
        <line x1="0" y1="87" x2="100" y2="87" />
        {/* Méridien d'origine (Greenwich) */}
        <line x1="50" y1="2" x2="50" y2="88" />
        {/* Méridien 180° */}
        <line x1="0" y1="2" x2="0" y2="88" />
        <line x1="100" y1="2" x2="100" y2="88" />
      </g>

      {/* Équateur — trait plein plus visible */}
      <line x1="0" y1="50" x2="100" y2="50" stroke="#94A3B8" strokeWidth="0.3" strokeDasharray="1.5,0.8" fill="none" />

      {/* Labels de la grille */}
      <g fill="#64748B" fontFamily="Montserrat, sans-serif" fontWeight="500" opacity="0.7">
        <text x="97" y="49.2" fontSize="1.5" textAnchor="end">Équateur</text>
        <text x="97" y="36.4" fontSize="1.2" textAnchor="end">Tropique du Cancer</text>
        <text x="97" y="62.4" fontSize="1.2" textAnchor="end">Tropique du Capricorne</text>
        <text x="51" y="12.4" fontSize="1.1">Cercle polaire arct.</text>
        <text x="51" y="86.4" fontSize="1.1">Cercle polaire antarct.</text>
      </g>

      {/* Noms des océans */}
      <g fill="#3B82F6" fontFamily="Montserrat, sans-serif" fontWeight="600" opacity="0.5">
        <text x="30" y="47" fontSize="2.2" textAnchor="middle" fontStyle="italic">OCÉAN ATLANTIQUE</text>
        <text x="11" y="50" fontSize="1.8" textAnchor="middle" fontStyle="italic" transform="rotate(-90 11 50)">PACIFIQUE</text>
        <text x="89" y="52" fontSize="1.8" textAnchor="middle" fontStyle="italic" transform="rotate(90 89 52)">PACIFIQUE</text>
        <text x="73" y="60" fontSize="2" textAnchor="middle" fontStyle="italic">OCÉAN INDIEN</text>
        <text x="50" y="92.5" fontSize="1.6" textAnchor="middle" fontStyle="italic">OCÉAN AUSTRAL</text>
      </g>

      {/* Continents — contours réels détaillés, trait propre */}
      <path d={WORLD_PATH} fill={landFill} stroke={landStroke} strokeWidth="0.3" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}