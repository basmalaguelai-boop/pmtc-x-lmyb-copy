export const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

export const SUBJECTS = {
  "6ème": ["Mathématiques", "Français", "Histoire-Géographie", "Sciences", "Anglais"],
  "5ème": ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Anglais", "Espagnol", "Allemand", "Arabe", "Technologie"],
  "4ème": ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Anglais", "Espagnol", "Allemand", "Arabe", "Technologie"],
  "3ème": ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Anglais", "Espagnol", "Allemand", "Arabe", "Technologie", "Python"],
  "2nde": ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Anglais", "Espagnol", "Allemand", "Arabe", "SES", "Python"],
  "1ère": ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Enseignement Scientifique", "Anglais", "Espagnol", "Allemand", "Arabe", "Philosophie", "SES", "Python"],
  "Terminale": ["Mathématiques", "Histoire-Géographie", "SVT", "Physique-Chimie", "Enseignement Scientifique", "Maths Expertes", "Maths Complémentaires", "Grand Oral", "Anglais", "Espagnol", "Allemand", "Arabe", "Philosophie", "SES", "Python"],
};

export const CHAPTERS = {
  "Mathématiques": {
    "6ème": ["Nombres et calculs", "Géométrie plane", "Grandeurs et mesures", "Gestion de données", "Fractions", "Symétrie axiale"],
    "5ème": ["Nombres relatifs", "Fractions", "Proportionnalité", "Triangles", "Parallélogrammes", "Symétrie centrale", "Statistiques"],
    "4ème": ["Nombres relatifs avancés", "Puissances", "Calcul littéral", "Équations", "Théorème de Pythagore", "Proportionnalité avancée", "Statistiques"],
    "3ème": ["Arithmétique", "Calcul littéral", "Équations et inéquations", "Fonctions", "Théorème de Thalès", "Trigonométrie", "Probabilités", "Développement", "Équation", "Factorisation", "L'Arithmétique", "Calcul numérique", "Proportionnalité", "Fonction affines", "Notion de fonction", "Statistiques", "Homothétie", "Rotations", "Symétrie", "Théorème de Pythagore", "Triangles semblables"],
    "2nde": ["Ensembles de nombres", "Calcul algébrique", "Fonctions", "Équations", "Géométrie repérée", "Statistiques", "Probabilités", "Vecteurs"],
    "1ère": ["Suites numériques", "Second degré", "Dérivation", "Fonctions de référence", "Trigonométrie", "Probabilités conditionnelles", "Variables aléatoires", "Géométrie repérée"],
    "Terminale": ["Suites et récurrence", "Limites de fonctions et continuité", "Compléments sur la dérivation", "Convexité", "Fonction logarithme népérien", "Fonctions exponentielles", "Primitives et équations différentielles", "Calcul intégral", "Lois de probabilité continues (loi normale)", "Échantillonnage et estimation (intervalles de confiance)"],
  },
  "Français": {
    "6ème": ["Le conte", "La poésie", "Le théâtre", "Le récit d'aventure", "Grammaire", "Orthographe"],
    "5ème": ["Le voyage et l'aventure", "Héros et héroïsme", "La comédie", "Poésie", "Grammaire", "Conjugaison"],
    "4ème": ["La ville", "Dire l'amour", "Individu et société", "Le fantastique", "La presse", "Grammaire avancée"],
    "3ème": ["Se raconter", "Dénoncer les travers", "Visions poétiques", "Agir dans la cité", "Progrès et rêves", "Préparation brevet", "Les différentes focalisations dans un texte", "Les différents types de discours", "Les règles d'accord", "Les types et les formes de phrases", "Vocabulaire du théâtre", "La métamorphose et la poétisation du monde par le poète", "La satire comme une arme", "La science source de peur et d'angoisse", "La valeur des temps", "L'autobiographie", "L'autoportrait", "La science source d'excitation et d'optimisme", "Les formes de satire", "Regard du poète sur le monde", "Vocabulaire de poésie", "L'art pour dénoncer", "L'autobiographie pour raconter le monde", "La formation des mots", "Fiche de révision: devoir commun", "Fiche de révision français : Brevet blanc", "La littérature comme témoin de l'histoire", "Les principales figures de styles", "Les valeurs du présent, du passé simple, de l'imparfait et du futur", "AP : Écrire un brouillon", "AP : Écrire une introduction d'une rédaction argumentative", "AP : Écrire une rédaction de réflexion"],
    "2nde": ["Le roman et le récit", "La poésie", "Le théâtre", "La littérature d'idées", "Étude de la langue"],
    "1ère": ["Le roman", "La poésie", "Le théâtre", "La littérature d'idées", "Oral du bac"],
  },
  "Histoire-Géographie": {
    "6ème": ["Les débuts de l'humanité", "La Mésopotamie", "L'Égypte", "La Grèce antique", "Rome", "Habiter la ville"],
    "5ème": ["L'Islam médiéval", "L'Occident féodal", "Les grandes découvertes", "Démographie", "Ressources", "Développement durable"],
    "4ème": ["Le XVIIIe siècle", "La Révolution française", "L'industrialisation", "Mondialisation", "Urbanisation", "Mers et océans"],
    "3ème": ["La Première Guerre mondiale", "La Seconde Guerre mondiale", "La 1ere guerre mondiale : vers une guerre totale/civil et militaires", "Les regimes totalitaires dns les années 1930", "La 2nde Guerre Mondiale, une guerre d'anéantissement (1939-1945)", "La France fragmentée et occupée. Régime de Vichy, collaboration, Résistance", "La guerre froide", "Un monde bipolaire au temps de la guerre froide", "Décolonisation et nouveaux États (Fin des empires coloniaux en Asie et en Afrique)", "Geopolitique du monde actuel (Inégalités de développement entre pays riches et pauvres, ONU, UE et grands défis (environnement, migrations))", "Enjeux et conflits mondiaux après 1989", "Effondrement et refondation républicaine 1940-46", "Les nouveaux enjeux politiques, culturels, et sociaux des Français et Françaises", "La Ve République", "L'Union européenne", "La France et ses territoires", "Les aires urbaines, naissance d'une nouvelle France mondialisée", "Les espaces de production et leurs évolutions", "L'aménagement pour lutter contre les inégalités sur le territoire français", "L'Union européenne, un secteur de référence et d'adhésion", "La France et l'Europe au niveau mondial", "Définition, valeurs et symboles de la République, citoyenneté française et européenne, le vote un droit fondamental en démocratie", "Vie politique et interaction sociale, rôle de l'opinion publique et des médias", "La défense et l'intervention à l'internationale de la France"],
    "2nde": ["La Méditerranée antique", "La Renaissance", "L'État moderne", "Sociétés et environnements", "Mobilités", "L'Afrique australe"],
    "1ère": ["La Révolution et l'Empire", "La France dans l'Europe des nationalités", "La Troisième République", "La métropolisation", "Les espaces productifs"],
    "Terminale": ["La Ve République : un nouveau régime politique", "La guerre froide : un monde bipolaire", "La décolonisation et construction de nouveaux États", "La Chine depuis 1949", "Le monde depuis 1991", "Métropolisation et mondialisation", "L'environnement entre nature et société", "Les territoires ultra-marins français"],
  },
  "SVT": {
    "6ème": ["Le vivant", "La cellule", "La nutrition", "L'environnement", "La Terre"],
    "5ème": ["Nutrition et organisation", "Reproduction", "Le corps humain", "Écosystèmes", "Géologie"],
    "4ème": ["La Terre et ses mouvements", "Le vivant et son évolution", "Le corps humain et la santé", "La planète Terre"],
    "3ème": ["Évolution des espèces", "Génétique", "Immunologie", "Responsabilité individuelle", "La Terre dans l'univers", "La Terre dans le système solaire", "La tectonique des plaques", "Volcanisme et risques associés", "Les séismes : causes et risques associés", "Les phénomènes météorologiques et climatiques", "Les besoins essentiels des cellules et le fonctionnement des organes des êtres vivants", "Reproduction chez les êtres vivants, son impact sur l'environnement", "L'évolution des êtres vivants et diversité des individus (hérédité, patrimoine génétique)", "Fonctionnement du système nerveux", "L'alimentation chez l'homme en rapport avec la santé", "Lutter contre les micro-organismes", "Reproduction et comportements sexuels responsables"],
    "2nde": ["La Terre dans l'Univers", "Le vivant et son évolution", "Corps humain et santé", "Enjeux contemporains"],
    "1ère": ["Transmission, variation et expression du patrimoine génétique", "La dynamique interne de la Terre", "Les écosystèmes et services environnementaux", "Le fonctionnement du système immunitaire et santé"],
    "Terminale": ["La cellule unité fonctionnelle des organismes (Métabolisme, ATP)", "Brassage génétique et diversification (Méiose, brassage)", "Le système immunitaire et santé (Réponse immunitaire, vaccination)", "Communication nerveuse et hormonale (Neurone, synapse, hormones)", "Enjeux planétaires contemporains (Climat, énergie, biodiversité)"],
  },
  "Physique-Chimie": {
    "6ème": ["La matière", "L'énergie", "Le mouvement", "Les signaux"],
    "5ème": ["L'eau", "Les mélanges", "L'électricité", "La lumière", "Mouvements et vitesse"],
    "4ème": ["L'atome", "Les réactions chimiques", "Les lois du courant", "La lumière", "Mouvements et interactions"],
    "3ème": ["Structure de l'atome", "Ions et pH", "L'énergie", "Mouvements et forces", "Signaux", "De l'Univers aux atomes, des molécules", "Les atomes", "Atomes et ions", "Le pH", "Identification d'une espèce chimique", "Les réactions chimiques", "Les métaux", "Les dangers des signaux lumineux et sonores", "Puissance et énergie électrique", "Le mouvement"],
    "2nde": ["Constitution de la matière", "Transformations chimiques", "Mouvements et interactions", "Ondes et signaux"],
    "1ère": ["Constitution et transformations de la matière", "Suivi temporel d'une transformation — Modélisation de l'évolution", "Détermination d'une quantité de matière (Spectrophotométrie, titrage)", "Transformations de la matière (Acide-base, oxydoréduction)", "Mouvements et interactions (Forces, lois de Newton)", "Ondes et signaux", "L'énergie et ses enjeux"],
    "Terminale": ["Transformations acide-base & pH", "Méthodes physiques et chimiques d'analyse d'un système", "Suivi temporel d'une transformation & Cinétique chimique", "Modélisation de l'évolution temporelle d'un système chimique", "Évolution spontanée d'un système chimique & Piles / Électrolyse", "Force de Brønsted & Constante d'équilibre", "Mouvements dans un champ uniforme (Mécanique de Newton)", "Mouvement des satellites et planètes (Lois de Kepler)", "Modélisation de l'écoulement d'un fluide", "Thermodynamique & Transferts thermiques", "L'alunissage & Mécanique céleste", "Ondes, interférences et effet Doppler", "Lunette astronomique & Optique géométrique", "Physique quantique : effet photoélectrique & niveaux d'énergie"],
  },
  "Anglais": {
    "6ème": ["Se présenter", "La famille", "L'école", "Les loisirs", "La nourriture", "Les animaux"],
    "5ème": ["La vie quotidienne", "Les voyages", "La culture", "L'environnement", "Les médias"],
    "4ème": ["Le monde du travail", "La technologie", "La société", "Les arts", "L'actualité"],
    "3ème": ["Citoyenneté", "Voyages et migrations", "Science et fiction", "Rencontres avec d'autres cultures", "Préparation brevet"],
    "2nde": ["Vivre ensemble", "L'art de vivre", "Sentiments d'appartenance", "Visions d'avenir"],
    "1ère": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations"],
    "Terminale": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations scientifiques"],
  },
  "Technologie": {
    "6ème": ["Les objets techniques", "Les matériaux", "Les énergies", "L'informatique"],
    "5ème": ["Conception d'objets", "Programmation", "Automatismes", "Énergie et environnement"],
    "4ème": ["Systèmes automatisés", "Programmation avancée", "Internet", "Domotique"],
    "3ème": ["Projet technologique", "Programmation", "Objets connectés", "Impact environnemental"],
  },
  "Sciences": {
    "6ème": ["Le vivant et sa classification", "La biodiversité", "La matière et ses états", "L'énergie", "Le mouvement", "Les signaux", "L'environnement", "Les objets techniques", "Les matériaux", "L'informatique"],
  },
  "Espagnol": {
    "5ème": ["Presentarse", "La familia", "El insti", "Las vacaciones", "Las tradiciones", "La comida"],
    "4ème": ["La vida cotidiana", "Los viajes", "El medio ambiente", "Los medios", "Fiestas y tradiciones"],
    "3ème": ["La sociedad española", "Migraciones", "Preparación del brevet", "Panorama cultural", "Proyecto"],
    "2nde": ["Identidades e intercambios", "Vivir juntos", "Arte y poder", "Innovaciones"],
    "1ère": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations"],
    "Terminale": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations scientifiques"],
  },
  "Allemand": {
    "5ème": ["Sich vorstellen", "Die Familie", "Die Schule", "Freizeit", "Feste", "Essen"],
    "4ème": ["Alltag", "Reisen", "Umwelt", "Medien", "Traditionen"],
    "3ème": ["Deutsche Gesellschaft", "Migrationen", "Brevet-Vorbereitung", "Kultur", "Projekt"],
    "2nde": ["Identitäten und Austausch", "Zusammenleben", "Kunst und Macht", "Innovationen"],
    "1ère": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations"],
    "Terminale": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations scientifiques"],
  },
  "Arabe": {
    "5ème": ["التعريف بالنفس", "العائلة", "المدرسة", "الوقت الحر", "التقاليد", "الطعام"],
    "4ème": ["الحياة اليومية", "السفر", "البيئة", "الإعلام", "الأعياد والتقاليد"],
    "3ème": ["المجتمع العربي", "الهجرات", "تحضير البريفي", "الثقافة العربية", "مشروع"],
    "2nde": ["الهويات والتبادلات", "العيش معا", "الفن والسلطة", "الابتكارات"],
    "1ère": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations"],
    "Terminale": ["Identités et échanges", "Espace privé et public", "Art et pouvoir", "Innovations scientifiques"],
  },
  "Python": {
    "3ème": ["Introduction à Python", "Variables et types", "Conditions (if/else)", "Boucles (for/while)", "Fonctions", "Listes et tuples"],
    "2nde": ["Bases de Python", "Structures de données", "Chaînes de caractères", "Fichiers et exceptions", "Algorithmique", "Projet SNT"],
    "1ère": ["Python avancé", "Récursivité", "Structures de données", "Bases de données (SQL)", "Traitement de données", "Projet NSI"],
    "Terminale": ["Algorithmique avancée", "Graphes et arbres", "Modélisation et IA", "Cryptographie", "Architecture réseau", "Projet ISN"],
  },
  "SES": {
    "2nde": ["Le marché", "La socialisation", "L'emploi", "La formation des prix"],
    "1ère": ["Le marché concurrentiel", "Les défaillances du marché", "La monnaie", "Le financement", "La socialisation", "Les liens sociaux"],
    "Terminale": ["Le marché et ses défaillances (Biens collectifs, externalités, asymétries d'information)", "La monnaie et le financement de l'économie", "Socialisation et liens sociaux", "Croissance et développement (PIB, IDH, développement durable)", "Environnement et économie (Biens communs, régulation)"],
  },
  "Philosophie": {
    "1ère": ["La conscience", "La liberté", "Le bonheur", "La vérité", "La justice", "L'art", "Le devoir", "La nature"],
    "Terminale": ["La conscience", "La liberté", "Le bonheur", "La vérité", "La justice", "L'art", "Le devoir", "La nature", "Le travail", "La technique", "Le langage", "La religion"],
  },
  "Enseignement Scientifique": {
    "1ère": ["Un niveau d'organisation : les atomes", "Un niveau d'organisation : le noyau et la radioactivité", "Un niveau d'organisation : la molécule et ses aspects énergétiques", "Le Soleil, notre source d'énergie", "Le système Terre-Lune-Soleil", "La Terre et l'environnement (Climat, atmosphère)"],
    "Terminale": ["Science, climat et société (L'atmosphère terrestre, le réchauffement climatique)", "Le futur énergétique (L'énergie solaire, l'électricité, nucléaire)", "Une histoire humaine de la diversité génétique & Biodiversité", "L'histoire de la Terre et l'âge des roches"],
  },
  "Maths Expertes": {
    "Terminale": ["Nombres complexes : trigonométrie, géométrie et équations", "Arithmétique : divisibilité, congruence, théorèmes de Gauss et Bézout", "Graphes et matrices (Graphes probabilistes, chaînes de Markov)"],
  },
  "Maths Complémentaires": {
    "Terminale": ["Suites et récurrence", "Statistiques et probabilités", "Fonctions et dérivation", "Matrices et suites", "Équations différentielles"],
  },
  "Grand Oral": {
    "Terminale": ["Méthodologie du Grand Oral", "Préparation des questions (ECE)", "Structuration de la présentation", "Gestion du temps et de la posture", "Entretien avec le jury"],
  },
};

