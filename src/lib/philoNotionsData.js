// ── Données Philosophie Terminale — 17 notions officielles du programme ──
// Structurées en 4 champs (sujets, culture, raison & réel, morale).
// Chaque notion possède des relatedNotions pour alimenter l'Intertwine System.

export const PHILO_NOTIONS = [
  // ── Champ 1 — Les sujets ──
  { id: "conscience", label: "La conscience", champ: "sujets", emoji: "🧠",
    relatedNotions: ["L'inconscient", "Autrui", "La perception", "La liberté"] },
  { id: "inconscient", label: "L'inconscient", champ: "sujets", emoji: "🌑",
    relatedNotions: ["La conscience", "Le désir", "Autrui", "La vérité"] },
  { id: "autrui", label: "Autrui", champ: "sujets", emoji: "👥",
    relatedNotions: ["Le désir", "La conscience", "Le langage", "La justice et le droit"] },
  { id: "desir", label: "Le désir", champ: "sujets", emoji: "🔥",
    relatedNotions: ["L'inconscient", "Autrui", "Le bonheur", "La liberté"] },
  { id: "perception", label: "La perception", champ: "sujets", emoji: "👁️",
    relatedNotions: ["La conscience", "La vérité", "La raison", "L'art"] },

  // ── Champ 2 — La culture ──
  { id: "langage", label: "Le langage", champ: "culture", emoji: "💬",
    relatedNotions: ["L'art", "Autrui", "La vérité", "La raison"] },
  { id: "art", label: "L'art", champ: "culture", emoji: "🎨",
    relatedNotions: ["Le langage", "La vérité", "La perception", "La religion"] },
  { id: "religion", label: "La religion", champ: "culture", emoji: "⛪",
    relatedNotions: ["L'art", "Le bonheur", "La vérité", "Le devoir"] },
  { id: "travail", label: "Le travail", champ: "culture", emoji: "🔨",
    relatedNotions: ["La liberté", "La justice et le droit", "Le bonheur", "La raison"] },

  // ── Champ 3 — La raison et le réel ──
  { id: "raison", label: "La raison", champ: "raison_reel", emoji: "💡",
    relatedNotions: ["La démonstration", "La vérité", "La perception", "Le langage"] },
  { id: "verite", label: "La vérité", champ: "raison_reel", emoji: "✨",
    relatedNotions: ["La raison", "La démonstration", "La perception", "L'art"] },
  { id: "demonstration", label: "La démonstration", champ: "raison_reel", emoji: "📐",
    relatedNotions: ["La raison", "La vérité", "Le vivant", "La perception"] },
  { id: "vivant", label: "Le vivant", champ: "raison_reel", emoji: "🌱",
    relatedNotions: ["La raison", "La vérité", "La perception", "La conscience"] },

  // ── Champ 4 — La morale ──
  { id: "liberte", label: "La liberté", champ: "morale", emoji: "🕊️",
    relatedNotions: ["Le devoir", "La conscience", "Le bonheur", "La justice et le droit"] },
  { id: "devoir", label: "Le devoir", champ: "morale", emoji: "⚖️",
    relatedNotions: ["La liberté", "Le bonheur", "La justice et le droit", "La conscience"] },
  { id: "bonheur", label: "Le bonheur", champ: "morale", emoji: "😊",
    relatedNotions: ["Le désir", "La liberté", "Le devoir", "La religion"] },
  { id: "justice", label: "La justice et le droit", champ: "morale", emoji: "🏛️",
    relatedNotions: ["La liberté", "Le devoir", "Le travail", "Autrui"] },
];

export const PHILO_CHAMPS = {
  sujets: { name: "Champ 1 — Les sujets", color: "#8B5CF6", emoji: "🧠" },
  culture: { name: "Champ 2 — La culture", color: "#EC4899", emoji: "🎭" },
  raison_reel: { name: "Champ 3 — La raison et le réel", color: "#3B82F6", emoji: "💡" },
  morale: { name: "Champ 4 — La morale", color: "#10B981", emoji: "⚖️" },
};

// ── Arborescence curriculum pour MatiereTreeExplorer ──
export const PHILO_CURRICULUM = {
  Terminale: {
    subParts: Object.entries(PHILO_CHAMPS).map(([champId, champ]) => ({
      name: champ.name,
      color: champ.color,
      isMethod: false,
      items: PHILO_NOTIONS.filter((n) => n.champ === champId).map((n) => ({
        label: n.label,
        module: "philo-notion",
        subject: "Philosophie",
      })),
    })),
  },
};

// ── Lookup : trouver les relatedNotions d'une notion par son label ──
export function getRelatedNotions(label) {
  const notion = PHILO_NOTIONS.find((n) => n.label === label);
  return notion?.relatedNotions || [];
}

