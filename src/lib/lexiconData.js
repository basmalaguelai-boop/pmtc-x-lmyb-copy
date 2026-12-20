// Lexique littéraire — vocabulaire par objet d'étude + connecteurs logiques

export const VOCAB_BY_OBJET = [
  {
    objet: "Dénoncer les travers de la société",
    level: "3ème",
    color: "#F59E0B",
    words: [
      { word: "Satire", definition: "Texte ou discours qui critique les défauts et les vices d'une société ou d'un individu par l'humour, la moquerie ou l'exagération.", themes: ["Critique", "Humour", "Société"], linkedBookId: "la-parure" },
      { word: "Pamphlet", definition: "Texte court, violent et engagé qui dénonce une injustice ou attaque un adversaire avec force.", themes: ["Engagement", "Polémique", "Critique"], linkedBookId: "dernier-jour-condamne" },
      { word: "Allégorie", definition: "Figure de style qui représente une idée abstraite par une image ou un personnage concret (ex: la Justice représentée par une femme aveugle).", themes: ["Figure de style", "Symbolisme"] },
      { word: "Subversif", definition: "Qui vise à renverser l'ordre établi, à contester les normes et les pouvoirs en place.", themes: ["Contestation", "Pouvoir", "Révolte"], linkedBookId: "dernier-jour-condamne" },
      { word: "Ironie tragique", definition: "Procédé par lequel le lecteur sait quelque chose que le personnage ignore, créant un contraste cruel entre l'illusion du personnage et la réalité.", themes: ["Ironie", "Destin", "Illusion"], linkedBookId: "la-parure" },
      { word: "Réquisitoire", definition: "Discours ou texte qui accuse et dénonce avec force, visant à faire condamner quelqu'un ou quelque chose.", themes: ["Engagement", "Justice", "Accusation"], linkedBookId: "dernier-jour-condamne" },
    ],
  },
  {
    objet: "Se raconter, se représenter",
    level: "3ème",
    color: "#3B82F6",
    words: [
      { word: "Autobiographie", definition: "Récit dans lequel l'auteur raconte sa propre vie, à la première personne, avec rétrospection et sincérité.", themes: ["Mémoire", "Identité", "Intime"], linkedBookId: "enfant-noir" },
      { word: "Roman initiatique", definition: "Récit qui suit la formation et l'évolution d'un personnage de l'enfance à l'âge adulte, marqué par des étapes decisives.", themes: ["Formation", "Croissance", "Apprentissage"], linkedBookId: "enfant-noir" },
      { word: "Nostalgie", definition: "Sentiment de regret et d'attachement mélancolique envers un passé révolu, souvent idéalisé.", themes: ["Mémoire", "Regret", "Passé"], linkedBookId: "enfant-noir" },
      { word: "Pacte autobiographique", definition: "Engagement implicite ou explicite de l'auteur à dire la vérité sur sa vie, créant un rapport de confiance avec le lecteur.", themes: ["Sincérité", "Vérité", "Pacte"] },
      { word: "Double culture", definition: "Appartenance simultanée à deux cultures, créant une tension entre traditions et modernité, entre ici et ailleurs.", themes: ["Identité", "Tension", "Culture"], linkedBookId: "enfant-noir" },
    ],
  },
  {
    objet: "Le roman et le récit du XVIIIe au XXIe siècle",
    level: "2nde",
    color: "#8B5CF6",
    words: [
      { word: "Roman réaliste", definition: "Roman qui représente fidèlement la société de son époque, avec des personnages ordinaires et des lieux crédibles.", themes: ["Réalisme", "Société", "Documentation"], linkedBookId: "bel-ami" },
      { word: "Arrivisme", definition: "Ambition effrénée de parvenir socialement par tous les moyens, y compris la manipulation et la ruse.", themes: ["Ambition", "Société", "Cynisme"], linkedBookId: "bel-ami" },
      { word: "Anti-héros", definition: "Personnage principal qui ne possède pas les qualités morales du héros traditionnel : cynique, amoral ou égoïste.", themes: ["Personnage", "Morale", "Société"], linkedBookId: "bel-ami" },
      { word: "Naturalisme", definition: "Mouvement littéraire d'inspiration scientifique qui explique le comportement humain par l'hérédité et le milieu social.", themes: ["Science", "Déterminisme", "Société"], linkedBookId: "bel-ami" },
      { word: "Tragédie moderne", definition: "Pièce qui met en scène un héros confronté à un destin inéluctable, dans un langage et un contexte contemporains.", themes: ["Théâtre", "Destin", "Modernité"], linkedBookId: "antigone" },
      { word: "Héros tragique", definition: "Personnage qui refuse de compromettre son idéal, même au prix de sa mort. Son refus est absolu et sa perte inéluctable.", themes: ["Idéal", "Destin", "Refus"], linkedBookId: "antigone" },
    ],
  },
  {
    objet: "La littérature d'idées et la presse du XIXe au XXIe siècle",
    level: "2nde",
    color: "#EC4899",
    words: [
      { word: "Conte philosophique", definition: "Récit court et fictif qui, sous l'apparence d'un conte, transmet une réflexion philosophique ou critique.", themes: ["Philosophie", "Fiction", "Critique"], linkedBookId: "candide" },
      { word: "Ironie voltairienne", definition: "Procédé qui consiste à dire le contraire de ce que l'on pense, souvent avec humour, pour mieux ridiculiser l'adversaire.", themes: ["Ironie", "Humour", "Critique"], linkedBookId: "candide" },
      { word: "Utopie", definition: "Récit qui décrit une société idéale, parfaite, servant de contre-modèle critique à la société réelle.", themes: ["Idéal", "Société", "Critique"], linkedBookId: "candide" },
      { word: "Optimisme leibnizien", definition: "Philosophie selon laquelle « tout est pour le mieux dans le meilleur des mondes possibles », souvent ridiculisée par Voltaire.", themes: ["Philosophie", "Optimisme", "Critique"], linkedBookId: "candide" },
    ],
  },
  {
    objet: "Le roman et le récit du Moyen Âge au XXIe siècle",
    level: "1ère",
    color: "#14B8A6",
    words: [
      { word: "Roman psychologique", definition: "Roman centré sur l'analyse intérieure des personnages et de leurs sentiments, explorant les nuances de la conscience.", themes: ["Psychologie", "Intériorité", "Analyse"], linkedBookId: "princesse-de-cleves" },
      { word: "Vertu", definition: "Conduite morale droite, fidélité au devoir. La vertu guide les actions du personnage face aux tentations.", themes: ["Morale", "Devoir", "Conscience"], linkedBookId: "princesse-de-cleves" },
      { word: "Christ de la paternité", definition: "Expression de Balzac désignant un père qui se sacrifie totalement pour ses enfants, comme le Christ pour l'humanité.", themes: ["Sacrifice", "Pathétique", "Paternité"], linkedBookId: "pere-goriot" },
      { word: "Initiation", definition: "Parcours d'apprentissage d'un personnage qui découvre les rouages du monde et passe de la naïveté à la lucidité.", themes: ["Apprentissage", "Évolution", "Lucidité"], linkedBookId: "pere-goriot" },
      { word: "Réquisitoire colonial", definition: "Texte qui dénonce les injustices du système colonial et l'exploitation des colons par l'administration.", themes: ["Colonialisme", "Justice", "Dénonciation"], linkedBookId: "barrage-pacifique" },
      { word: "Allégorie", definition: "Figure où un élément concret représente une idée plus large (ex: le barrage vaincu = la lutte vaine de l'homme).", themes: ["Symbolisme", "Métaphore", "Idée"], linkedBookId: "barrage-pacifique" },
    ],
  },
];

