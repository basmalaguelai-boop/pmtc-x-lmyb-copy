// Chapitres complémentaires des programmes officiels (collège et lycée).
//
// Les référentiels de src/lib/curriculum/* couvrent l'essentiel du collège mais
// restaient partiels au lycée : un élève de Première ou de Terminale ne trouvait
// pas tous les chapitres de son programme. Ce module apporte les chapitres
// manquants ; il est fusionné au chargement de l'arborescence des matières
// (matiereTreeData), sans doublon et sans toucher aux référentiels existants.
//
// Forme identique aux référentiels : subParts > items { label, module, … }.

const M = (label) => ({ label, module: "math-exercice" });
const S = (label, subject) => ({ label, module: "science-module", subject });
const H = (label, discipline) => ({ label, module: "hist-geo", discipline });
const L = (label, subject) => ({ label, module: "library", subject });
const LEX = (label, subject) => ({ label, module: "lexique", subject });

export const EXTRA_CURRICULUM = {
  // ─────────────────────────── Mathématiques ───────────────────────────
  maths: {
    "1ère": {
      subParts: [
        {
          name: "Algèbre", emoji: "🔢", color: "#3B82F6",
          items: [
            M("Second degré : forme canonique et racines"),
            M("Signe d'un trinôme et inéquations du second degré"),
            M("Suites arithmétiques et géométriques"),
            M("Somme des termes d'une suite"),
            M("Sens de variation d'une suite"),
          ],
        },
        {
          name: "Analyse", emoji: "📈", color: "#8B5CF6",
          items: [
            M("Nombre dérivé et équation de la tangente"),
            M("Fonction dérivée et règles de dérivation"),
            M("Dérivée et sens de variation"),
            M("Fonctions trigonométriques (cosinus, sinus)"),
            M("Équations et inéquations trigonométriques"),
          ],
        },
        {
          name: "Géométrie", emoji: "📐", color: "#0EA5E9",
          items: [
            M("Géométrie repérée : équation d'une droite"),
            M("Cercle : équation et propriétés"),
            M("Produit scalaire et orthogonalité"),
            M("Applications du produit scalaire (longueurs et angles)"),
          ],
        },
        {
          name: "Probabilités & statistiques", emoji: "🎲", color: "#14B8A6",
          items: [
            M("Probabilité conditionnelle"),
            M("Arbres pondérés et formule des probabilités totales"),
            M("Indépendance de deux événements"),
            M("Variable aléatoire : espérance et variance"),
            M("Répétition d'expériences identiques et indépendantes"),
          ],
        },
        {
          name: "Algorithmique", emoji: "💻", color: "#F59E0B",
          items: [
            M("Boucles et conditions en Python"),
            M("Simuler une expérience aléatoire"),
            M("Calculer les termes d'une suite par programme"),
          ],
        },
      ],
    },
    "Terminale": {
      subParts: [
        {
          name: "Analyse", emoji: "📈", color: "#8B5CF6",
          items: [
            M("Primitives d'une fonction"),
            M("Calcul intégral et aire sous la courbe"),
            M("Équations différentielles y' = ay + b"),
            M("Fonctions sinus et cosinus : dérivées et variations"),
            M("Limites de fonctions et asymptotes"),
            M("Dérivée d'une fonction composée"),
            M("Convexité et point d'inflexion"),
          ],
        },
        {
          name: "Algèbre & combinatoire", emoji: "🔢", color: "#3B82F6",
          items: [
            M("Combinatoire et dénombrement"),
            M("Coefficients binomiaux et triangle de Pascal"),
            M("Limite et convergence d'une suite"),
            M("Raisonnement par récurrence"),
          ],
        },
        {
          name: "Géométrie dans l'espace", emoji: "📐", color: "#0EA5E9",
          items: [
            M("Vecteurs et droites de l'espace"),
            M("Plans de l'espace et équation cartésienne"),
            M("Orthogonalité dans l'espace"),
            M("Distance d'un point à un plan"),
          ],
        },
        {
          name: "Probabilités", emoji: "🎲", color: "#14B8A6",
          items: [
            M("Probabilités conditionnelles en Terminale"),
            M("Loi binomiale et coefficients binomiaux"),
            M("Loi des grands nombres et concentration"),
            M("Intervalle de fluctuation asymptotique"),
          ],
        },
        {
          name: "Algorithmique & méthodes numériques", emoji: "💻", color: "#F59E0B",
          items: [
            M("Algorithmes et probabilités"),
            M("Méthode de dichotomie"),
            M("Suites et méthodes itératives"),
          ],
        },
      ],
    },
  },

  // ─────────────────────── Physique-Chimie ───────────────────────
  spc: {
    "2nde": {
      subParts: [
        {
          name: "Constitution et transformations de la matière", emoji: "🧪", color: "#10B981",
          items: [
            S("Modélisation de l'atome et configuration électronique", "Physique-Chimie"),
            S("Le tableau périodique des éléments", "Physique-Chimie"),
            S("Molécules : schéma de Lewis", "Physique-Chimie"),
            S("Équation de réaction et stœchiométrie", "Physique-Chimie"),
            S("Tests d'identification des espèces chimiques", "Physique-Chimie"),
          ],
        },
        {
          name: "Mouvement et interactions", emoji: "🏃", color: "#6366F1",
          items: [
            S("Décrire un mouvement : référentiel et vitesse", "Physique-Chimie"),
            S("Actions mécaniques et modélisation par une force", "Physique-Chimie"),
            S("Principe d'inertie", "Physique-Chimie"),
            S("Gravitation universelle et poids", "Physique-Chimie"),
          ],
        },
        {
          name: "Ondes et signaux", emoji: "🔊", color: "#F59E0B",
          items: [
            S("Émission et perception d'un son", "Physique-Chimie"),
            S("Signaux, période et fréquence", "Physique-Chimie"),
            S("Vision et image : lentille convergente", "Physique-Chimie"),
            S("Circuits électriques : série et dérivation", "Physique-Chimie"),
            S("Capteurs électriques et conversion", "Physique-Chimie"),
          ],
        },
        {
          name: "Mesures et incertitudes", emoji: "📏", color: "#0EA5E9",
          items: [
            S("Mesures et incertitudes", "Physique-Chimie"),
            S("Chiffres significatifs et unités", "Physique-Chimie"),
          ],
        },
      ],
    },
    "1ère": {
      subParts: [
        {
          name: "Constitution et transformations de la matière", emoji: "🧪", color: "#10B981",
          items: [
            S("Avancement et tableau d'avancement", "Physique-Chimie"),
            S("Réactif limitant et bilan de matière", "Physique-Chimie"),
            S("Dosages par titrage", "Physique-Chimie"),
            S("Spectroscopie infrarouge et RMN", "Physique-Chimie"),
            S("Modélisation des transformations acide-base", "Physique-Chimie"),
            S("Oxydoréduction : couples et demi-équations", "Physique-Chimie"),
            S("Structure et propriétés des espèces chimiques", "Physique-Chimie"),
          ],
        },
        {
          name: "Mouvement et interactions", emoji: "🏃", color: "#6366F1",
          items: [
            S("Vecteur vitesse et vecteur accélération", "Physique-Chimie"),
            S("Mouvement rectiligne uniformément accéléré", "Physique-Chimie"),
            S("Interactions fondamentales", "Physique-Chimie"),
            S("Champ électrique et champ magnétique", "Physique-Chimie"),
            S("Mouvement d'un système dans un champ uniforme", "Physique-Chimie"),
          ],
        },
        {
          name: "Ondes et signaux", emoji: "🔊", color: "#F59E0B",
          items: [
            S("Ondes mécaniques et célérité", "Physique-Chimie"),
            S("Intensité et niveau sonore", "Physique-Chimie"),
            S("Lentilles minces et formation des images", "Physique-Chimie"),
            S("Lumière, couleurs et spectres", "Physique-Chimie"),
            S("Circuits électriques : loi des mailles et loi des nœuds", "Physique-Chimie"),
          ],
        },
        {
          name: "Énergie : conversions et transferts", emoji: "⚡", color: "#8B5CF6",
          items: [
            S("Aspects énergétiques des phénomènes électriques", "Physique-Chimie"),
            S("Bilan thermique et capacité thermique", "Physique-Chimie"),
            S("Transferts d'énergie et rendement", "Physique-Chimie"),
          ],
        },
      ],
    },
    "Terminale": {
      subParts: [
        {
          name: "Constitution et transformations de la matière", emoji: "🧪", color: "#10B981",
          items: [
            S("Suivi temporel : vitesse de réaction", "Physique-Chimie"),
            S("Temps de demi-réaction et loi de vitesse", "Physique-Chimie"),
            S("Quotient de réaction et constante d'équilibre", "Physique-Chimie"),
            S("Acides et bases : pH, Ka et diagramme de prédominance", "Physique-Chimie"),
            S("Réactions acide-base et titrage", "Physique-Chimie"),
            S("Évolution spontanée : piles et oxydoréduction", "Physique-Chimie"),
            S("Électrolyse et transformations forcées", "Physique-Chimie"),
            S("Analyse spectrale : IR, RMN et spectrométrie de masse", "Physique-Chimie"),
            S("Catalyse et mécanismes réactionnels", "Physique-Chimie"),
          ],
        },
        {
          name: "Mouvement et interactions", emoji: "🏃", color: "#6366F1",
          items: [
            S("Chute libre et projectile dans un champ uniforme", "Physique-Chimie"),
            S("Mouvement dans un champ électrique", "Physique-Chimie"),
            S("Mouvement circulaire et satellite (lois de Kepler)", "Physique-Chimie"),
            S("Écoulement d'un fluide : débit et relation de Bernoulli", "Physique-Chimie"),
          ],
        },
        {
          name: "Ondes et signaux", emoji: "🔊", color: "#F59E0B",
          items: [
            S("Ondes mécaniques : célérité et propagation", "Physique-Chimie"),
            S("Niveau d'intensité sonore et atténuation", "Physique-Chimie"),
            S("Effet Doppler", "Physique-Chimie"),
            S("Diffraction et interférences", "Physique-Chimie"),
            S("Lunette astronomique et image", "Physique-Chimie"),
            S("Dipôle RC : réponse à un échelon de tension", "Physique-Chimie"),
            S("Dipôle RL et bobine", "Physique-Chimie"),
          ],
        },
      ],
    },
  },

  // ─────────────────────────────── SVT ───────────────────────────────
  svt: {
    "2nde": {
      subParts: [
        {
          name: "La Terre, la vie et l'organisation du vivant", emoji: "🌿", color: "#10B981",
          items: [
            S("L'organisme pluricellulaire : cellules spécialisées", "SVT"),
            S("Tissus, organes et organisme", "SVT"),
            S("Le métabolisme des cellules", "SVT"),
            S("Photosynthèse et respiration cellulaire", "SVT"),
            S("La biodiversité à toutes les échelles", "SVT"),
            S("Dynamique de la biodiversité", "SVT"),
          ],
        },
        {
          name: "Enjeux planétaires contemporains", emoji: "🌍", color: "#0EA5E9",
          items: [
            S("La Terre, une planète habitée", "SVT"),
            S("Conditions d'habitabilité et exoplanètes", "SVT"),
            S("Ressources naturelles et gestion durable", "SVT"),
            S("Changement climatique et activités humaines", "SVT"),
          ],
        },
        {
          name: "Corps humain et santé", emoji: "🫀", color: "#F43F5E",
          items: [
            S("Alimentation et activité physique", "SVT"),
            S("Comportements responsables et santé", "SVT"),
          ],
        },
      ],
    },
    "1ère": {
      subParts: [
        {
          name: "Transmission, variation et expression du patrimoine génétique", emoji: "🧬", color: "#8B5CF6",
          items: [
            S("Mitose et division cellulaire", "SVT"),
            S("Méiose et brassage génétique", "SVT"),
            S("Mutations et diversité génétique", "SVT"),
            S("Expression de l'information génétique : transcription et traduction", "SVT"),
          ],
        },
        {
          name: "La dynamique interne de la Terre", emoji: "🌋", color: "#F59E0B",
          items: [
            S("Structure interne du globe", "SVT"),
            S("Tectonique des plaques et mobilité", "SVT"),
            S("Zones de divergence et dorsales", "SVT"),
            S("Zones de convergence et subduction", "SVT"),
            S("Séismes et volcans : aléas et risques", "SVT"),
          ],
        },
        {
          name: "Écosystèmes et services environnementaux", emoji: "🌱", color: "#14B8A6",
          items: [
            S("Flux de matière et d'énergie dans un écosystème", "SVT"),
            S("Interactions entre espèces", "SVT"),
            S("Services écosystémiques", "SVT"),
          ],
        },
        {
          name: "Corps humain et santé", emoji: "🫀", color: "#F43F5E",
          items: [
            S("Variation génétique et santé", "SVT"),
            S("Le système immunitaire", "SVT"),
            S("Vaccination et mémoire immunitaire", "SVT"),
          ],
        },
      ],
    },
    "Terminale": {
      subParts: [
        {
          name: "Génétique et évolution", emoji: "🧬", color: "#8B5CF6",
          items: [
            S("Origine du génotype des individus", "SVT"),
            S("Transferts horizontaux et diversification du vivant", "SVT"),
            S("Reproduction sexuée et diversification", "SVT"),
            S("Anomalies chromosomiques et santé", "SVT"),
            S("Génétique des populations", "SVT"),
            S("Évolution humaine : primates et génomes", "SVT"),
          ],
        },
        {
          name: "À la recherche du passé géologique", emoji: "🪨", color: "#F59E0B",
          items: [
            S("Datation relative et chronologie", "SVT"),
            S("Datation absolue et radioactivité", "SVT"),
            S("Temps géologiques et crises biologiques", "SVT"),
            S("Les enveloppes internes de la Terre", "SVT"),
          ],
        },
        {
          name: "De la plante sauvage à la plante domestiquée", emoji: "🌾", color: "#10B981",
          items: [
            S("Organisation de la plante sauvage", "SVT"),
            S("Reproduction de la plante", "SVT"),
            S("De la plante sauvage à la plante domestiquée", "SVT"),
            S("Nutrition et symbiose", "SVT"),
          ],
        },
        {
          name: "Corps humain et santé", emoji: "🫀", color: "#F43F5E",
          items: [
            S("Comportements et stress", "SVT"),
            S("Mouvement et système nerveux", "SVT"),
          ],
        },
        {
          name: "Écosystèmes et changement global", emoji: "🌍", color: "#0EA5E9",
          items: [
            S("Dynamique des écosystèmes", "SVT"),
            S("Changement climatique et biodiversité", "SVT"),
          ],
        },
      ],
    },
  },

  // ───────────────────────── Histoire-Géographie ─────────────────────────
  histGeo: {
    "2nde": {
      subParts: [
        {
          name: "Histoire — Le monde méditerranéen", emoji: "🏛️", color: "#F59E0B",
          items: [
            H("La Méditerranée antique : empreintes grecques et romaines", "histoire"),
            H("La Méditerranée médiévale : espace d'échanges", "histoire"),
          ],
        },
        {
          name: "Histoire — XVe-XVIIIe siècles", emoji: "⛵", color: "#D97706",
          items: [
            H("L'ouverture atlantique et les grandes découvertes", "histoire"),
            H("Renaissance, humanisme et réformes religieuses", "histoire"),
            H("L'État moderne en France (XVIe-XVIIe siècles)", "histoire"),
            H("Les Lumières et la diffusion des idées", "histoire"),
          ],
        },
        {
          name: "Géographie — Sociétés et environnements", emoji: "🗺️", color: "#0EA5E9",
          items: [
            H("Des équilibres fragiles : risques et sociétés", "geographie"),
            H("Ressources et environnement", "geographie"),
            H("Les mobilités généralisées", "geographie"),
          ],
        },
      ],
    },
    "1ère": {
      subParts: [
        {
          name: "Histoire — L'Europe face aux révolutions", emoji: "🏛️", color: "#F59E0B",
          items: [
            H("La Révolution française et l'Empire (1789-1815)", "histoire"),
            H("L'Europe entre restauration et révolution (1814-1848)", "histoire"),
            H("La France dans l'Europe des nationalités (1848-1871)", "histoire"),
          ],
        },
        {
          name: "Histoire — La Troisième République et la Grande Guerre", emoji: "⚔️", color: "#D97706",
          items: [
            H("La Troisième République avant 1914", "histoire"),
            H("L'empire colonial français", "histoire"),
            H("La Première Guerre mondiale (1914-1918)", "histoire"),
            H("Les sorties de guerre et le bilan", "histoire"),
          ],
        },
        {
          name: "Géographie — Dynamiques territoriales", emoji: "🗺️", color: "#0EA5E9",
          items: [
            H("La métropolisation : un processus mondial", "geographie"),
            H("Une diversification des espaces et des acteurs de production", "geographie"),
            H("Les espaces ruraux : multifonctionnalité ou fragmentation ?", "geographie"),
            H("La Chine : des recompositions spatiales multiples", "geographie"),
          ],
        },
      ],
    },
    "Terminale": {
      subParts: [
        {
          name: "Histoire — Guerres et totalitarismes", emoji: "⚔️", color: "#F59E0B",
          items: [
            H("Fragilités des démocraties et totalitarismes (1929-1945)", "histoire"),
            H("La Seconde Guerre mondiale : violences de masse et génocide", "histoire"),
          ],
        },
        {
          name: "Histoire — Le monde depuis 1945", emoji: "🌐", color: "#D97706",
          items: [
            H("La multiplication des acteurs internationaux (1945-1970)", "histoire"),
            H("Les remises en cause des années 1970-1990", "histoire"),
            H("Le monde depuis 1990 : coopérations et conflits", "histoire"),
          ],
        },
        {
          name: "Géographie — La mondialisation", emoji: "🗺️", color: "#0EA5E9",
          items: [
            H("Mers et océans au cœur de la mondialisation", "geographie"),
            H("Dynamiques territoriales et tensions dans la mondialisation", "geographie"),
            H("L'Union européenne : des dynamiques contradictoires", "geographie"),
            H("La France : territoires et aménagement", "geographie"),
          ],
        },
      ],
    },
  },

  // ──────────────────────────── Langues vivantes ────────────────────────────
  langues: {
    "6ème": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Le pluriel et les articles", "Anglais"),
            L("Le génitif (possessif)", "Anglais"),
            L("There is / there are", "Anglais"),
          ],
        },
        {
          name: "Lexique", emoji: "💬", color: "#14B8A6",
          items: [LEX("La maison et la vie quotidienne", "Anglais"), LEX("Les animaux", "Anglais")],
        },
      ],
    },
    "5ème": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Le futur avec will", "Anglais"),
            L("Le comparatif", "Anglais"),
            L("Prétérit régulier et irrégulier", "Anglais"),
          ],
        },
        {
          name: "Lexique", emoji: "💬", color: "#14B8A6",
          items: [LEX("La nourriture et les repas", "Anglais"), LEX("Les vêtements", "Anglais")],
        },
      ],
    },
    "4ème": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Les questions (wh- questions)", "Anglais"),
            L("Le superlatif", "Anglais"),
            L("Le past perfect", "Anglais"),
          ],
        },
        {
          name: "Lexique", emoji: "💬", color: "#14B8A6",
          items: [LEX("Les médias et la communication", "Anglais"), LEX("L'environnement", "Anglais")],
        },
      ],
    },
    "3ème": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Le futur et les projets", "Anglais"),
            L("Le conditionnel", "Anglais"),
            L("Le discours rapporté", "Anglais"),
          ],
        },
        {
          name: "Lexique", emoji: "💬", color: "#14B8A6",
          items: [LEX("Les études et les métiers", "Anglais"), LEX("Les voyages et les transports", "Anglais")],
        },
      ],
    },
    "2nde": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Les temps du passé : récit et description", "Anglais"),
            L("Les modaux et la nuance", "Anglais"),
            L("Exprimer l'hypothèse", "Anglais"),
          ],
        },
        {
          name: "Espagnol", emoji: "🇪🇸", color: "#F97316",
          items: [
            L("Les temps du passé (pretérito, imperfecto)", "Espagnol"),
            L("Le subjonctif présent", "Espagnol"),
            L("Ser, estar et hay", "Espagnol"),
          ],
        },
        {
          name: "Allemand", emoji: "🇩🇪", color: "#DC2626",
          items: [
            L("Les cas et les déclinaisons", "Allemand"),
            L("Le parfait et le prétérit", "Allemand"),
            L("Les prépositions mixtes", "Allemand"),
          ],
        },
      ],
    },
    "1ère": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Le subjonctif et l'expression du souhait", "Anglais"),
            L("La voix passive et ses emplois", "Anglais"),
            L("Connecteurs logiques et argumentation", "Anglais"),
          ],
        },
        {
          name: "Espagnol", emoji: "🇪🇸", color: "#F97316",
          items: [
            L("Le subjonctif et l'expression du souhait", "Espagnol"),
            L("La voix passive et le passif réfléchi", "Espagnol"),
            L("Connecteurs logiques et argumentation", "Espagnol"),
          ],
        },
        {
          name: "Allemand", emoji: "🇩🇪", color: "#DC2626",
          items: [
            L("Le subjonctif II (Konjunktiv II)", "Allemand"),
            L("La voix passive (Passiv)", "Allemand"),
            L("Les connecteurs et la subordonnée", "Allemand"),
          ],
        },
      ],
    },
    "Terminale": {
      subParts: [
        {
          name: "Anglais", emoji: "🇬🇧", color: "#0EA5E9",
          items: [
            L("Nuancer un propos : modaux et adverbes", "Anglais"),
            L("Synthèse de documents et essai argumenté", "Anglais"),
            L("Oral : présenter et défendre une notion", "Anglais"),
          ],
        },
        {
          name: "Espagnol", emoji: "🇪🇸", color: "#F97316",
          items: [
            L("Nuancer un propos : ser/estar et modaux", "Espagnol"),
            L("Synthèse de documents et essai argumenté", "Espagnol"),
            L("Oral : présenter et défendre une notion", "Espagnol"),
          ],
        },
        {
          name: "Allemand", emoji: "🇩🇪", color: "#DC2626",
          items: [
            L("Nuancer un propos : particules modales", "Allemand"),
            L("Synthèse de documents et essai argumenté", "Allemand"),
            L("Oral : présenter et défendre une notion", "Allemand"),
          ],
        },
      ],
    },
  },
};

