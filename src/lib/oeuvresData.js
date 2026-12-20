// Œuvres au programme — Curriculum français (6e → 1re)
// 31 œuvres organisées par niveau et thématique.
// Couvertures extraites directement depuis le PDF officiel (page par page).
// L'entrée Antigone conserve ses données riches (personnages, quiz, timeline…).

const LEVEL_THEMATICS = {
  "6ème": "Monstres, Récits Fondateurs & Contes",
  "5ème": "Voyage, Aventure & Comédie",
  "4ème": "Individu, Société & Nouvelles",
  "3ème": "Se raconter, Dénoncer & Regard Contemporain",
  "2nde": "Roman, Théâtre & Poésie",
  "1ère": "Épreuves Anticipées de Français (Bac)",
  "Terminale": "Philosophie — Œuvres au programme du Bac",
};

export const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

// Couleurs par niveau pour les couvertures de fallback
const LEVEL_COLORS = {
  "6ème": { bg: "#1E3A5F", accent: "#60A5FA", text: "#F0F7FF" },
  "5ème": { bg: "#065F46", accent: "#34D399", text: "#ECFDF5" },
  "4ème": { bg: "#7C2D12", accent: "#FB923C", text: "#FFF7ED" },
  "3ème": { bg: "#831843", accent: "#F472B6", text: "#FDF2F8" },
  "2nde": { bg: "#4C1D95", accent: "#A78BFA", text: "#F5F3FF" },
  "1ère": { bg: "#1E293B", accent: "#94A3B8", text: "#F1F5F9" },
  "Terminale": { bg: "#1E1B4B", accent: "#818CF8", text: "#EEF2FF" },
};

// Mapping exact page du PDF officiel → id de l'œuvre
// Page 1=L'Odyssée, 2=Métamorphoses, 3=Fables, 4=Rififi, 5=18 Contes,
// 6=Vendredi, 7=L'Île au trésor, 8=Roman de Renart, 9=L'Avare, 10=Yvain,
// 11=Fourberies de Scapin, 12=Reborn, 13=Le Cid, 14=Le Sagouin, 15=Le Veston,
// 16=Les Misérables, 17=Au Bonheur des Dames, 18=Antigone, 19=Panorama, 20=Un Secret,
// 21=J'Accuse, 22=Thérèse Raquin, 23=Ronsard, 24=Andromaque, 25=Eldorado,
// 26=Manon Lescaut, 27=La Peau de chagrin, 28=Droits de la femme, 29=Cahier de Douai,
// 30=Lettres d'une Péruvienne, 31=On ne badine pas avec l'amour
export const PDF_PAGE_MAP = {
  "odyssee":          1,
  "metamorphoses":    2,
  "fables":           3,
  "rifi":             4,
  "contes-naissance": 5,
  "vendredi":         6,
  "ile-tresor":       7,
  "renart":           8,
  "avare":            9,
  "yvain":            10,
  "scapin":           11,
  "reborn":           12,
  "cid":              13,
  "sagouin":          14,
  "veston":           15,
  "bonheur-dames":    17,
  "antigone":         18,
  "panorama":         19,
  "un-secret":        20,
  "jaccuse":          21,
  "therese-raquin":   22,
  "ronsard":          23,
  "andromaque":       24,
  "eldorado":         25,
  "manon-lescaut":    26,
  "peau-chagrin":     27,
  "droits-femme":     28,
  "rimbaud":          29,
  "peruvienne":       30,
  "badine":           31,
};

function w(id, title, author, year, level, genre, isbn, summary, keyThemes) {
  return {
    id, title, author, year, level,
    thematic: LEVEL_THEMATICS[level],
    genre,
    pdfPage: PDF_PAGE_MAP[id] || null,
    coverColors: LEVEL_COLORS[level],
    examLevel: level === "1ère" || level === "Terminale" || level === "2nde" ? "Bac" : "Brevet",
    summary,
    keyThemes,
    pdfUrl: `/books/${id}.pdf`,
    pdfStatus: "available",
  };
}