// ── Bridge explanations statiques (fallback quand l'IA n'en génère pas) ──
// Clé format: "NotionA|NotionB" (trié alphabétiquement pour dédupliquer)
const BRIDGE_EXPLANATIONS = {
  "Le bonheur|Le devoir": "Le bonheur individuel peut entrer en conflit avec le devoir moral : faut-il sacrifier son propre bonheur pour accomplir ce qui est juste ? Kant répond que le devoir prime, l'épicurisme inverse.",
  "Le bonheur|Le désir": "Le désir est-il la voie du bonheur ou son obstacle ? Schopenhauer voit dans le désir une souffrance perpétuelle, tandis qu'Épicure identifie bonheur et satisfaction des désirs naturels.",
  "Le bonheur|La liberté": "Sommes-nous plus heureux libres ou la liberté nous condamne-t-elle à l'angoisse ? Sartre affirme que l'homme est condamné à être libre, ce qui complique la quête du bonheur.",
  "Le bonheur|La religion": "La religion promet-elle un bonheur inaccessible sur terre ? Le bonheur chrétien diffère radicalement du bonheur philosophique antique.",
  "La conscience|L'inconscient": "La conscience est-elle maîtresse d'elle-même ? Freud révèle que l'inconscient gouverne bien des actes que la croyait libres.",
  "La conscience|Autrui": "La conscience de soi passe-t-elle par autrui ? Hegel montre que la conscience se reconnaît par le regard de l'autre.",
  "La conscience|La liberté": "La conscience est-elle la condition de la liberté ? Sans conscience de soi, peut-on être libre ?",
  "La conscience|La perception": "La perception est-elle un accès fiable au monde ? La conscience peut-elle être trompée par ses propres perceptions ?",
  "L'inconscient|Le désir": "Le désir est-il conscient ? L'inconscient freudien montre que nos désirs nous échappent partiellement.",
  "L'inconscient|Autrui": "L'inconscient joue-t-il un rôle dans nos relations à autrui ? Le transfert psychanalytique le suggère.",
  "L'inconscient|La vérité": "Peut-on connaître la vérité sur soi-même si l'inconscient nous échappe ?",
  "Autrui|Le désir": "Désire-t-on autrui ou désire-t-on ce qu'autrui désire ? Girard théorise le désir mimétique.",
  "Autrui|Le langage": "Le langage est-il le médium de la relation à autrui ? Sans langage, y a-t-il une rencontre authentique ?",
  "Autrui|La justice et le droit": "La justice est-elle fondée sur la reconnaissance d'autrui ? Le droit protège autrui comme personne.",
  "Le désir|La liberté": "Le désir entrave-t-il la liberté ou en est-il l'expression ? Spinoza dit que le désir est l'essence de l'homme.",
  "La perception|La vérité": "La perception donne-t-elle accès à la vérité ? Les illusions perceptives montrent ses limites.",
  "La perception|La raison": "La raison corrige-t-elle les erreurs de la perception ? La perception sensible est-elle subordonnée à la raison ?",
  "La perception|L'art": "L'art transforme-t-il notre perception du monde ? L'artiste nous apprend à voir autrement.",
  "Le langage|L'art": "Le langage et l'art sont-ils deux modes d'expression de la pensée ? L'art dit-il ce que le langage ne peut pas ?",
  "Le langage|La vérité": "Le langage peut-il dire la vérité ? Ou le langage trahit-il toujours la pensée ?",
  "Le langage|La raison": "La raison s'exprime-t-elle par le langage ? Peut-on raisonner sans langage ?",
  "L'art|La vérité": "L'art dit-il la vérité ? Ou l'art est-il mensonge qui nous aide à supporter la vérité ?",
  "L'art|La religion": "L'art et la religion expriment-ils le sacré de manières concurrentes ?",
  "La religion|Le devoir": "Le devoir moral vient-il de Dieu ou de la raison ? L'obéissance religieuse se confond-elle avec le devoir moral ?",
  "Le travail|La liberté": "Le travail libère-t-il l'homme ou l'aliène-t-il ? Marx montre que le travail capitaliste aliène.",
  "Le travail|La justice et le droit": "Le travail fonde-t-il la propriété et la justice ? Locke justifie la propriété par le travail.",
  "Le travail|Le bonheur": "Le travail rend-il heureux ? Ou est-il une malédiction ?",
  "Le travail|La raison": "Le travail est-il l'application de la raison à la nature ? La technique est-elle rationnelle ?",
  "La raison|La démonstration": "La raison se manifeste-t-elle par la démonstration ? Toute vérité rationnelle est-elle démontrable ?",
  "La raison|La vérité": "La raison est-elle le seul chemin vers la vérité ? La vérité est-elle rationnelle ?",
  "La vérité|La démonstration": "Toute vérité est-elle démontrable ? Y a-t-il des vérités indémontrables ?",
  "La démonstration|Le vivant": "Le vivant est-il démontrable ? La biologie est-elle une science démonstrative ?",
  "Le vivant|La raison": "Le vivant est-il rationnel ? Peut-on comprendre la vie par la raison ?",
  "La liberté|Le devoir": "La liberté se réalise-t-elle dans le devoir ou le devoir la limite-t-elle ? Kant dit que l'autonomie c'est obéir à la loi qu'on se donne.",
  "La liberté|La justice et le droit": "La liberté s'arrête-t-elle où commence celle d'autrui ? Le droit garantit la liberté de chacun.",
  "Le devoir|La justice et le droit": "Le devoir moral et le droit juridique coïncident-ils ? Peut-on devoir ce que le droit interdit ?",
  "Le devoir|La conscience": "Le devoir suppose-t-il la conscience morale ? Sans conscience, y a-t-il du devoir ?",
  "La justice et le droit|Le travail": "Le droit du travail protège-t-il la justice sociale ?",
  "La justice et le droit|Autrui": "La justice est-elle la reconnaissance de la dignité d'autrui ?",
};

export function getBridgeExplanation(notionA, notionB) {
  const key = [notionA, notionB].sort().join("|");
  return BRIDGE_EXPLANATIONS[key] || `La tension entre « ${notionA} » et « ${notionB} » est un enjeu philosophique central pour la dissertation : ces deux notions se rencontrent, s'opposent et s'éclairent mutuellement.`;
}