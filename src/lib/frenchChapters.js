// Programmes officiels de Français par niveau (Éducation nationale)
// Cycle 3 (6e) → Cycle 4 (5e/4e/3e) → Lycée (2nde/1ère/Terminale)
// Chaque niveau a ses propres objets d'étude selon les programmes officiels.

// ── Définitions partagées (réutilisées entre niveaux) ──
const ROMAN_DEFS = [
  { term: "Narrateur", definition: "Voix qui raconte l'histoire, peut être personnage ou témoin externe" },
  { term: "Focalisation", definition: "Point de vue depuis lequel l'histoire est racontée (interne, externe, zéro)" },
  { term: "Diégèse", definition: "Univers fictif dans lequel se déroule l'action du récit" },
  { term: "Ellipse narrative", definition: "Saut temporel où un laps de temps est omis dans le récit" },
  { term: "Analepse", definition: "Retour en arrière dans la chronologie de l'histoire (flashback)" },
  { term: "Prolepse", definition: "Anticipation d'un événement futur dans le récit" },
];
const POESIE_DEFS = [
  { term: "Alexandrin", definition: "Vers de douze syllabes, mètre classique de la poésie française" },
  { term: "Enjambement", definition: "Phrase qui déborde sur le vers suivant sans ponctuation" },
  { term: "Allitération", definition: "Répétition de consonnes pour créer un effet sonore" },
  { term: "Assonance", definition: "Répétition de voyelles à la fin de vers ou dans une phrase" },
  { term: "Métaphore", definition: "Figure comparant sans mot de comparaison (comme, tel)" },
  { term: "Synecdoque", definition: "Figure où la partie désigne le tout ou inversement" },
];
const THEATRE_DEFS = [
  { term: "Didascalie", definition: "Indication de mise en scène écrite par l'auteur dans le texte" },
  { term: "Monologue", definition: "Discours d'un personnage seul sur scène se parlant à lui-même" },
  { term: "Tirade", definition: "Long discours d'un personnage adressé aux autres personnages" },
  { term: "Aparté", definition: "Parole prononcée à part, entendue du public mais pas des personnages" },
  { term: "Quiproquo", definition: "Malentendu où les personnages se parlent de choses différentes" },
  { term: "Catharsis", definition: "Purification des émotions du spectateur par la pitié et la terreur" },
];
const ARGUMENTATION_DEFS = [
  { term: "Thèse", definition: "Point de vue défendu par l'auteur dans son texte" },
  { term: "Antithèse", definition: "Point de vue opposé à la thèse, présenté pour le débat" },
  { term: "Synthèse", definition: "Fusion de la thèse et l'antithèse dépassant le débat" },
  { term: "Connecteur logique", definition: "Mot reliant les idées (donc, cependant, en effet)" },
  { term: "Paradoxe", definition: "Affirmation contraire à l'opinion commune mais défendable" },
  { term: "Ironie", definition: "Figure disant le contraire de ce qu'on pense pour critiquer" },
];

const ROMAN_ARGS = [
  { point: "Le roman réaliste reflète la société de son époque", example: "Bel-Ami de Maupassant dépeint l'ascension sociale par la corruption" },
  { point: "Le narrateur peut être peu fiable", example: "Dans Les Faux-Monnayeurs de Gide, la multiplicité des narrateurs brouille la vérité" },
  { point: "Le point de vue interne crée l'empathie du lecteur", example: "L'Étranger de Camus utilise un je-narrateur détaché" },
];
const POESIE_ARGS = [
  { point: "La poésie engage le réel par le langage", example: "Prévert use du quotidien pour subvertir l'ordre établi" },
  { point: "Le rythme du poème renforce son sens", example: "Les allitérations de Baudelaire créent une atmosphère sonore" },
  { point: "La poésie moderne brise les formes classiques", example: "Le vers libre d'Apollinaire libère l'expression" },
];
const THEATRE_ARGS = [
  { point: "Le théâtre est une arme de dénonciation sociale", example: "Le Cid de Corneille questionne le devoir vs l'amour" },
  { point: "La tragédie provoque la catharsis chez le spectateur", example: "Antigone d'Anouilh modernise le mythe grec" },
  { point: "Le théâtre de l'absurde remet en cause le langage", example: "La Cantatrice chauve de Ionesco déstructure la communication" },
];
const ARGUMENTATION_ARGS = [
  { point: "L'argumentation sert à convaincre par la raison", example: "Montesquieu dans Les Lettres persanes critique par l'ironie" },
  { point: "L'apologue est un récit argumentatif", example: "Le loup et l'agneau de La Fontaine dénonce l'injustice" },
  { point: "La réfutation renforce la thèse", example: "Zola dans J'Accuse démontre point par point l'erreur judiciaire" },
];