const RAW_OEUVRES = [
  // ═════════════════════════════ 6ÈME ═════════════════════════════
  w("odyssee", "L'Odyssée", "Homère", -800, "6ème", "épopée", "9782070643050",
    "Épopée antique qui raconte le long voyage de retour d'Ulysse vers Ithaque après la guerre de Troie. Le héros affronte monstres, tempêtes et tentations avant de retrouver son royaume et sa femme Pénélope.",
    ["Le voyage initiatique", "La ruse et l'intelligence", "Les monstres", "La fidélité"]),
  w("metamorphoses", "Les Métamorphoses", "Ovide", 8, "6ème", "mythologie", "9782080720624",
    "Recueil de mythes où des êtres sont transformés par les dieux : Daphné en laurier, Narcisse en fleur, Arachné en araignée. Chaque métamorphose illustre une leçon sur la condition humaine.",
    ["La transformation", "Les dieux et les hommes", "L'amour et la punition", "La mythologie"]),
  w("fables", "Fables (Livres I à VI)", "Jean de La Fontaine", 1668, "6ème", "apologue", "9782081371523",
    "Recueil de fables en vers où les animaux incarnent les travers humains. Le Corbeau et le Renard, la Cigale et la Fourmi, le Loup et l'Agneau : chaque récit porte une morale sur la société.",
    ["La morale", "L'apologue", "Le mensonge et la ruse", "La critique sociale"]),
  w("rifi", "Rifi sur le mont Olympe", "Hélène Montardre", 2010, "6ème", "roman jeunesse", null,
    "Roman d'apprentissage où un jeune héros découvre l'Olympe et rencontre les dieux de la mythologie grecque. Une aventure qui mêle quête d'identité et merveilleux antique.",
    ["La mythologie", "Le merveilleux", "L'identité", "L'aventure"]),
  w("contes-naissance", "18 contes de la naissance du monde", "Michel Piquemal", 2005, "6ème", "contes", null,
    "Recueil de contes fondateurs qui racontent la création du monde dans différentes cultures. Chaque récit propose une vision de l'origine de l'univers et de l'humanité.",
    ["Les récits fondateurs", "La création", "Les croyances", "Le merveilleux"]),

  // ═════════════════════════════ 5ÈME ═════════════════════════════
  w("vendredi", "Vendredi ou la Vie sauvage", "Michel Tournier", 1971, "5ème", "roman d'aventure", "9782070517951",
    "Réécriture de Robinson Crusoé. Après un naufrage, Robinson vit seul sur une île déserte. Il apprivoise la nature, rencontre Vendredi et transforme son exil en quête de sens.",
    ["La solitude", "La civilisation et la nature", "L'amitié", "L'initiation"]),
  w("ile-tresor", "L'Île au trésor", "Robert Louis Stevenson", 1883, "5ème", "roman d'aventure", "9782070513687",
    "Jim Hawkins découvre une carte au trésor et embarque sur l'Hispaniola. À bord, le cuisinier Long John Silver prépare une mutinerie. S'ensuivent trahisons, combats et chasse au trésor.",
    ["L'aventure", "La trahison", "Le courage", "La cupidité"]),
  w("renart", "Le Roman de Renart", "Anonyme", 1170, "5ème", "roman médiéval", "9782080706501",
    "Recueil médiéval où Renart le goupil trompe et humiliate les autres animaux. Ysengrin le loup est sa victime préférée. Satire sociale où la ruse triomphe de la force brute.",
    ["La ruse", "La satire sociale", "Le mal et la ruse", "Le Moyen Âge"]),
  w("avare", "L'Avare", "Molière", 1668, "5ème", "comédie", "9782035836183",
    "Harpagon, vieillard avare, aime son coffre plus que ses enfants. Il veut marier sa fille à un riche vieillard et son fils à une veuve, tout en épousant lui-même la jeune Mariane. Les intrigues se multiplient.",
    ["L'avarice", "Le père tyran", "L'amour contrarié", "La comédie de mœurs"]),
  w("yvain", "Yvain ou le Chevalier au Lion", "Chrétien de Troyes", 1170, "5ème", "roman de chevalerie", "9782080706518",
    "Le chevalier Yvain défait le gardien d'une fontaine et épouse Laudine. Mais il oublie sa promise pour courir au tournoi. Chassé, il devient fou, puis se rachète par des exploits, accompagné d'un lion.",
    ["L'amour courtois", "La folie", "La rédemption", "La chevalerie"]),
  w("scapin", "Les Fourberies de Scapin", "Molière", 1671, "5ème", "comédie", "9782035836176",
    "Scapin, valet rusé, aide les fils de ses maîtres à épouser leurs amoureuses malgré l'opposition des pères. Par ruses et mensonges, il extorque de l'argent et démasque les hypocrites.",
    ["La ruse du valet", "Le conflit des générations", "Le comique", "L'ingénuité"]),
  w("reborn", "Reborn", "K. M. Peyton", 1969, "5ème", "roman", null,
    "Roman d'apprentissage qui suit les transformations d'un adolescent face aux défis de la vie. Entre amitiés et épreuves, il découvre qui il veut devenir.",
    ["L'adolescence", "L'identité", "La transformation", "L'amitié"]),

  // ═════════════════════════════ 4ÈME ═════════════════════════════
  w("cid", "Le Cid", "Pierre Corneille", 1637, "4ème", "tragi-comédie", "9782035836060",
    "Rodrigue tue le père de Chimène qu'il aime, pour venger l'honneur de son propre père. Déchirée entre amour et devoir, Chimène réclame justice au roi. Rodrigue sauve le royaume et obtient pardon.",
    ["Le devoir et l'amour", "L'honneur", "Le héros cornélien", "Le conflit moral"]),
  {
    ...w("miserables", "Les Misérables", "Victor Hugo", 1862, "4ème", "roman social", "9782253009835",
      "Jean Valjean, forçat racheté, cherche la rédemption sous l'identité de M. Madeleine. Poursuivi par l'inspecteur Javert, il protège Cosette, la fille d'une mère brisée. Réquisitoire contre la misère.",
      ["La justice", "La rédemption", "La misère sociale", "L'amour maternel"]),
    coverImage: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ca4a125b1_image.png",
  },
  w("sagouin", "Le Sagouin", "François Mauriac", 1951, "4ème", "roman", null,
    "Dans une famille bourgeoise, un enfant laid et disgracié, surnommé le Sagouin, est méprisé par sa mère qui ne voit en lui qu'un être médiocre. Un portrait cruel de l'enfance blessée.",
    ["L'enfance malheureuse", "La médiocrité bourgeoise", "Le rejet", "La famille"]),
  w("veston", "Le Veston ensorcelé", "Dino Buzzati", 1958, "4ème", "nouvelles", null,
    "Recueil de nouvelles inquiétantes où le quotidien bascule dans l'étrange. Un veston qui vit, des visions angoissantes : Buzzati explore les peurs et les mystères de l'âme humaine.",
    ["L'étrangeté", "L'angoisse", "Le fantastique", "La nouvelle"]),
  w("bonheur-dames", "Au Bonheur des Dames", "Émile Zola", 1883, "4ème", "roman réaliste", "9782253091031",
    "Octave Mouret, propriétaire d'un grand magasin, séduit les femmes clientes et fait fortune. Denise, modeste employée, résiste à son charme. Le roman dépeint la naissance du commerce moderne.",
    ["Le commerce moderne", "La séduction", "La condition ouvrière", "La ville"]),

  // ═════════════════════════════ 3ÈME ═════════════════════════════
  {
    ...w("antigone", "Antigone", "Jean Anouilh", 1944, "3ème", "tragédie", "9782710300258",
      "Réécriture moderne de la tragédie de Sophocle, créée pendant l'Occupation. À Thèbes, Antigone veut enterrer son frère Polynice malgré l'interdiction du roi Créon. Elle brave la loi au nom de ses convictions et accepte la mort.",
      ["La liberté individuelle", "Le pouvoir et l'État", "Le destin tragique", "L'idéal vs le pragmatisme"]),
    objetEtude: "Se raconter, dénoncer : affirmer ses convictions",
    simplifiedSummary: "Antigone est une jeune femme qui refuse d'obéir au roi Créon. Créon a interdit d'enterrer Polynice, le frère d'Antigone. Mais Antigone veut respecter les dieux et sa famille, alors elle enterre son frère quand même. Créon essaie de la sauver, mais Antigone refuse de renoncer à ses convictions. Elle est condamnée à être enfermée vivante dans une tombe. Là, elle se pend. Hémon, son fiancé (le fils de Créon), se tue de désespoir. Eurydice, la mère d'Hémon, se suicide aussi. Créon reste seul et brisé.",
    keyNotions: [
      { term: "tragédie moderne", definition: "Pièce qui met en scène un héros confronté à un destin inéluctable, aboutissant à la mort. Anouilh modernise la tragédie antique de Sophocle." },
      { term: "héros tragique", definition: "Personnage qui refuse de compromettre son idéal, même au prix de sa mort. Antigone dit « non » et accepte la mort." },
      { term: "le Prologue", definition: "Scène d'ouverture où le Chœur présente les personnages et annonce le destin. Anouilh supprime tout suspense." },
      { term: "l'Occupation", definition: "Période où la France est occupée par l'Allemagne nazie (1940-1944). Antigone peut se lire comme une allégorie de la Résistance." },
    ],
    characters: [
      { name: "Antigone", role: "Héroïne tragique", emoji: "🕯️", description: "Jeune femme qui refuse de compromettre son idéal. Elle brave l'interdiction de Créon pour enterrer son frère.", traits: ["Intransigeante", "Idéaliste", "Courageuse", "Libre"] },
      { name: "Créon", role: "Roi de Thèbes, oncle d'Antigone", emoji: "👑", description: "Roi pragmatique qui gouverne par la loi. Il tente de sauver Antigone mais ne peut transiger.", traits: ["Pragmatique", "Raisonnable", "Sourd", "Seul"] },
      { name: "Hémon", role: "Fils de Créon, fiancé d'Antigone", emoji: "💔", description: "Jeune homme amoureux d'Antigone. Il se suicide de désespoir.", traits: ["Amoureux", "Idéaliste", "Désespéré"] },
      { name: "Le Chœur", role: "Narrateur", emoji: "🎭", description: "Personnage qui commente l'action et explique la mécanique tragique.", traits: ["Spectateur", "Commentateur", "Lucide"] },
      { name: "Ismène", role: "Sœur d'Antigone", emoji: "🌸", description: "Sœur sage et prudente d'Antigone.", traits: ["Prudente", "Sage", "Peureuse"] },
    ],
    citations: [
      { text: "Moi, je n'ai pas dit oui. Je peux dire non encore à tout ce que je n'aime pas et je suis seule juge.", source: "Acte I", character: "Antigone" },
      { text: "Tu me dégoûtes toutes avec votre bonheur ! Avec votre vie qu'il faut aimer coûte que coûte.", source: "Acte I", character: "Antigone" },
      { text: "Le drame, c'est de ne pas pouvoir vivre avec l'inacceptable et le mensonge.", source: "Acte VIII", character: "Créon" },
    ],
    flashcards: [
      { front: "Que veut faire Antigone ?", back: "Enterrer son frère Polynice malgré l'interdiction de Créon." },
      { front: "Qui est Créon ?", back: "Le roi de Thèbes, oncle d'Antigone, qui représente le pouvoir." },
      { front: "Quelle est la réplique fondatrice d'Antigone ?", back: "« Moi, je n'ai pas dit oui. »" },
      { front: "Comment Antigone meurt-elle ?", back: "Emmurée vivante, elle se pend dans sa tombe." },
      { front: "Quel est le thème central ?", back: "La liberté individuelle face au pouvoir de l'État." },
      { front: "Quand la pièce a-t-elle été créée ?", back: "En 1944, pendant l'Occupation." },
    ],
    quiz: {
      title: "Quiz — Antigone",
      questions: [
        { question: "Que veut faire Antigone ?", options: ["Fuir Thèbes", "Enterrer Polynice", "Devenir reine"], correct_index: 1, explanation: "Elle veut enterrer son frère malgré l'interdiction de Créon." },
        { question: "Qui est Créon ?", options: ["Le père d'Antigone", "Le roi de Thèbes", "Un garde"], correct_index: 1, explanation: "Créon est le roi de Thèbes et l'oncle d'Antigone." },
        { question: "Comment Antigone meurt-elle ?", options: ["Emmurée, elle se pend", "Lapidée", "De maladie"], correct_index: 0, explanation: "Emmurée vivante, elle se pend." },
        { question: "Quel est le thème central ?", options: ["L'amour", "La liberté face au pouvoir", "La richesse"], correct_index: 1, explanation: "La liberté de conscience face à la loi." },
      ],
    },
    timeline: [
      { id: "an1", label: "Le Prologue", chapter: "Prologue", character: "Le Chœur", action: "annonce la mort d'Antigone", description: "Le Chœur présente les personnages.", emoji: "🎭" },
      { id: "an2", label: "La décision", chapter: "Acte I", character: "Antigone", action: "décide d'enterrer Polynice", description: "Antigone brave l'interdiction.", emoji: "🏛️" },
      { id: "an3", label: "Le débat", chapter: "Acte IV", character: "Antigone & Créon", action: "idéal vs pragmatisme", description: "Antigone et Créon s'opposent.", emoji: "💬" },
      { id: "an4", label: "L'emurement", chapter: "Acte V", character: "Créon", action: "condamne Antigone", description: "Antigone est emmurée vivante.", emoji: "🧱" },
      { id: "an5", label: "Les suicides", chapter: "Dénouement", character: "Antigone, Hémon, Eurydice", action: "se suicident", description: "Antigone, Hémon et Eurydice se suicident.", emoji: "💔" },
      { id: "an6", label: "Créon seul", chapter: "Dénouement", character: "Créon", action: "reste roi, brisé", description: "Créon reste seul et brisé.", emoji: "👴" },
    ],
  },
  w("panorama", "Panorama", "Lilia Hassaine", 2021, "3ème", "roman contemporain", null,
    "Roman contemporain qui explore le regard d'une jeune femme sur le monde qui l'entoure. Entre secrets de famille et quête d'identité, l'héroïne découvre les failles de ceux qu'elle aime.",
    ["La famille", "Le regard", "Les secrets", "L'identité"]),
  w("un-secret", "Un secret", "Philippe Grimbert", 2004, "3ème", "roman autobiographique", "9782253155484",
    "Un enfant découvre qu'il avait un demi-frère disparu dans les camps. Son secret de famille, lié à la Shoah, ressurgit. Un récit bouleversant sur la mémoire et la transmission.",
    ["La Shoah", "Le secret de famille", "La mémoire", "La transmission"]),
  w("jaccuse", "J'accuse ! et autres textes engagés", "Émile Zola", 1898, "3ème", "texte engagé", null,
    "Recueil de textes où Zola dénonce l'antisémitisme et l'injustice de l'Affaire Dreyfus. « J'accuse » est un réquisitoire cinglant qui engage l'écrivain au service de la vérité.",
    ["L'engagement", "La justice", "L'Affaire Dreyfus", "L'antisémitisme"]),

  // ═════════════════════════════ 2NDE ═════════════════════════════
  w("therese-raquin", "Thérèse Raquin", "Émile Zola", 1867, "2nde", "roman naturaliste", "9782070400477",
    "Thérèse, enfermée dans un mariage terne avec Camille, s'éprend de Laurent. Ils tuent Camille et s'épousent, mais le remords les ronge jusqu'à la folie. Roman naturaliste de la fatalité.",
    ["La fatalité", "Le remords", "Le désir", "Le naturalisme"]),
  w("ronsard", "Mignonne, allons voir si la rose…", "Pierre de Ronsard", 1550, "2nde", "poésie", null,
    "Recueil de poèmes de la Pléiade. Ronsard célèbre la beauté éphémère et invite à profiter du temps (« Carpe diem »). L'amour, la nature et la mort y sont magnifiquement entrelacés.",
    ["Le Carpe diem", "La beauté éphémère", "L'amour", "La nature"]),
  w("andromaque", "Andromaque", "Jean Racine", 1667, "2nde", "tragédie", "9782035836039",
    "Après la guerre de Troie, Andromaque, veuve d'Hector, est l'enjeu d'un amour fatal : Pyrrhus l'aime, elle le fuit ; Hermione aime Pyrrhus ; Oreste aime Hermione. La tragédie mène à la mort.",
    ["La passion", "Le destin", "La jalousie", "La tragédie racinienne"]),
  w("eldorado", "Eldorado", "Laurent Gaudé", 2006, "2nde", "roman", "9782253118587",
    "Deux frères, salvadoriens fuient leur pays pour atteindre les États-Unis. Mais le voyage est semé d'embûches. Un roman bouleversant sur l'immigration et la quête d'une terre promise.",
    ["L'immigration", "La frontière", "Le rêve américain", "La fraternité"]),

  // ═════════════════════════════ 1ÈRE ═════════════════════════════
  w("manon-lescaut", "Manon Lescaut", "Abbé Prévost", 1731, "1ère", "roman", "9782253006520",
    "Le chevalier Des Grieux tombe éperdument amoureux de Manon, femme séduisante et infidèle. Malgré les trahisons et la déchéance sociale, il ne cesse de l'aimer. Un roman sur la passion fatale.",
    ["La passion", "La séduction", "La déchéance", "Le destin"]),
  w("peau-chagrin", "La Peau de chagrin", "Honoré de Balzac", 1831, "1ère", "roman", "9782070412697",
    "Raphaël, jeune homme désespéré et désargenté, trouve une peau de chagrin qui exauce ses vœux mais rétrécit à chaque usage. À mesure qu'il obtient tout, sa vie se raccourcit. Allégorie du désir.",
    ["Le désir", "La mort", "Le pouvoir", "La fatalité"]),
  w("droits-femme", "Déclaration des droits de la femme et de la citoyenne", "Olympe de Gouges", 1791, "1ère", "texte argumentatif", null,
    "Texte révolutionnaire qui réclame l'égalité des sexes. Olympe de Gouges y affirme que les femmes naissent libres et égales en droits. Un texte engagé qui lui coûtera la vie sous la Terreur.",
    ["L'égalité", "Le féminisme", "La Révolution", "L'engagement"]),
  w("rimbaud", "Cahiers de Douai / Poésies", "Arthur Rimbaud", 1870, "1ère", "poésie", null,
    "Recueil de poèmes écrits par un adolescent génial. Rimbaud y réinvente la poésie : « Je est un autre », le voyant, la synesthésie. Une œuvre fulgurante qui marque la modernité poétique.",
    ["La modernité", "Le voyant", "La révolte", "L'adolescence"]),
  w("peruvienne", "Lettres d'une Péruvienne", "Françoise de Graffigny", 1747, "1ère", "roman épistolaire", null,
    "Zilia, jeune Péruvienne enlevée par les Espagnols, écrit à son fiancé Aza. Elle découvre la société française avec étonnement et critique. Roman épistolaire et philosophique des Lumières.",
    ["L'altérité", "La critique sociale", "Le regard étranger", "Les Lumières"]),
  w("badine", "On ne badine pas avec l'amour", "Alfred de Musset", 1834, "1ère", "drame romantique", "9782035836053",
    "Perdican, jeune noble, retrouve Camille, sa cousine de couvent. Les deux se piquent d'orgueil et se blessent mutuellement. Rosette, paysanne innocente, paiera le prix de leur jeu. Un drame de l'amour-néant.",
    ["L'amour", "L'orgueil", "Le romantisme", "La jalousie"]),

  // ═════════════════════════════ TERMINALE ═════════════════════════════
  {
    ...w("crise-culture", "La Crise de la culture", "Hannah Arendt", 1972, "Terminale", "essai philosophique", null,
      "Recueil de huit exercices de pensée politique où Hannah Arendt explore la tension entre tradition et modernité. Autorité, liberté, éducation, culture, vérité et politique sont examinées à l'aune de la « brèche entre le passé et le futur ».",
      ["La culture", "Le travail", "La technique", "La vérité", "La politique", "La liberté", "L'autorité", "L'éducation"]),
    coverImage: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/54dc0acb0_image.png",
  },
];