export const SUBJECT_ICONS = {
  "Mathématiques": "Calculator",
  "Français": "BookOpen",
  "Histoire-Géographie": "Globe",
  "SVT": "Leaf",
  "Physique-Chimie": "Atom",
  "Anglais": "Languages",
  "Technologie": "Cpu",
  "Sciences": "FlaskConical",
  "SES": "TrendingUp",
  "Philosophie": "Brain",
  "Enseignement Scientifique": "FlaskConical",
  "Maths Expertes": "Sigma",
  "Maths Complémentaires": "Calculator",
  "Grand Oral": "Mic",
};

export const SUBJECT_COLORS = {
  "Mathématiques": "from-blue-500 to-indigo-600",
  "Français": "from-rose-500 to-pink-600",
  "Histoire-Géographie": "from-amber-500 to-orange-600",
  "SVT": "from-emerald-500 to-green-600",
  "Physique-Chimie": "from-purple-500 to-violet-600",
  "Anglais": "from-sky-500 to-cyan-600",
  "Technologie": "from-slate-500 to-gray-600",
  "Sciences": "from-teal-500 to-cyan-600",
  "SES": "from-teal-500 to-emerald-600",
  "Philosophie": "from-fuchsia-500 to-purple-600",
  "Enseignement Scientifique": "from-cyan-500 to-teal-600",
  "Maths Expertes": "from-indigo-600 to-blue-700",
  "Maths Complémentaires": "from-blue-400 to-indigo-500",
  "Grand Oral": "from-rose-600 to-red-600",
};