const ROMAN_CITATIONS = [
  { text: "Un roman est un miroir que l'on promène le long d'un chemin", author: "Stendhal, Le Rouge et le Noir" },
  { text: "La littérature est le seul lieu où la vérité peut être dite", author: "Marguerite Duras" },
];
const POESIE_CITATIONS = [
  { text: "La poésie est l'éternel chant de l'âme humaine", author: "Alphonse de Lamartine" },
  { text: "Toujours travailler, toujours penser, toujours écrire", author: "Charles Baudelaire" },
];
const THEATRE_CITATIONS = [
  { text: "Le théâtre est une tribune", author: "Victor Hugo" },
  { text: "La vie est un songe", author: "Calderón de la Barca" },
];
const ARGUMENTATION_CITATIONS = [
  { text: "Je me révolte, donc nous sommes", author: "Albert Camus" },
  { text: "La raison ne se prouve pas, elle se montre", author: "Jean-Jacques Rousseau" },
];

// ── Curriculum par niveau (programmes officiels) ──
export const FRENCH_CURRICULUM = {
  "6ème": [
    { id: "6f1", title: "Le monstre dans la littérature", emoji: "👹", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "6f2", title: "Récits de création et création poétique", emoji: "✨", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "6f3", title: "Le voyage et l'aventure", emoji: "🗺️", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "6f4", title: "Récits d'initiation", emoji: "📖", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
  ],
  "5ème": [
    { id: "5f1", title: "Le voyage et l'aventure", emoji: "🗺️", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "5f2", title: "Avec autrui : familles, amis, réseaux", emoji: "👥", definitions: ROMAN_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
    { id: "5f3", title: "Imposer sa volonté : héros et héroïnes", emoji: "⚔️", definitions: THEATRE_DEFS, arguments: THEATRE_ARGS, citations: THEATRE_CITATIONS },
    { id: "5f4", title: "L'être humain et la nature", emoji: "🌿", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
  ],
  "4ème": [
    { id: "4f1", title: "Dire l'amour", emoji: "❤️", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "4f2", title: "Individu et société : confrontations", emoji: "⚖️", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
    { id: "4f3", title: "La fiction pour interroger le réel", emoji: "📚", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "4f4", title: "Informer, s'informer, déformer", emoji: "📰", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
  ],
  "3ème": [
    { id: "3f1", title: "Se raconter, se représenter (autobiographie)", emoji: "✍️", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "3f2", title: "Dénoncer les travers de la société", emoji: "📢", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
    { id: "3f3", title: "Visions poétiques du monde", emoji: "🌙", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "3f4", title: "Agir dans la cité : individu et pouvoir", emoji: "🏛️", definitions: THEATRE_DEFS, arguments: THEATRE_ARGS, citations: THEATRE_CITATIONS },
  ],
  "2nde": [
    { id: "2f1", title: "Le roman et le récit", emoji: "📖", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "2f2", title: "La poésie", emoji: "✨", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "2f3", title: "Le théâtre", emoji: "🎭", definitions: THEATRE_DEFS, arguments: THEATRE_ARGS, citations: THEATRE_CITATIONS },
    { id: "2f4", title: "La littérature d'idées", emoji: "💡", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
  ],
  "1ère": [
    { id: "1f1", title: "La littérature d'idées", emoji: "💡", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
    { id: "1f2", title: "Le roman", emoji: "📖", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "1f3", title: "La poésie", emoji: "✨", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "1f4", title: "Le théâtre", emoji: "🎭", definitions: THEATRE_DEFS, arguments: THEATRE_ARGS, citations: THEATRE_CITATIONS },
  ],
  "Terminale": [
    { id: "tf1", title: "Le roman", emoji: "📖", definitions: ROMAN_DEFS, arguments: ROMAN_ARGS, citations: ROMAN_CITATIONS },
    { id: "tf2", title: "La poésie", emoji: "✨", definitions: POESIE_DEFS, arguments: POESIE_ARGS, citations: POESIE_CITATIONS },
    { id: "tf3", title: "Le théâtre", emoji: "🎭", definitions: THEATRE_DEFS, arguments: THEATRE_ARGS, citations: THEATRE_CITATIONS },
    { id: "tf4", title: "La littérature d'idées", emoji: "💡", definitions: ARGUMENTATION_DEFS, arguments: ARGUMENTATION_ARGS, citations: ARGUMENTATION_CITATIONS },
  ],
};

const FR_LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "Terminale" };

export function getFrenchChapters(level) {
  const key = FR_LEVEL_MAP[level] || "3ème";
  return (FRENCH_CURRICULUM[key] || FRENCH_CURRICULUM["3ème"]).map(c => ({
    ...c,
    topics: [c.title],
  }));
}

// Backward compatibility — flat list (3ème par défaut)
export const FRENCH_CHAPTERS = FRENCH_CURRICULUM["3ème"];