// Override PDF status for specific books
const G = (id) => `https://drive.google.com/file/d/${id}/preview`;

const PDF_OVERRIDES = {
  // External links (non-PDF or third-party PDF host)
  "rifi": { pdfUrl: "https://excerpts.numilog.com/books/9782203030633.pdf", pdfStatus: "external" },
  "peruvienne": { pdfUrl: "https://fr.wikisource.org/wiki/Lettres_d%E2%80%99une_P%C3%A9ruvienne/Texte_entier", pdfStatus: "external" },

  // Google Drive hosted PDFs — embedded via Google Drive preview (reliable, no CORS issues)
  "odyssee":        { pdfUrl: G("1cpwPRRz2ceC7nfyu5KIyym4rij2JMryv"), pdfStatus: "external" },
  "metamorphoses":  { pdfUrl: G("1BGHKKZ8jQZsfQcDsV9PKlFJSzBUNTYcG"), pdfStatus: "external" },
  "fables":         { pdfUrl: G("18_SjlgMDCWOBE_fwxP9aauJ7vawFJrsS"), pdfStatus: "external" },
  "contes-naissance":{ pdfUrl: G("1q-eXFbhU1CvgwER-uNCKW8HQfBp5wrkN"), pdfStatus: "external" },
  "vendredi":       { pdfUrl: G("19IlCgNu1XYe2RZWfvxr37C4wVfoRAC4E"), pdfStatus: "external" },
  "ile-tresor":     { pdfUrl: G("1hi4FeVJeRKoqhzgvrAeWbTaJyNESJHmI"), pdfStatus: "external" },
  "avare":          { pdfUrl: G("1Oozr_vxTJ4nbbmecUBqKLiMbvuE1mSMa"), pdfStatus: "external" },
  "yvain":          { pdfUrl: G("1R9gOfAK7grDnZkFVuREk-r__BqQ1hPTb"), pdfStatus: "external" },
  "scapin":         { pdfUrl: G("1WcKrACpH_i38tF7BeObPRI14vM6AVJh3"), pdfStatus: "external" },
  "cid":            { pdfUrl: G("13B9R_rVFWHQWNZV-SLOVcSIYEF_syW5_"), pdfStatus: "external" },
  "miserables":     { pdfUrl: G("12g5tXA1w1nU030klMUSavno4PRmeOYch"), pdfStatus: "external" },
  "sagouin":        { pdfUrl: G("1L2NM1oYtbH_cCEhZNATVUWIL73kH8CdW"), pdfStatus: "external" },
  "antigone":       { pdfUrl: G("1P4rH085kO72I8KFKsNJU1Wy-Dzu7Ilgp"), pdfStatus: "external" },
  "panorama":       { pdfUrl: G("1xraK9SfdjCbC4w0WgZx4ZnRUAEvYTgSB"), pdfStatus: "external" },
  "un-secret":      { pdfUrl: G("1kfBYH76fd6XgJadjJZ-sBV-qIWoJWSip"), pdfStatus: "external" },
  "jaccuse":        { pdfUrl: G("18lLz-EGLRIks3GeU_Vyao-URV2mVaquj"), pdfStatus: "external" },
  "therese-raquin": { pdfUrl: G("1ji218yf-qsRRz2PjLgVVstv_POfjsgij"), pdfStatus: "external" },
  "andromaque":     { pdfUrl: G("1paCFTwADXMMs2FmJ9AbxIUezwfOqE_6Q"), pdfStatus: "external" },
  "eldorado":       { pdfUrl: G("1BAOnpeT5BTygCK_2X5tiN3K9n5GNYQuu"), pdfStatus: "external" },
  "manon-lescaut":  { pdfUrl: G("1-cctPaY9oMkW1UFmz32i0GFl-4KuIHZX"), pdfStatus: "external" },
  "rimbaud":        { pdfUrl: G("108OBScLB35eb4W8CZuyyXrNvaIU38Teh"), pdfStatus: "external" },
  "badine":         { pdfUrl: G("1nRb-BM5KWXQKkRdV-abI9vH0b7kVE_Aa"), pdfStatus: "external" },
  "crise-culture":  { pdfUrl: G("1KHJqVwisClVkfxkUM3YDK5tqDCvh557T"), pdfStatus: "external" },

  // Still missing — no PDF available yet
  "reborn":  { pdfUrl: null, pdfStatus: "missing" },
  "veston":  { pdfUrl: null, pdfStatus: "missing" },
  "ronsard": { pdfUrl: null, pdfStatus: "missing" },
  "renart":  { pdfUrl: null, pdfStatus: "missing" },
};