export const CONNECTOR_BOOSTER = [
  {
    category: "Addition",
    emoji: "➕",
    color: "#10B981",
    connectors: [
      { word: "En outre", example: "En outre, l'auteur recourt à l'ironie pour renforcer sa critique." },
      { word: "Qui plus est", example: "Qui plus est, le dénouement révèle la vanité du personnage." },
      { word: "De surcroît", example: "De surcroît, la nouvelle s'inscrit dans le mouvement réaliste." },
      { word: "Par ailleurs", example: "Par ailleurs, le bijou occupe une fonction symbolique centrale." },
      { word: "Enfin", example: "Enfin, la chute rétroactive change le sens du récit entier." },
    ],
  },
  {
    category: "Opposition",
    emoji: "⚔️",
    color: "#EF4444",
    connectors: [
      { word: "Nonobstant", example: "Nonobstant ce succès apparent, la chute s'annonce tragique." },
      { word: "Néanmoins", example: "Néanmoins, le personnage refuse d'avouer la vérité." },
      { word: "En revanche", example: "En revanche, M. Loisel accepte silencieusement la dette." },
      { word: "Toutefois", example: "Toutefois, l'ironie tragique opère rétroactivement." },
      { word: "Or", example: "Or, la parure était fausse, comme le révèle le dénouement." },
    ],
  },
  {
    category: "Cause",
    emoji: "🔗",
    color: "#F59E0B",
    connectors: [
      { word: "En effet", example: "En effet, la parure fausse révèle l'absurdité du sacrifice." },
      { word: "Car", example: "Le sacrifice fut vain, car le collier était faux." },
      { word: "Du fait que", example: "Du fait que le bijou était faux, dix ans de misère furent inutiles." },
      { word: "Étant donné que", example: "Étant donné que la parure n'avait aucune valeur, la dette était absurde." },
      { word: "Sous prétexte que", example: "Sous prétexte que la parure était vraie, le couple s'endetta." },
    ],
  },
  {
    category: "Conséquence",
    emoji: "➡️",
    color: "#8B5CF6",
    connectors: [
      { word: "Correlativement", example: "Correlativement, la perte du bijou entraîne la ruine du couple." },
      { word: "Par conséquent", example: "Par conséquent, Mathilde vieillit prématurément." },
      { word: "Dès lors", example: "Dès lors, le couple s'enfonce dans la misère." },
      { word: "De sorte que", example: "La dette fut si lourde de sorte que dix ans furent nécessaires." },
      { word: "Si bien que", example: "Le mensonge s'accumula si bien que la vérité ne fut jamais dite." },
    ],
  },
  {
    category: "Conclusion",
    emoji: "🏁",
    color: "#0EA5E9",
    connectors: [
      { word: "En définitive", example: "En définitive, la nouvelle dénonce la vanité et l'apparence." },
      { word: "Pour conclure", example: "Pour conclure, Maupassant illustre l'ironie cruelle du sort." },
      { word: "En somme", example: "En somme, la parure fausse symbolise l'illusion des apparences." },
      { word: "Finalement", example: "Finalement, la révélation finale condamne la vanité de Mathilde." },
      { word: "En dernier lieu", example: "En dernier lieu, le récit s'inscrit dans une critique sociale." },
    ],
  },
];