// Programmes officiels d'Histoire et de Géographie par niveau (Éducation nationale)
// Chaque entrée correspond à un chapitre du programme (thème → chapitre), du
// collège à la Terminale : c'est la liste affichée dans l'espace Histoire-Géo-EMC
// et reprise par l'arborescence des matières.

import { HISTORY_CHAPTERS, GEO_CHAPTERS } from "@/lib/historyGeoData";

export const HISTORY_CURRICULUM = {
  "6ème": [
    { id: "6h1", title: "Les débuts de l'humanité" },
    { id: "6h2", title: "La « révolution » néolithique" },
    { id: "6h3", title: "Premiers États, premières écritures" },
    { id: "6h4", title: "Le monde des cités grecques" },
    { id: "6h5", title: "Rome du mythe à l'histoire" },
    { id: "6h6", title: "La naissance du monothéisme juif dans un monde polythéiste" },
    { id: "6h7", title: "Conquêtes, paix romaine et romanisation" },
    { id: "6h8", title: "Des chrétiens dans l'empire romain" },
    { id: "6h9", title: "Les relations de l'empire romain avec les autres mondes anciens" },
  ],
  "5ème": [
    { id: "5h1", title: "Byzance et l'Europe carolingienne" },
    { id: "5h2", title: "De la naissance de l'islam à la prise de Bagdad par les Mongols" },
    { id: "5h3", title: "L'ordre seigneurial : la formation et la domination des campagnes" },
    { id: "5h4", title: "L'émergence d'une nouvelle société urbaine" },
    { id: "5h5", title: "L'affirmation de l'État monarchique dans le royaume des Capétiens et des Valois" },
    { id: "5h6", title: "Le monde au temps de Charles Quint et Soliman le Magnifique" },
    { id: "5h7", title: "Humanisme, réformes et conflits religieux" },
    { id: "5h8", title: "Du Prince de la Renaissance au roi absolu" },
  ],
  "4ème": [
    { id: "4h1", title: "Bourgeoisies marchandes, négoces internationaux et traites négrières au XVIIIe siècle" },
    { id: "4h2", title: "L'Europe des Lumières : circulation des idées et contestation de l'absolutisme" },
    { id: "4h3", title: "La Révolution française et l'Empire : nouvel ordre politique et société révolutionnée" },
    { id: "4h4", title: "L'Europe de la « révolution industrielle »" },
    { id: "4h5", title: "Conquêtes et sociétés coloniales" },
    { id: "4h6", title: "Une difficile conquête : voter de 1815 à 1870" },
    { id: "4h7", title: "La Troisième République" },
    { id: "4h8", title: "Conditions féminines dans une société en mutation" },
  ],
  "3ème": [
    { id: "3h1", title: "Civils et militaires dans la Première Guerre mondiale" },
    { id: "3h2", title: "Démocraties fragilisées et expériences totalitaires dans l'Europe de l'entre-deux-guerres" },
    { id: "3h3", title: "La Deuxième Guerre mondiale, une guerre d'anéantissement" },
    { id: "3h4", title: "La France défaite et occupée : régime de Vichy, collaboration, Résistance" },
    { id: "3h5", title: "Indépendances et construction de nouveaux États" },
    { id: "3h6", title: "Un monde bipolaire au temps de la guerre froide" },
    { id: "3h7", title: "Affirmation et mise en œuvre du projet européen" },
    { id: "3h8", title: "Enjeux et conflits dans le monde après 1989" },
    { id: "3h9", title: "1944-1947 : refonder la République, redéfinir la démocratie" },
    { id: "3h10", title: "La Ve République, de la République gaullienne à l'alternance" },
    { id: "3h11", title: "Femmes et hommes dans la société des années 1950 aux années 1980" },
  ],
  "2nde": [
    { id: "2h1", title: "La Méditerranée antique : les empreintes grecques et romaines" },
    { id: "2h2", title: "La Méditerranée médiévale : échanges et conflits entre trois civilisations" },
    { id: "2h3", title: "L'ouverture atlantique : les conséquences de la découverte du Nouveau Monde" },
    { id: "2h4", title: "Renaissance, humanisme et réformes religieuses" },
    { id: "2h5", title: "L'affirmation de l'État dans le royaume de France" },
    { id: "2h6", title: "Le modèle britannique et son influence" },
    { id: "2h7", title: "Les Lumières et le développement des sciences" },
    { id: "2h8", title: "Tensions, mutations et crispations de la société d'ordres" },
  ],
  "1ère": [
    { id: "1h1", title: "La Révolution française et l'Empire : une nouvelle conception de la nation" },
    { id: "1h2", title: "L'Europe entre restauration et révolution (1814-1848)" },
    { id: "1h3", title: "La difficile entrée dans l'âge démocratique : Deuxième République et Second Empire" },
    { id: "1h4", title: "L'industrialisation et l'accélération des transformations économiques et sociales" },
    { id: "1h5", title: "La France et la construction de nouveaux États par la guerre et la diplomatie" },
    { id: "1h6", title: "La mise en œuvre du projet républicain" },
    { id: "1h7", title: "Permanences et mutations de la société française jusqu'en 1914" },
    { id: "1h8", title: "Métropole et colonies" },
    { id: "1h9", title: "La Première Guerre mondiale : un embrasement mondial et ses grandes étapes" },
    { id: "1h10", title: "Les sociétés en guerre : des civils acteurs et victimes de la guerre" },
    { id: "1h11", title: "Sortir de la guerre : la tentative de construction d'un ordre des nations" },
  ],
  "Terminale": [
    { id: "th1", title: "L'impact de la crise de 1929 : déséquilibres économiques et sociaux" },
    { id: "th2", title: "Les régimes totalitaires" },
    { id: "th3", title: "La Seconde Guerre mondiale" },
    { id: "th4", title: "La fin de la Seconde Guerre mondiale et les débuts d'un nouvel ordre mondial" },
    { id: "th5", title: "Une nouvelle donne géopolitique : bipolarisation et émergence du tiers-monde" },
    { id: "th6", title: "La France : une nouvelle place dans le monde" },
    { id: "th7", title: "La modification des grands équilibres économiques et politiques mondiaux" },
    { id: "th8", title: "Un tournant social, politique et culturel : la France de 1974 à 1988" },
    { id: "th9", title: "Nouveaux rapports de puissance et enjeux mondiaux" },
    { id: "th10", title: "La construction européenne entre élargissement et remises en question" },
    { id: "th11", title: "La République française : évolutions de la société et de la politique" },
  ],
};