// Solid hex colors for the visual color squares
// Icônes personnalisées PMTC (depuis la Grande Roue) — 5 matières dédiées + Langues pour toutes les langues
const PMTC_ICONS = {
  maths:     "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/517970fc9_1.png",
  physique:  "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/51c418d0d_3.png",
  svt:       "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ebf1bcb3a_2.png",
  hg:        "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/2f209315c_Designsanstitre1.png",
  francais:  "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/7bfd05a67_4.png",
  langues:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/0e8011cff_5.png",
};

export const SUBJECT_SOLID = {
  "Mathématiques":     { bg: "bg-blue-500",    text: "text-blue-700",    light: "bg-blue-50",    border: "border-blue-200",    emoji: "📐", icon: PMTC_ICONS.maths },
  "Français":          { bg: "bg-rose-500",    text: "text-rose-700",    light: "bg-rose-50",    border: "border-rose-200",    emoji: "📖", icon: PMTC_ICONS.francais },
  "Histoire-Géographie":{ bg: "bg-amber-500",  text: "text-amber-700",   light: "bg-amber-50",   border: "border-amber-200",   emoji: "🌍", icon: PMTC_ICONS.hg },
  "SVT":               { bg: "bg-emerald-500", text: "text-emerald-700", light: "bg-emerald-50", border: "border-emerald-200", emoji: "🌿", icon: PMTC_ICONS.svt },
  "Physique-Chimie":   { bg: "bg-purple-500",  text: "text-purple-700",  light: "bg-purple-50",  border: "border-purple-200",  emoji: "⚗️", icon: PMTC_ICONS.physique },
  "Anglais":           { bg: "bg-sky-500",     text: "text-sky-700",     light: "bg-sky-50",     border: "border-sky-200",     emoji: "🇬🇧", icon: PMTC_ICONS.langues },
  "Technologie":       { bg: "bg-slate-500",   text: "text-slate-700",   light: "bg-slate-50",   border: "border-slate-200",   emoji: "💻" },
  "Sciences":          { bg: "bg-teal-500",    text: "text-teal-700",    light: "bg-teal-50",    border: "border-teal-200",    emoji: "🔬" },
  "SES":               { bg: "bg-teal-500",    text: "text-teal-700",    light: "bg-teal-50",    border: "border-teal-200",    emoji: "📊" },
  "Philosophie":       { bg: "bg-fuchsia-500", text: "text-fuchsia-700", light: "bg-fuchsia-50", border: "border-fuchsia-200", emoji: "🧠" },
  "Espagnol":          { bg: "bg-amber-500",   text: "text-amber-700",   light: "bg-amber-50",   border: "border-amber-200",   emoji: "🇪🇸", icon: PMTC_ICONS.langues },
  "Allemand":          { bg: "bg-emerald-600", text: "text-emerald-700", light: "bg-emerald-50", border: "border-emerald-200", emoji: "🇩🇪", icon: PMTC_ICONS.langues },
  "Arabe":             { bg: "bg-violet-500",  text: "text-violet-700",  light: "bg-violet-50",  border: "border-violet-200",  emoji: "🇸🇦", icon: PMTC_ICONS.langues },
  "Python":            { bg: "bg-sky-600",     text: "text-sky-700",     light: "bg-sky-50",     border: "border-sky-200",     emoji: "🐍" },
  "Enseignement Scientifique": { bg: "bg-cyan-500",  text: "text-cyan-700",  light: "bg-cyan-50",  border: "border-cyan-200",  emoji: "🔬" },
  "Maths Expertes":    { bg: "bg-indigo-600",  text: "text-indigo-700",  light: "bg-indigo-50", border: "border-indigo-200", emoji: "Σ" },
  "Maths Complémentaires": { bg: "bg-blue-400", text: "text-blue-700",    light: "bg-blue-50",   border: "border-blue-200",  emoji: "➗" },
  "Grand Oral":        { bg: "bg-rose-600",    text: "text-rose-700",    light: "bg-rose-50",   border: "border-rose-200",  emoji: "🎤" },
};

// Level dot colors (ordered 6ème → 1ère)
export const LEVEL_COLORS = {
  "6ème": { dot: "bg-lime-400",   label: "bg-lime-100 text-lime-700 border-lime-300" },
  "5ème": { dot: "bg-yellow-400", label: "bg-yellow-100 text-yellow-700 border-yellow-300" },
  "4ème": { dot: "bg-orange-400", label: "bg-orange-100 text-orange-700 border-orange-300" },
  "3ème": { dot: "bg-red-400",    label: "bg-red-100 text-red-700 border-red-300" },
  "2nde": { dot: "bg-violet-400", label: "bg-violet-100 text-violet-700 border-violet-300" },
  "1ère": { dot: "bg-indigo-500", label: "bg-indigo-100 text-indigo-700 border-indigo-300" },
  "Terminale": { dot: "bg-pink-500", label: "bg-pink-100 text-pink-700 border-pink-300" },
};

export function getSubjectsForLevel(level) {
  return SUBJECTS[level] || [];
}

export function getChaptersForSubject(subject, level) {
  return CHAPTERS[subject]?.[level] || [];
}