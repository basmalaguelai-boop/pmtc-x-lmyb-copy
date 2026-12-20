// Référentiels officiels — chargés progressivement, avec leur source et leur date
// d'application. On ne stocke QUE le socle (grands domaines / thèmes) : le détail
// des attendus n'est pas chargé, donc `verified` reste false et l'agent ne doit
// jamais présenter un programme comme complet.

export type ProgramSource = {
  label: string;
  bulletin: string;
  application: string;
};

export type ProgramFrame = {
  scope: "matiere" | "tronc_commun" | "specialite" | "option";
  label: string;
  // socle_charge = les domaines/thèmes sont ici ; a_ajouter = rien n'est chargé
  status: "socle_charge" | "a_ajouter";
  themes: string[];
  source: ProgramSource;
  verified: false;
};

const SOURCE_CYCLE_4: ProgramSource = {
  label: "Programme du cycle 4 (5e, 4e, 3e)",
  bulletin: "BOEN n°31 du 30 juillet 2020",
  application: "Applicable depuis la rentrée 2020",
};

const SOURCE_TERMINALE: ProgramSource = {
  label: "Programmes de terminale générale (tronc commun, spécialités, options)",
  bulletin: "BO spécial n°8 du 25 juillet 2019",
  application: "Applicable depuis la rentrée 2020",
};

// ── Troisième (cycle 4) ──────────────────────────────────────────────────────
const CYCLE_4: Record<string, string[]> = {
  Mathématiques: [
    "Nombres et calculs",
    "Organisation et gestion de données, fonctions",
    "Grandeurs et mesures",
    "Espace et géométrie",
    "Algorithmique et programmation",
  ],
  "Physique-Chimie": [
    "Organisation et transformations de la matière",
    "Mouvement et interactions",
    "L'énergie : conversions et transferts",
    "Ondes et signaux",
  ],
  SVT: [
    "La planète Terre, l'environnement et l'action humaine",
    "Le corps humain et la santé",
    "Le vivant et son évolution",
  ],
  Français: [
    "Langage oral",
    "Lecture et compréhension de l'écrit et de l'image",
    "Écriture",
    "Étude de la langue",
  ],
  "Histoire-Géographie": [
    "Histoire : la Troisième République, les deux guerres mondiales, le monde depuis 1945",
    "Géographie : dynamiques territoriales de la France, aménagement des territoires",
  ],
  EMC: ["Le citoyen, la République, la démocratie"],
};

// ── Terminale générale ───────────────────────────────────────────────────────
const TERMINALE_TRONC_COMMUN: Record<string, string[]> = {
  Philosophie: [
    "Notions au programme : l'art, le bonheur, la conscience, le devoir, l'État, l'inconscient, la justice, la liberté, la nature, la raison, la religion, la science, la technique, le temps, le travail, la vérité",
  ],
  "Histoire-Géographie": [
    "Histoire : fragments d'une histoire politique, sociale et culturelle du monde depuis 1945",
    "Géographie : dynamiques et recompositions des territoires français et européens",
  ],
  "Enseignement moral et civique": ["La démocratie, les institutions et la citoyenneté"],
  "Langues vivantes": ["Niveau visé B2 dans les activités langagières du CECRL"],
};

const TERMINALE_SPECIALITES: Record<string, string[]> = {
  Mathématiques: [
    "Analyse : suites, limites, dérivation, primitives et intégrales",
    "Fonctions logarithme, exponentielle, trigonométrie",
    "Équations différentielles",
    "Combinatoire et dénombrement",
    "Géométrie dans l'espace",
    "Probabilités conditionnelles et variables aléatoires",
  ],
  "Physique-Chimie": [
    "Constitution et transformations de la matière",
    "Évolution spontanée des systèmes chimiques",
    "Chimie organique",
    "Mouvement et interactions",
    "L'énergie : conversions et transferts",
    "Ondes et signaux",
  ],
  SVT: [
    "Génétique et évolution",
    "À la recherche du passé géologique de notre planète",
    "De la plante sauvage à la plante domestiquée",
    "Les climats de la Terre : comprendre le passé pour agir aujourd'hui et demain",
    "Corps humain et santé : comportements, mouvement et système nerveux",
  ],
  "Sciences économiques et sociales": [
    "Science économique",
    "Sociologie et science politique",
    "Regards croisés",
  ],
  "Histoire-Géographie, Géopolitique et Sciences politiques": [
    "Comprendre un régime politique : la démocratie",
    "Analyser les dynamiques des puissances internationales",
    "Étudier les divisions politiques du monde : les frontières",
    "S'informer : un regard critique sur les sources et modes de communication",
  ],
  "Humanités, Littérature et Philosophie": [
    "La recherche de soi",
    "L'interprétation : la création et le rapport aux arts",
    "L'humain et ses limites",
  ],
};

