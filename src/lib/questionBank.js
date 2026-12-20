// Banque de questions figée par œuvre — Active Recall grading
// Chaque question: question, keywords (notation), correction (bullets), modelAnswer

export const QUESTION_BANK = {
  "la-parure": [
    {
      question: "Comment Maupassant construit-il l'ironie tragique du dénouement de La Parure ?",
      keywords: ["ironie tragique", "malentendu", "rétroactif", "500 francs", "chute", "sacrifice"],
      correction: [
        "✓ Bien identifié : le malentendu sur la fausseté de la parure",
        "✓ La chute brève et frappante (une seule réplique)",
        "✗ Manque : l'effet rétroactif qui change le sens de tout le récit",
        "✗ Manque : le contraste entre 36 000 francs de dette et 500 francs de valeur réelle",
      ],
      modelAnswer: "Maupassant construit une ironie tragique magistrale en faisant reposer tout le récit sur un malentendu que le lecteur ignore jusqu'au dernier paragraphe. Pendant dix ans, les Loisel se ruinent pour remplacer une parure qui n'en valait pas le prix. Le dénouement est d'une brutalité stylistique remarquable : une seule réplique de Mme Forestier — « La mienne était fausse ! Elle valait au plus cinq cents francs ! » — suffit à anéantir le sacrifice d'une décennie. L'ironie opère rétroactivement : la révélation finale change le sens de tout le récit, et le lecteur comprend que la souffrance était vaine. C'est le propre de l'ironie tragique : le destin se moque des hommes.",
    },
    {
      question: "Quelle est la fonction du bijou dans La Parure ?",
      keywords: ["désir", "transaction sociale", "perte", "révélation", "vanité", "apparence"],
      correction: [
        "✓ Le bijou comme objet de désir (luxue rêvé)",
        "✓ Sa fonction de révélation (fausseté = vanité des apparences)",
        "✗ Manque : la dimension de transaction sociale (entrée dans le monde élégant)",
        "✗ Manque : le bijou comme moteur narratif",
      ],
      modelAnswer: "Le bijou occupe une fonction centrale et polysémique dans La Parure. D'abord objet de désir, il incarne tout ce que Mathilde rêve d'être : élégante, riche, admirée. Ensuite, il devient un objet de transaction sociale — sans lui, Mathilde ne peut entrer dans le monde élégant de la soirée. Mais c'est aussi un objet de perte : sa disparition déclenche la chute tragique du récit. Enfin, sa fausseté, révélée à la fin, en fait un objet de révélation : il met à nu la vanité des apparences et l'absurdité du sacrifice des Loisel. Le bijou est donc à la fois moteur narratif et symbole thématique.",
    },
    {
      question: "En quoi Mathilde Loisel incarne-t-elle les travers de la société bourgeoise chez Maupassant ?",
      keywords: ["vanité", "insatisfaction", "apparence", "orgueil", "ambition sociale", "illusion"],
      correction: [
        "✓ La vanité comme trait dominant",
        "✓ L'insatisfaction permanente de sa condition",
        "✗ Manque : la critique sociale (société bourgeoise en décomposition)",
        "✗ Manque : l'illusion du paraître vs l'être",
      ],
      modelAnswer: "Mathilde Loisel incarne les travers de la bourgeoisie modeste du XIXe siècle : la vanité, l'insatisfaction et l'obsession des apparences. Élevée « comme par une erreur du destin » dans une famille d'employés, elle rêve constamment de luxe et de grandeur, refusant sa condition. Son orgueil la pousse à emprunter une parure qu'elle ne peut assumer, et son incapacité à avouer la perte révèle une société où le paraître prime sur l'être. Maupassant critique ainsi une bourgeoisie obsédée par le statut social, où le mensonge et la dette sont préférés à la vérité. Mathilde est le symptôme d'une société en décomposition morale.",
    },
  ],
  "dernier-jour-condamne": [
    {
      question: "Pourquoi le narrateur du Dernier Jour d'un Condamné n'a-t-il ni nom ni crime précis ?",
      keywords: ["universalisation", "anonyme", "empathie", "sensationnel", "argumentative", "peine de mort"],
      correction: [
        "✓ L'universalisation : n'importe quel condamné pourrait parler",
        "✓ Le refus du sensationnel",
        "✗ Manque : l'effet d'empathie (identification du lecteur)",
        "✗ Manque : la stratégie argumentative (Hugo vise la loi, pas un cas)",
      ],
      modelAnswer: "Le narrateur du Dernier Jour d'un Condamné n'a ni nom ni crime précis — c'est un choix délibéré de Victor Hugo. En rendant le condamné anonyme, Hugo universalise son sort : n'importe quel condamné à mort pourrait tenir ce journal. Le refus de nommer le crime est stratégique : si le crime était précisé, le lecteur pourrait juger si la peine est méritée. Or Hugo veut que le lecteur s'interroge sur la peine de mort elle-même, indépendamment du crime. Cette anonymisation produit un effet d'empathie maximal et fait de l'œuvre un réquisitoire universel contre la peine capitale.",
    },
    {
      question: "Comment Hugo construit-il le pathétique dans Le Dernier Jour d'un Condamné ?",
      keywords: ["angoisse", "Marie", "séparation", "journal intime", "pitié", "émotion"],
      correction: [
        "✓ L'angoisse grandissante du condamné",
        "✓ La séparation avec Marie (figure pathétique)",
        "✗ Manque : le format journal intime qui rend la souffrance palpable",
        "✗ Manque : la fonction du pathétique (émouvoir pour convaincre)",
      ],
      modelAnswer: "Hugo construit le pathétique du Dernier Jour d'un Condamné par plusieurs procédés. D'abord, l'angoisse grandissante du narrateur, jour après jour, crée une tension insoutenable. Ensuite, la figure de Marie, la fille du condamné, incarne l'innocence brisée : la scène des retrouvailles en prison est l'un des moments les plus émouvants du récit. Le format du journal intime rend la souffrance intime et palpable : le lecteur est plongé dans la conscience du condamné. Ce pathétique n'est pas gratuit : il sert l'argumentation. Hugo émeut le lecteur pour le rendre hostile à la peine de mort — la pitié est l'arme du réquisitoire.",
    },
    {
      question: "En quoi Le Dernier Jour d'un Condamné est-il un réquisitoire contre la peine de mort ?",
      keywords: ["réquisitoire", "peine de mort", "abolition", "indignation", "préface", "engagement"],
      correction: [
        "✓ Le ton véhément et indigné",
        "✓ La préface explicite l'engagement abolitionniste",
        "✗ Manque : l'argumentation (la loi est visée, pas un cas individuel)",
        "✗ Manque : le pathétique comme arme de conviction",
      ],
      modelAnswer: "Le Dernier Jour d'un Condamné est un réquisitoire contre la peine de mort par sa construction même. Le pathétique domine : l'angoisse du condamné, la séparation avec Marie, l'attente de la mort émeuvent profondément le lecteur. Le ton est souvent véhément et indigné : Hugo dénonce l'inhumanité d'une justice qui tue froidement. La préface explicite l'engagement : « Tant qu'il y aura sur la terre des têtes à couper, je demanderai la suppression de la peine de mort. » Le format journal intime rend la souffrance palpable, et l'anonymisation du narrateur universalise le propos : Hugo ne vise pas un cas individuel mais la loi elle-même.",
    },
  ],
  "enfant-noir": [
    {
      question: "Comment s'exprime la double culture dans L'Enfant Noir de Camara Laye ?",
      keywords: ["école", "coranique", "française", "malinké", "animisme", "départ", "France"],
      correction: [
        "✓ L'école : coranique puis française, deux mondes",
        "✓ Les croyances : animisme traditionnel vs éducation moderne",
        "✗ Manque : le départ pour la France comme aboutissement du déchirement",
        "✗ Manque : la langue comme marqueur de double culture",
      ],
      modelAnswer: "La double culture est au cœur de L'Enfant Noir. Dès l'enfance, Camara Laye est partagé entre deux mondes : la culture Malinké traditionnelle (animisme, rites du serpent, autorité maternelle) et la culture française apportée par l'école. L'école coranique puis l'école française représentent deux systèmes éducatifs distincts. La langue elle-même est double : le malinké à la maison, le français à l'école. Ce déchirement culmine avec le départ pour Conakry puis pour la France : Laye quitte son village et ses traditions pour un monde étranger. Cette double culture est à la fois une richesse et une source de nostalgie.",
    },
    {
      question: "Quel rôle joue la figure maternelle dans L'Enfant Noir ?",
      keywords: ["puissante", "autoritaire", "tradition", "protectrice", "force", "respect"],
      correction: [
        "✓ La mère comme figure puissante et autoritaire",
        "✓ Son rôle protecteur",
        "✗ Manque : elle incarne la force de la tradition africaine",
        "✗ Manque : le contraste avec le père plus sage et discret",
      ],
      modelAnswer: "La mère de Camara Laye est une figure centrale de L'Enfant Noir. Femme puissante et autoritaire, elle domine le foyer de sa présence et de sa voix. Elle incarne la force de la tradition Malinké : respect des coutumes, croyances animistes, autorité sur la famille. Son rôle est protecteur — elle veille sur ses enfants avec une tendresse vigoureuse. Elle contraste avec le père, forgeron respecté mais plus discret et sage. La mère représente l'Afrique traditionnelle que Laye quittera avec nostalgie : sa force est à la fois source d'éducation et de regret lorsqu'il part pour la France.",
    },
    {
      question: "En quoi L'Enfant Noir est-il un récit autobiographique et initiatique ?",
      keywords: ["autobiographie", "première personne", "initiation", "formation", "enfance", "adulte"],
      correction: [
        "✓ Le récit à la première personne (autobiographie)",
        "✓ Le parcours de formation (initiation)",
        "✗ Manque : le passage de l'enfance à l'âge adulte",
        "✗ Manque : la dimension de quête identitaire",
      ],
      modelAnswer: "L'Enfant Noir est à la fois autobiographique et initiatique. Le récit à la première personne, inspiré de la propre enfance de Camara Laye en Guinée, satisfait les critères de l'autobiographie : l'auteur raconte sa vie avec rétrospection et sincérité. Mais c'est aussi un roman initiatique : le narrateur grandit, découvre le monde, passe des traditions villageoises à l'école moderne, puis quitte l'Afrique pour la France. Ce parcours de formation, de l'enfance protégée à l'exil adulte, constitue une véritable initiation. Le récit trace une quête identitaire entre deux cultures, où le narrateur devient lui-même en quittant ce qui l'a formé.",
    },
  ],
  "antigone": [
    {
      question: "En quoi Antigone est-elle une héroïne tragique ?",
      keywords: ["idéal", "intransigeant", "refus", "mort", "destin", "prologue", "liberté"],
      correction: [
        "✓ L'idéal intransigeant : « je n'ai pas dit oui »",
        "✓ Le destin inéluctable annoncé par le Prologue",
        "✗ Manque : la liberté ultime dans le choix de la mort",
        "✗ Manque : l'affrontement au pouvoir (Créon)",
      ],
      modelAnswer: "Antigone est pleinement une héroïne tragique. Animée par un idéal intransigeant — « Moi, je n'ai pas dit oui. Je peux dire non encore à tout ce que je n'aime pas » —, elle refuse tout compromis. Elle s'affronte au pouvoir incarné par Créon, roi de Thèbes, qui représente la loi de l'État et le pragmatisme. Son destin est inéluctable : le Prologue annonce dès la première scène qu'Antigone va mourir, supprimant tout suspense. C'est la mécanique tragique, où le héros court à sa perte. Enfin, Antigone trouve dans la mort une liberté ultime : elle refuse la « petite vie » heureuse et choisit de mourir plutôt que de renoncer à son idéal.",
    },
    {
      question: "Comparez l'idéal d'Antigone et le pragmatisme de Créon.",
      keywords: ["idéal", "pragmatisme", "compromis", "incommunicabilité", "bonheur", "raison"],
      correction: [
        "✓ Antigone : l'idéal absolu et le refus",
        "✓ Créon : le pragmatisme et le compromis",
        "✗ Manque : le débat central (vivre ou avoir raison ?)",
        "✗ Manque : l'incommunicabilité entre les deux",
      ],
      modelAnswer: "L'affrontement entre Antigone et Créon est l'enjeu central de la pièce. Antigone incarne la jeunesse et l'idéal absolu : elle refuse le compromis, veut la pureté, et préfère mourir plutôt que d'accepter une vie médiocre. Créon représente le pragmatisme du pouvoir : il gouverne par la loi, accepte les compromis, et fait ce qui est nécessaire même si c'est laid. Le débat porte sur une question fondamentale : faut-il vivre (Créon) ou avoir raison (Antigone) ? Les deux positions sont irréconciliables : aucun ne convainc l'autre. C'est cette incommunicabilité qui rend la pièce tragique.",
    },
    {
      question: "Dans quelle mesure Antigone d'Anouilh échoit-elle à la France de l'Occupation ?",
      keywords: ["occupation", "résistance", "allégorie", "1944", "pouvoir", "obéissance"],
      correction: [
        "✓ La création en 1944 pendant l'Occupation",
        "✓ Antigone comme figure de la Résistance",
        "✗ Manque : Créon comme allégorie du pouvoir collaborateur",
        "✗ Manque : la question de l'obéissance à la loi vs la conscience",
      ],
      modelAnswer: "Antigone, créée en 1944 pendant l'Occupation allemande, peut se lire comme une allégorie de la Résistance. Antigone, qui brave la loi de Créon pour enterrer son frère, incarne le résistant qui refuse de se soumettre au pouvoir oppressif. Créon, roi pragmatique qui gouverne par la loi, peut représenter le pouvoir collaborateur ou l'État qui exige l'obéissance. La pièce pose la question de la conscience individuelle face à la loi de l'État : faut-il obéir à une loi injuste (Créon) ou suivre ses convictions (Antigone) ? Cette résonance historique enrichit la tragédie sans la réduire à un simple commentaire politique : Anouilh universalise le débat.",
    },
  ],
  "candide": [
    {
      question: "Comment Voltaire critique-t-il l'optimisme leibnizien dans Candide ?",
      keywords: ["Pangloss", "ridiculisé", "malheurs", "ironie", "cultiver", "jardin"],
      correction: [
        "✓ Pangloss incarne l'optimisme et est ridiculisé",
        "✓ L'accumulation de malheurs contredit la théorie",
        "✗ Manque : l'ironie voltairienne (feindre d'accepter pour détruire)",
        "✗ Manque : la conclusion « il faut cultiver notre jardin »",
      ],
      modelAnswer: "Voltaire critique l'optimisme leibnizien à travers plusieurs procédés. Pangloss incarne cette philosophie et est systématiquement ridiculisé : il maintient que « tout est pour le mieux » même après avoir été pendu, mutilé ou réduit en esclavage. Voltaire accumule les catastrophes (guerre, tremblement de terre, Inquisition, esclavage) qui contredisent frontalement la théorie. L'ironie voltairienne est l'arme principale : Voltaire feint d'accepter l'optimisme pour mieux le détruire de l'intérieur. La conclusion — « Il faut cultiver notre jardin » — remplace la spéculation philosophique par l'action concrète : c'est un rejet définitif de l'optimisme contemplatif.",
    },
    {
      question: "« Il faut cultiver notre jardin » — Quelle est la portée philosophique de cette conclusion ?",
      keywords: ["rejet", "spéculation", "travail", "action", "sagesse", "modeste"],
      correction: [
        "✓ Le rejet de l'optimisme de Pangloss",
        "✓ La valorisation du travail et de l'action",
        "✗ Manque : la sagesse modeste (se limiter à ce qu'on contrôle)",
        "✗ Manque : la conclusion ouverte (chacun trouve son jardin)",
      ],
      modelAnswer: "La conclusion de Candide — « Il faut cultiver notre jardin » — est l'une des phrases les plus célèbres de la littérature française. Sa portée philosophique est considérable. D'abord, elle marque le rejet définitif de l'optimisme leibnizien : Candide cesse de croire que « tout est pour le mieux ». Ensuite, elle valorise le travail et l'action concrète : plutôt que de spéculer sur l'origine du mal, il faut agir. C'est aussi une sagesse modeste : le « jardin » représente ce que l'homme peut contrôler face à un monde qu'il ne peut réformer. Enfin, c'est une conclusion ouverte : Voltaire propose une attitude pratique plutôt qu'une doctrine.",
    },
    {
      question: "Comment Voltaire utilise-t-il le conte philosophique pour dénoncer les injustices ?",
      keywords: ["conte", "ironie", "guerre", "esclavage", "intolérance", "satire"],
      correction: [
        "✓ Le conte comme masque (accessibilité et distance critique)",
        "✓ L'ironie et la satire comme armes",
        "✗ Manque : les cibles (guerre, esclavage, intolérance religieuse)",
        "✗ Manque : le voyage comme structure dénonciatrice",
      ],
      modelAnswer: "Voltaire utilise le conte philosophique comme un masque efficace pour dénoncer les injustices. Le format du conte — récit court, fiction accessible, personnages naïfs — permet de critiquer avec distance et ironie. Candide traverse l'Europe et les Amériques, et chaque étape est l'occasion d'une dénonciation : la guerre (chapitre III), l'Inquisition et l'autodafé à Lisbonne, l'esclavage (le nègre de Surinam), l'intolérance religieuse. L'ironie voltairienne consiste à présenter ces horreurs avec un ton apparemment neutre ou optimiste, ce qui les rend encore plus insoutenables. Le conte philosophique est ainsi l'arme parfaite de Voltaire : séduire le lecteur pour mieux le réveiller.",
    },
  ],
  "bel-ami": [
    {
      question: "En quoi Georges Duroy est-il un anti-héros ?",
      keywords: ["amoral", "cynique", "égoïste", "femmes", "manipulation", "triomphe"],
      correction: [
        "✓ L'amoralité : il trahit, ment et manipule",
        "✓ L'absence de valeurs morales",
        "✗ Manque : le triomphe du cynique (il gagne malgré ses défauts)",
        "✗ Manque : la critique sociale (une société corrompue récompense les cyniques)",
      ],
      modelAnswer: "Georges Duroy est un anti-héros emblématique du roman réaliste. Contrairement au héros traditionnel, il ne possède aucune qualité morale : il est amoral, cynique et égoïste. Il trahit ses bienfaiteurs, ment à ses maîtresses, et utilise les femmes comme des outils d'ascension sociale. Sa capacité de séduction est sa seule arme, mise au service de l'arrivisme le plus froid. Pourtant, Duroy triomphe : il devient baron, riche et puissant. Maupassant montre ainsi qu'une société corrompue récompense les cyniques : la victoire de l'amoralité constitue la critique sociale la plus cinglante du roman.",
    },
    {
      question: "Comment Maupassant dénonce-t-il le pouvoir de la presse dans Bel-Ami ?",
      keywords: ["presse", "manipulation", "opinion", "politique", "finance", "corruption"],
      correction: [
        "✓ La presse comme outil de manipulation",
        "✓ L'entremêlement presse / politique / finance",
        "✗ Manque : les articles fabriqués (Duroy écrit peu, manipule beaucoup)",
        "✗ Manque : la corruption comme système",
      ],
      modelAnswer: "Maupassant dénonce le pouvoir de la presse dans Bel-Ami en montrant comment elle est instrumentalisée. Le journal La Vie française n'est pas un organe d'information mais un outil de manipulation au service des intérêts financiers et politiques. Duroy, qui écrit peu, fabrique des articles sur commande pour influencer l'opinion et la Bourse. L'entremêlement presse-politique-finance est total : les articles servent à manipuler les cours, les mariages servent à sceller des alliances. Maupassant peint un système de corruption où la presse est l'arme des puissants. C'est une critique sociale d'une modernité frappante.",
    },
    {
      question: "Quel rôle jouent les femmes dans l'ascension de Bel-Ami ?",
      keywords: ["outils", "ascension", "Madeleine", "Marelle", "Suzanne", "manipulation"],
      correction: [
        "✓ Les femmes comme outils d'ascension sociale",
        "✓ Madeleine Forestier : intelligente, écrit les articles",
        "✗ Manque : Suzanne Walter : le mariage final pour la fortune",
        "✗ Manque : le cynisme de Duroy envers les femmes",
      ],
      modelAnswer: "Les femmes jouent un rôle instrumental dans l'ascension de Bel-Ami. Duroy les utilise comme des outils : Mme de Marelle pour le plaisir et l'argent, Madeleine Forestier pour son intelligence (elle écrit ses articles), et Suzanne Walter pour sa fortune et son rang social. Chaque femme représente une étape de l'ascension. Le mariage avec Suzanne, fille du patron de presse, est l'aboutissement cynique : Duroy épouse l'argent et le pouvoir. Maupassant montre un homme qui instrumentalise les femmes avec un calcul froid, révélant l'amoralité d'un société où les relations humaines sont des transactions.",
    },
  ],
  "princesse-de-cleves": [
    {
      question: "Pourquoi la Princesse de Clèves refuse-t-elle d'épouser Nemours après son veuvage ?",
      keywords: ["mémoire", "passion", "vertu", "tranquillité", "volatil", "retraite"],
      correction: [
        "✓ Le respect de la mémoire du prince de Clèves",
        "✓ La peur que la passion ne dure",
        "✗ Manque : le souci de tranquillité (la vertu prime sur la passion)",
        "✗ Manque : la sagesse supérieure (la retraite du monde)",
      ],
      modelAnswer: "Le refus final de la princesse de Clèves est l'un des moments les plus célèbres du roman. Après la mort de son mari, elle est libre d'épouser Nemours. Pourtant, elle refuse. D'abord par respect de la mémoire du prince de Clèves, dont la mort a été causée par la jalousie liée à son aveu. Ensuite, elle craint que la passion ne dure : « Les passions peuvent me conduire, mais elles ne sauraient m'aveugler. » Elle choisit la retraite du monde, préférant la tranquillité de la vertu à l'agitation de la passion. Ce refus est une affirmation de liberté : elle choisit la sagesse plutôt que l'amour.",
    },
    {
      question: "Étudiez l'aveu au prince de Clèves : sa fonction et ses conséquences.",
      keywords: ["aveu", "honnêteté", "pivot", "jalousie", "mort", "vertu"],
      correction: [
        "✓ L'aveu comme acte de vertu et d'honnêteté",
        "✓ Il est le pivot du roman",
        "✗ Manque : la jalousie mortelle qu'il déclenche",
        "✗ Manque : la tension entre vérité et devoir",
      ],
      modelAnswer: "L'aveu de la princesse à son mari est le pivot du roman. En confessant son amour pour Nemours, la princesse accomplit un acte de vertu et d'honnêteté remarquable : elle préfère la vérité au mensonge, malgré la souffrance que cela implique. Mais cet aveu a des conséquences tragiques : il déclenche la jalousie mortelle du prince de Clèves, qui meurt peu après. L'aveu révèle la tension fondamentale du roman entre passion et devoir : la princesse est honnête, mais son honnêteté cause la mort de son mari. Ce paradoxe fait de l'aveu le moment le plus complexe et le plus riche de l'œuvre.",
    },
    {
      question: "En quoi La Princesse de Clèves est-elle un roman psychologique ?",
      keywords: ["analyse", "intérieure", "tourments", "scrupules", "conscience", "nuances"],
      correction: [
        "✓ L'analyse intérieure des sentiments",
        "✓ Les tourments de conscience de la princesse",
        "✗ Manque : la précision inédite de l'analyse psychologique",
        "✗ Manque : le raffinement classique au service de l'intériorité",
      ],
      modelAnswer: "La Princesse de Clèves est le premier roman psychologique moderne. Mme de La Fayette explore les tourments intérieurs de la princesse avec une précision inédite : ses scrupules, sa jalousie (elle voit Nemours avec une autre femme), son hésitation entre passion et vertu, son aveu, son refus final. L'analyse psychologique descend dans les nuances de la conscience : la princesse n'est pas un personnage plat mais un être complexe, tiraillé. Le raffinement classique — bienséance, retenue, vocabulaire subtil — sert cette exploration intérieure. C'est cette profondeur psychologique qui fait de l'œuvre une rupture dans l'histoire du roman.",
    },
  ],
  "pere-goriot": [
    {
      question: "Comment Rastignac évolue-t-il dans Le Père Goriot ?",
      keywords: ["naïveté", "initiation", "Vautrin", "Goriot", "endurcissement", "défi"],
      correction: [
        "✓ La naïveté initiale du provincial arrivant à Paris",
        "✓ L'initiation par Vautrin et le sacrifice de Goriot",
        "✗ Manque : l'endurcissement final (« À nous deux maintenant ! »)",
        "✗ Manque : la double initiation (cynisme + souffrance)",
      ],
      modelAnswer: "Rastignac connaît une évolution spectaculaire dans Le Père Goriot, qui en fait un roman d'apprentissage. Au début, il est un jeune provincial naïf, impressionné par Paris et ses salons. Vautrin l'initie aux rouages cyniques du monde : pour réussir, il faut calculer, trahir, voire tuer. Rastignac refuse le crime, mais il apprend. Parallèlement, il est témoin du sacrifice pathétique du père Goriot, ruiné par l'amour de ses filles ingrates. Cette double initiation — par le cynisme de Vautrin et par la souffrance de Goriot — le transforme. Au Père-Lachaise, il lance : « À nous deux maintenant ! » Ce défi marque son endurcissement.",
    },
    {
      question: "En quoi le père Goriot est-il un « Christ de la paternité » ?",
      keywords: ["sacrifice", "filles", "ingrates", "amour", "total", "abandonné"],
      correction: [
        "✓ Le sacrifice total pour ses filles",
        "✓ L'abandon final (les filles ne viennent qu'au dernier moment)",
        "✗ Manque : le parallèle avec le Christ (sacrifice absolu)",
        "✗ Manque : la dimension pathétique et terrible",
      ],
      modelAnswer: "Balzac qualifie le père Goriot de « Christ de la paternité » : l'expression est révélatrice. Goriot se sacrifie totalement pour ses filles, Anastasie et Delphine, leur cédant sa fortune, sa santé, sa dignité. Comme le Christ, il donne tout par amour. Mais contrairement au Christ, son sacrifice est pathétique et absurde : ses filles sont ingrates, égoïstes, et ne viennent le voir qu'à l'article de la mort. Goriot meurt quasi seul, Rastignac à son chevet. Ce parallèle christique accentue la cruauté de l'ingratitude filiale et la critique sociale : la société parisienne détruit jusqu'à l'amour paternel.",
    },
    {
      question: "Quel rôle Vautrin joue-t-il dans Le Père Goriot ?",
      keywords: ["forçat", "machiavélique", "initiateur", "crime", "cynisme", "lucide"],
      correction: [
        "✓ Vautrin comme forçat caché et machiavélique",
        "✓ Son rôle d'initiateur au cynisme",
        "✗ Manque : la proposition de crime (que Rastignac refuse)",
        "✗ Manque : la lucidité de Vautrin sur les rouages du monde",
      ],
      modelAnswer: "Vautrin est l'un des personnages les plus fascinants du Père Goriot. Forçat évadé, caché sous une identité respectable, il est machiavélique et charismatique. Son rôle principal est d'initiateur : il révèle à Rastignac les rouages cyniques du monde parisien — pour réussir, il faut calculer, écraser, voire tuer. Il propose à Rastignac un crime parfait pour s'enrichir, que le jeune homme refuse. Mais le refus n'annule pas la leçon : Vautrin a ouvert les yeux de Rastignac. Sa lucidité est totale : il voit la société comme un système de prédation. Vautrin est le miroir sombre de Paris, et sa présence transforme le roman en récit d'apprentissage noir.",
    },
  ],
  "barrage-pacifique": [
    {
      question: "Pourquoi la mère construit-elle un barrage dans Un barrage contre le Pacifique ?",
      keywords: ["eau salée", "rizière", "récoltes", "révolte", "allégorie", "lutte"],
      correction: [
        "✓ La lutte concrète contre l'eau salée qui détruit les récoltes",
        "✓ Le symbole de révolte contre l'injustice coloniale",
        "✗ Manque : l'allégorie de la lutte vaine contre des forces supérieures",
        "✗ Manque : la figure du sacrifice maternel",
      ],
      modelAnswer: "Le barrage que la mère fait construire dans Un barrage contre le Pacifique a une triple dimension. D'abord, il est une réponse concrète : l'eau salée de la mer inonde chaque année la concession et détruit les récoltes de riz. Le barrage doit empêcher cette intrusion. Mais il symbolise aussi la révolte de la mère contre l'injustice coloniale : les colons blancs pauvres ont reçu les plus mauvaises terres, et la mère refuse ce destin en luttant. Enfin, le barrage est une allégorie de la lutte vaine de l'homme contre des forces supérieures : il est emporté par le Pacifique, comme les espoirs de la famille sont balayés par le système colonial.",
    },
    {
      question: "Comment Duras dénonce-t-elle l'injustice coloniale dans Un barrage contre le Pacifique ?",
      keywords: ["colons", "pauvres", "mauvaises terres", "administration", "exploitation", "abandon"],
      correction: [
        "✓ Les colons blancs pauvres exploités par l'administration",
        "✓ L'attribution des mauvaises terres (marécages)",
        "✗ Manque : l'abandon de l'administration (indifférence)",
        "✗ Manque : le réquisitoire contre le système colonial",
      ],
      modelAnswer: "Duras dénonce l'injustice coloniale dans Un barrage contre le Pacifique en montrant comment l'administration coloniale exploite et abandonne les colons blancs pauvres. La mère s'est vu attribuer une concession marécageuse — les pires terres — que la mer inonde chaque année. L'administration n'a pas tenu ses promesses de drainage et laisse les colons dans la misère. La mère, veuve et combative, est ruinée par un système qui l'a trompée. Duras transforme ce récit en réquisitoire : le système colonial ne profite qu'aux riches et aux fonctionnaires, tandis que les pauvres colons, blancs comme indigènes, sont sacrifiés. C'est une critique morale et sociale du colonialisme.",
    },
    {
      question: "En quoi Un barrage contre le Pacifique est-il un roman autobiographique ?",
      keywords: ["Indochine", "enfance", "Duras", "mémoire", "intime", "témoignage"],
      correction: [
        "✓ L'inspiration de la jeunesse de Duras en Indochine",
        "✓ Les personnages réels (la mère, Joseph, Suzanne)",
        "✗ Manque : la dimension de témoignage et de mémoire",
        "✗ Manque : l'intimité du récit (souffrance personnelle)",
      ],
      modelAnswer: "Un barrage contre le Pacifique est un roman autobiographique : Marguerite Duras s'inspire de son enfance en Indochine. La mère, le barrage, la concession marécageuse, les enfants Joseph et Suzanne sont inspirés de la réalité. Duras transmute son expérience personnelle en littérature : le roman est à la fois témoignage (sur l'injustice coloniale) et récit intime (sur la souffrance de la mère et la pauvreté). La dimension autobiographique donne au roman sa force : tout est vécu, ressenti, mémorisé. Mais Duras ne fait pas un simple récit de vie : elle transforme l'autobiographie en réquisitoire colonial et en allégorie de la lutte humaine.",
    },
  ],
};

export function getQuestionsForBook(bookId) {
  return QUESTION_BANK[bookId] || [];
}