export const OEUVRES = RAW_OEUVRES.map(o => ({ ...o, ...(PDF_OVERRIDES[o.id] || {}) }));

// Genre → color scheme
const _BASE = { bg: "#F8F5F0", panel: "#FFFFFF", text: "#1A2332", subtext: "#5B6470" };
export const GENRE_STYLES = {
  "tragédie": { ..._BASE, accent: "#9F1239", label: "Bordeaux" },
  "comédie": { ..._BASE, accent: "#D97706", label: "Ambre" },
  "réaliste": { ..._BASE, accent: "#0F766E", label: "Teal" },
  "engagé": { ..._BASE, accent: "#475569", label: "Ardoise" },
  "autobiographique": { ..._BASE, accent: "#0E7490", label: "Océan" },
  "conte philosophique": { ..._BASE, accent: "#B45309", label: "Cuivre" },
  "roman réaliste": { ..._BASE, accent: "#047857", label: "Émeraude" },
  "roman classique": { ..._BASE, accent: "#1E3A8A", label: "Marine" },
  "roman autobiographique": { ..._BASE, accent: "#0369A1", label: "Saphir" },
};

export function getOeuvresByLevel(level) {
  return OEUVRES.filter((o) => o.level === level);
}

export function getOeuvreById(id) {
  return OEUVRES.find((o) => o.id === id);
}