const TERMINALE_OPTIONS: Record<string, string[]> = {
  "Mathématiques complémentaires": [
    "Approfondissement de l'analyse et des probabilités pour les élèves qui gardent les mathématiques comme outil",
  ],
  "Mathématiques expertes": [
    "Approfondissement de l'algèbre, de l'arithmétique et des nombres complexes",
  ],
};

// Matières de terminale dont le contenu n'est PAS encore chargé dans l'application.
const TERMINALE_A_AJOUTER = [
  "Langues, littératures et cultures étrangères (LLCER)",
  "Numérique et sciences informatiques (NSI)",
  "Sciences de l'ingénieur (SI)",
  "Arts plastiques / Histoire des arts / Musique",
  "Bio-écologie (voie technologique)",
];

const norm = (v: unknown) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const isThird = (level: string) => /(^|[^0-9])3e?($|[^0-9])|troisieme/.test(norm(level));
const isTerminale = (level: string) => /terminale|grade 12|12th/.test(norm(level));

function matchKey(list: string[], wanted: string): string | null {
  const w = norm(wanted);
  if (!w) return null;
  const exact = list.find((k) => norm(k) === w);
  if (exact) return exact;
  return (
    list.find((k) => {
      const kn = norm(k);
      return w.includes(kn) || kn.includes(w);
    }) || null
  );
}

export type ProgramContextInput = {
  level?: string;
  schoolSystem?: string;
  subject?: string;
  track?: string;
  specialties?: string[];
  options?: string[];
};

export type ProgramContext = {
  available: boolean;
  level: string;
  school_system: string;
  frames: ProgramFrame[];
  coverage: { loaded: string[]; to_add: string[] };
  program_verified: false;
  note: string;
};

/**
 * Construit le cadre de programme applicable au niveau, à la voie et aux
 * spécialités de l'élève, restreint à la matière de la séance.
 */
export function buildProgramContext(input: ProgramContextInput): ProgramContext {
  const level = String(input.level || "");
  const subject = String(input.subject || "");
  const specialties = (input.specialties || []).map(String);
  const options = (input.options || []).map(String);
  const frames: ProgramFrame[] = [];

  if (isThird(level)) {
    const key = matchKey(Object.keys(CYCLE_4), subject);
    if (key) {
      frames.push({
        scope: "matiere",
        label: key,
        status: "socle_charge",
        themes: CYCLE_4[key],
        source: SOURCE_CYCLE_4,
        verified: false,
      });
    }
  } else if (isTerminale(level)) {
    const tcKey = matchKey(Object.keys(TERMINALE_TRONC_COMMUN), subject);
    if (tcKey) {
      frames.push({
        scope: "tronc_commun",
        label: tcKey,
        status: "socle_charge",
        themes: TERMINALE_TRONC_COMMUN[tcKey],
        source: SOURCE_TERMINALE,
        verified: false,
      });
    }

    // Spécialité suivie par l'élève (ou matière saisie si aucune spécialité déclarée).
    const declared = specialties.length ? specialties : [subject];
    for (const sp of declared) {
      const spKey = matchKey(Object.keys(TERMINALE_SPECIALITES), sp);
      if (!spKey) continue;
      // L'élève peut nommer la matière partiellement (« Chimie » pour
      // « Physique-Chimie ») : la comparaison va dans les deux sens.
      const inSubject =
        !subject ||
        norm(subject) === norm(spKey) ||
        norm(subject).includes(norm(spKey)) ||
        norm(spKey).includes(norm(subject));
      if (!inSubject && subject) continue;
      frames.push({
        scope: "specialite",
        label: spKey,
        status: "socle_charge",
        themes: TERMINALE_SPECIALITES[spKey],
        source: SOURCE_TERMINALE,
        verified: false,
      });
    }

    for (const op of options) {
      const opKey = matchKey(Object.keys(TERMINALE_OPTIONS), op);
      if (opKey) {
        frames.push({
          scope: "option",
          label: opKey,
          status: "socle_charge",
          themes: TERMINALE_OPTIONS[opKey],
          source: SOURCE_TERMINALE,
          verified: false,
        });
      }
    }
  }

  const loaded = frames.map((f) => f.label);
  const toAdd = isTerminale(level)
    ? TERMINALE_A_AJOUTER.filter((s) => !loaded.some((l) => norm(l) === norm(s)))
    : [];

  const note = frames.length
    ? "Seuls les grands domaines du référentiel sont chargés : le détail des attendus, des compétences et des exemples n'est pas disponible. Ne jamais annoncer une couverture complète du programme."
    : "Aucun référentiel officiel n'est chargé pour cette classe ou cette matière : s'appuyer sur le cours fourni et dire précisément ce qui manque.";

  return {
    available: frames.length > 0,
    level,
    school_system: String(input.schoolSystem || "french"),
    frames,
    coverage: { loaded, to_add: toAdd },
    program_verified: false,
    note,
  };
}