// ─────────────────────────── SES (nouvelle matière) ───────────────────────────
export const SES_CURRICULUM = {
  "2nde": {
    subParts: [
      {
        name: "Science économique", emoji: "📊", color: "#14B8A6",
        items: [
          S("Ménages et consommation", "SES"),
          S("Entreprises et production", "SES"),
          S("Marchés et prix", "SES"),
        ],
      },
      {
        name: "Sociologie et science politique", emoji: "👥", color: "#8B5CF6",
        items: [
          S("La socialisation : normes et valeurs", "SES"),
          S("Opinion publique et médias", "SES"),
          S("Groupes et réseaux sociaux", "SES"),
        ],
      },
      {
        name: "Regards croisés", emoji: "🔎", color: "#F59E0B",
        items: [S("Le numérique et la vie sociale", "SES")],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Science économique", emoji: "📊", color: "#14B8A6",
        items: [
          S("Le marché et ses imperfections", "SES"),
          S("Monnaie et financement de l'économie", "SES"),
          S("L'entreprise et ses parties prenantes", "SES"),
        ],
      },
      {
        name: "Sociologie", emoji: "👥", color: "#8B5CF6",
        items: [
          S("Socialisation et instances de socialisation", "SES"),
          S("Déviance et contrôle social", "SES"),
          S("Stratification et classes sociales", "SES"),
          S("Mobilité sociale et reproduction", "SES"),
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Science économique", emoji: "📊", color: "#14B8A6",
        items: [
          S("Sources et défis de la croissance", "SES"),
          S("Fondements et limites du commerce international", "SES"),
          S("Comment lutter contre le chômage ?", "SES"),
          S("Les politiques économiques", "SES"),
        ],
      },
      {
        name: "Sociologie", emoji: "👥", color: "#8B5CF6",
        items: [
          S("La structure sociale aujourd'hui", "SES"),
          S("École et inégalités", "SES"),
        ],
      },
      {
        name: "Regards croisés", emoji: "🔎", color: "#F59E0B",
        items: [
          S("L'action publique pour l'environnement", "SES"),
          S("Entreprise, responsabilité et engagement", "SES"),
        ],
      },
    ],
  },
};

// ─────────────────── NSI (spécialité numérique) ───────────────────
export const NSI_CURRICULUM = {
  "1ère": {
    subParts: [
      {
        name: "Représentation et programmation", emoji: "💻", color: "#6366F1",
        items: [
          S("Représentation binaire des données", "NSI"),
          S("Types construits : listes, tuples, dictionnaires", "NSI"),
          S("Boucles, conditions et fonctions en Python", "NSI"),
          S("Algorithmes de parcours et de tri", "NSI"),
        ],
      },
      {
        name: "Architecture et réseaux", emoji: "🌐", color: "#0EA5E9",
        items: [
          S("Composants d'un ordinateur et système d'exploitation", "NSI"),
          S("Réseaux : protocoles et adressage IP", "NSI"),
          S("Le Web : HTML, CSS et interactions", "NSI"),
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Structures de données", emoji: "🧱", color: "#6366F1",
        items: [
          S("Piles et files", "NSI"),
          S("Arbres binaires et arbres binaires de recherche", "NSI"),
          S("Graphes : représentation et parcours", "NSI"),
        ],
      },
      {
        name: "Bases de données et algorithmique", emoji: "🗄️", color: "#14B8A6",
        items: [
          S("Bases de données relationnelles et SQL", "NSI"),
          S("Recherche dichotomique et complexité", "NSI"),
          S("Algorithmes de tri et leur complexité", "NSI"),
          S("Programmation orientée objet en Python", "NSI"),
        ],
      },
    ],
  },
};

// ─────────────────── Enseignement scientifique (tronc commun) ───────────────────
export const ENS_SCI_CURRICULUM = {
  "1ère": {
    subParts: [
      {
        name: "Une longue histoire de la matière", emoji: "🔬", color: "#6366F1",
        items: [
          S("Les éléments chimiques dans l'Univers", "Enseignement scientifique"),
          S("Le rayonnement solaire et la Terre", "Enseignement scientifique"),
          S("Le bilan radiatif terrestre", "Enseignement scientifique"),
        ],
      },
      {
        name: "Le Soleil et la production d'énergie", emoji: "☀️", color: "#F59E0B",
        items: [
          S("Énergie solaire et photosynthèse", "Enseignement scientifique"),
          S("Conversion et stockage de l'énergie", "Enseignement scientifique"),
        ],
      },
      {
        name: "Une histoire du vivant", emoji: "🧬", color: "#10B981",
        items: [S("Biodiversité et évolution", "Enseignement scientifique")],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Science, climat et société", emoji: "🌍", color: "#0EA5E9",
        items: [
          S("Le climat de la Terre et son évolution", "Enseignement scientifique"),
          S("L'effet de serre et le réchauffement", "Enseignement scientifique"),
          S("Les modèles climatiques", "Enseignement scientifique"),
        ],
      },
      {
        name: "Une histoire du vivant", emoji: "🧬", color: "#10B981",
        items: [
          S("Théorie de l'évolution et diversité du vivant", "Enseignement scientifique"),
          S("Santé humaine et écosystèmes", "Enseignement scientifique"),
        ],
      },
      {
        name: "Physique et numérique", emoji: "💻", color: "#8B5CF6",
        items: [
          S("Décroissance radioactive", "Enseignement scientifique"),
          S("Le son, la musique et le numérique", "Enseignement scientifique"),
        ],
      },
    ],
  },
};