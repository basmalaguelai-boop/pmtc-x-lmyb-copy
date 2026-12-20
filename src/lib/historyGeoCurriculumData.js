// Programmes officiels d'Histoire et de Géographie par niveau (Éducation nationale)

import { HISTORY_CHAPTERS, GEO_CHAPTERS } from "@/lib/historyGeoData";

export const HISTORY_CURRICULUM = {
  "6ème": [
    { id: "6h1", title: "La longue histoire de l'humanité" },
    { id: "6h2", title: "Récits fondateurs, croyances et citoyenneté dans l'Antiquité" },
    { id: "6h3", title: "L'empire romain dans le monde antique" },
  ],
  "5ème": [
    { id: "5h1", title: "Byzance et l'Europe chrétienne" },
    { id: "5h2", title: "L'Islam : débuts, expansion et rayonnement" },
    { id: "5h3", title: "Sociétés et cultures de l'Europe médiévale" },
    { id: "5h4", title: "Sociétés africaines du XIIe au XVIe siècle" },
    { id: "5h5", title: "La Chine des Song à l'arrivée des Européens" },
    { id: "5h6", title: "L'Europe à la rencontre du monde" },
  ],
  "4ème": [
    { id: "4h1", title: "Le XVIIIe siècle : expansions, Lumières et révolutions" },
    { id: "4h2", title: "La Révolution française et l'Empire" },
    { id: "4h3", title: "L'Europe et le monde au XIXe siècle" },
    { id: "4h4", title: "Société, culture et politique dans la France industrielle" },
  ],
  "3ème": [
    { id: "3h1", title: "La Première Guerre mondiale (1914-1918)" },
    { id: "3h2", title: "Régimes totalitaires dans l'entre-deux-guerres" },
    { id: "3h3", title: "La Seconde Guerre mondiale (1939-1945)" },
    { id: "3h4", title: "Le monde depuis 1945" },
    { id: "3h5", title: "La décolonisation et les nouveaux États" },
  ],
  "2nde": [
    { id: "2h1", title: "La Méditerranée médiévale (XIIe-XIIIe siècles)" },
    { id: "2h2", title: "Renaissance, humanisme et réformes religieuses" },
    { id: "2h3", title: "Les révolutions et l'Europe (fin XVIIIe - XIXe)" },
    { id: "2h4", title: "L'industrialisation et ses conséquences" },
  ],
  "1ère": [
    { id: "1h1", title: "L'Europe et la Première Guerre mondiale" },
    { id: "1h2", title: "Régimes totalitaires et Seconde Guerre mondiale" },
    { id: "1h3", title: "Le monde après 1945 : guerres, décolonisation, monde contemporain" },
  ],
  "Terminale": [
    { id: "th1", title: "De la crise à la guerre (1929-1945)" },
    { id: "th2", title: "Le monde depuis 1945" },
    { id: "th3", title: "Histoire et mémoires" },
  ],
};

export const GEO_CURRICULUM = {
  "6ème": [
    { id: "6g1", title: "La Terre, planète habitée" },
    { id: "6g2", title: "Répartition de la population mondiale" },
    { id: "6g3", title: "Les littoraux, espaces attractifs" },
    { id: "6g4", title: "Habiter les espaces à fortes contraintes" },
    { id: "6g5", title: "Habiter un espace rural" },
  ],
  "5ème": [
    { id: "5g1", title: "La question des ressources" },
    { id: "5g2", title: "Les climats et la répartition de la population" },
    { id: "5g3", title: "Les sociétés face aux risques" },
    { id: "5g4", title: "L'océan et la mondialisation" },
    { id: "5g5", title: "Les migrations" },
  ],
  "4ème": [
    { id: "4g1", title: "Urbanisation et développement" },
    { id: "4g2", title: "Les migrations et leurs effets" },
    { id: "4g3", title: "Les inégalités de développement" },
    { id: "4g4", title: "La mondialisation et ses territoires" },
  ],
  "3ème": [
    { id: "3g1", title: "La mondialisation" },
    { id: "3g2", title: "Dynamiques de localisation des activités" },
    { id: "3g3", title: "L'Union européenne" },
    { id: "3g4", title: "La France et ses territoires" },
  ],
  "2nde": [
    { id: "2g1", title: "Les sociétés face aux risques" },
    { id: "2g2", title: "Environnement et développement" },
    { id: "2g3", title: "Géopolitique du monde contemporain" },
  ],
  "1ère": [
    { id: "1g1", title: "Métropolisation et environnement" },
    { id: "1g2", title: "La France : territoires et aménagement" },
    { id: "1g3", title: "L'Union européenne dans le monde" },
  ],
  "Terminale": [
    { id: "tg1", title: "Mers et océans" },
    { id: "tg2", title: "L'enjeu de la connaissance" },
    { id: "tg3", title: "L'environnement, entre naturalité et artificialité" },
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