export const GEO_CURRICULUM = {
  "6ème": [
    { id: "6g1", title: "Les métropoles et leurs habitants" },
    { id: "6g2", title: "La ville de demain" },
    { id: "6g3", title: "Habiter un espace à fortes contraintes naturelles ou de grande biodiversité" },
    { id: "6g4", title: "Habiter un espace de faible densité à vocation agricole" },
    { id: "6g5", title: "Littoral industrialo-portuaire, littoral touristique" },
    { id: "6g6", title: "La répartition de la population mondiale et ses dynamiques" },
    { id: "6g7", title: "La variété des formes d'occupation spatiale dans le monde" },
  ],
  "5ème": [
    { id: "5g1", title: "La croissance démographique et ses effets" },
    { id: "5g2", title: "Répartition de la richesse et de la pauvreté dans le monde" },
    { id: "5g3", title: "L'énergie et l'eau : des ressources à ménager et à mieux utiliser" },
    { id: "5g4", title: "L'alimentation : comment nourrir une humanité en croissance démographique ?" },
    { id: "5g5", title: "Le changement global et ses principaux effets géographiques régionaux" },
    { id: "5g6", title: "Prévenir les risques industriels et technologiques" },
  ],
  "4ème": [
    { id: "4g1", title: "Espaces et paysages de l'urbanisation" },
    { id: "4g2", title: "Des villes inégalement connectées aux réseaux de la mondialisation" },
    { id: "4g3", title: "Un monde de migrants" },
    { id: "4g4", title: "Le tourisme et ses espaces" },
    { id: "4g5", title: "Mers et océans : un monde maritimisé" },
    { id: "4g6", title: "L'adaptation du territoire des États-Unis aux nouvelles conditions de la mondialisation" },
    { id: "4g7", title: "Les dynamiques d'un grand ensemble géographique africain" },
  ],
  "3ème": [
    { id: "3g1", title: "Les aires urbaines, une nouvelle géographie d'une France mondialisée" },
    { id: "3g2", title: "Les espaces productifs et leurs évolutions" },
    { id: "3g3", title: "Les espaces de faible densité et leurs atouts" },
    { id: "3g4", title: "Aménager pour répondre aux inégalités croissantes entre territoires français" },
    { id: "3g5", title: "Les territoires ultramarins français : une problématique spécifique" },
    { id: "3g6", title: "L'Union européenne, un nouveau territoire de référence et d'appartenance" },
    { id: "3g7", title: "La France et l'Europe dans le monde" },
  ],
  "2nde": [
    { id: "2g1", title: "Les sociétés face aux risques" },
    { id: "2g2", title: "Des ressources limitées, à gérer et à renouveler" },
    { id: "2g3", title: "L'environnement, entre exploitation et protection : un enjeu planétaire" },
    { id: "2g4", title: "La dynamique démographique et ses défis" },
    { id: "2g5", title: "Des inégalités de développement" },
    { id: "2g6", title: "La France : dynamiques démographiques et inégalités socio-économiques" },
    { id: "2g7", title: "Les migrations internationales" },
    { id: "2g8", title: "Les mobilités touristiques" },
    { id: "2g9", title: "L'Afrique australe : territoires et sociétés en mutation" },
  ],
  "1ère": [
    { id: "1g1", title: "Des territoires inégalement intégrés dans la mondialisation" },
    { id: "1g2", title: "Coopérations, tensions et régulations aux échelles mondiale, régionale et locale" },
    { id: "1g3", title: "Les espaces de production dans le monde : une diversité croissante" },
    { id: "1g4", title: "Métropolisation, littoralisation des espaces productifs et accroissement des flux" },
    { id: "1g5", title: "La fragmentation des espaces ruraux" },
    { id: "1g6", title: "Affirmation des fonctions non agricoles et conflits d'usage" },
    { id: "1g7", title: "La Chine : des recompositions spatiales multiples" },
  ],
  "Terminale": [
    { id: "tg1", title: "Mers et océans : vecteurs essentiels de la mondialisation" },
    { id: "tg2", title: "Mers et océans : entre appropriation, protection et liberté de circulation" },
    { id: "tg3", title: "Des territoires inégalement intégrés dans la mondialisation" },
    { id: "tg4", title: "Coopérations, tensions et régulations dans la mondialisation" },
    { id: "tg5", title: "L'Union européenne, un espace de coopération et d'intégration" },
    { id: "tg6", title: "L'Union européenne, entre intégration et tensions" },
    { id: "tg7", title: "La France, une puissance européenne et mondiale" },
    { id: "tg8", title: "Des territoires français inégalement intégrés à la mondialisation" },
  ],
};

export const ALL_LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

const HG_LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "Terminale" };

function norm(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[()]/g, "").trim();
}
function findStatic(title, list) {
  const t = norm(title);
  return list.find(c => { const ct = norm(c.title); return ct === t || ct.includes(t) || t.includes(ct); });
}

// Strictly level-filtered Histoire-Géo chapters (official curriculum only).
// Merges curated game data (events, definitions, stickers) when a static chapter matches the title.
export function getHistGeoChapters(level) {
  const key = HG_LEVEL_MAP[level] || "3ème";
  const hist = HISTORY_CURRICULUM[key] || [];
  const geo = GEO_CURRICULUM[key] || [];
  return [
    ...hist.map(c => {
      const s = findStatic(c.title, HISTORY_CHAPTERS);
      return { id: c.id, title: c.title, emoji: "📜", topics: [c.title], events: s?.events, definitions: s?.definitions };
    }),
    ...geo.map(c => {
      const s = findStatic(c.title, GEO_CHAPTERS);
      return { id: c.id, title: c.title, emoji: "🗺️", topics: [c.title], stickers: s?.stickers, mapType: s?.mapType, mapLabel: s?.mapLabel };
    }),
  ];
}