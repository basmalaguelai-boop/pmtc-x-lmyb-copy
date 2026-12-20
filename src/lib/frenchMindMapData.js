// Cartes mentales littéraires par séquence — 5 branches directionnelles
// V7 : Outils ultra-exemplifiés (sous-catégories + citations) + Vocabulaire massif en listes
import { OEUVRES } from "@/lib/oeuvresData";

const SPECIFIC = {
  "Dénoncer les travers de la société": {
    definition: { items: ["Dénoncer : critiquer publiquement une injustice", "Travers : défauts, vices d'une société", "Objectif : éveiller les consciences par la critique"], audio: "Dénoncer les travers de la société signifie critiquer publiquement les défauts et les vices d'une époque. L'objectif est d'éveiller les consciences du lecteur pour le pousser à réfléchir et à agir." },
    context: { items: ["XIXe siècle : révolutions industrielles", "Mouvement réaliste et naturaliste", "Engagement social de Hugo, Maupassant, Zola"], audio: "Cette séquence s'inscrit dans le contexte du XIXe siècle, marqué par les révolutions industrielles et les inégalités sociales. Les mouvements réaliste et naturaliste, portés par Zola et Maupassant, dénoncent les travers de la société bourgeoise." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Ironie", example: "« Candide, chassé du château, marcha longtemps sans savoir où aller. » — Voltaire", analysis: "Voltaire feint la naïveté pour mieux critiquer l'optimisme leibnizien. Le lecteur comprend l'inverse de ce qui est dit." },
            { name: "Satire", example: "« Les gens de bien sont rares, dit-on ; mais je crois qu'on les met à trop bon compte. » — Boileau", analysis: "Moquerie cinglante qui attaque les défauts par le rire. La satire utilise l'exagération pour disqualifier." },
            { name: "Pamphlet", example: "« J'accuse ! » — Zola, lettre au président de la République", analysis: "Texte violent et engagé qui désigne nommément les coupables. Le pamphlet cherche l'impact immédiat." },
            { name: "Allégorie", example: "« La Misère, sous forme d'une vieille femme, s'avance. » — Hugo, Les Misérables", analysis: "Représentation d'une idée abstraite par une image concrète, rendant visible l'invisible social." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre polémique", example: "« Je n'ai pas voulu faire de la littérature, mais une œuvre de justice. » — Hugo", analysis: "Ton agressif qui vise à convaincre par la force du raisonnement et l'indignation." },
            { name: "Registre pathétique", example: "« Cosette se mit à regarder la lune à travers la fenêtre. » — Hugo", analysis: "Vise à émouvoir le lecteur par la compassion, pour le rendre réceptif à la dénonciation." },
            { name: "Registre satirique", example: "« Ce qui est permis à Jupiter n'est pas permis à un vétérinaire. » — Courteline", analysis: "Le rire comme arme : ridiculiser pour dénoncer sans violence apparente." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Réalisme", example: "Balzac, La Comédie humaine — peindre la société telle qu'elle est", analysis: "Mouvement qui prétend représenter fidèlement la réalité sociale pour en révéler les mécanismes." },
            { name: "Naturalisme", example: "Zola, Les Rougon-Macquart — tout est dans l'hérédité", analysis: "Prolongement du réalisme, applique les méthodes scientifiques à la littérature pour dénoncer les déterminismes." },
            { name: "Littérature engagée", example: "Sartre, Les Mains sales — l'écrivain est dans la situation", analysis: "L'écrivain met sa plume au service d'une cause et assume sa responsabilité citoyenne." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : repérer les outils de dénonciation",
        steps: [
          "Identifier le registre dominant (polémique, satirique, pathétique) en relevant le champ lexical de l'émotion ou de l'attaque.",
          "Repérer les figures de style (ironie, allégorie, antiphrase) qui créent un écart entre le sens littéral et le sens réel.",
          "Analyser la visée de l'auteur : convaincre (rationnel) ou persuader (émotionnel) ?",
          "Contextualiser l'exemple : à quelle époque, quel débat social l'auteur répond-il ?",
          "Conclure sur l'efficacité : l'outil sert-il vraiment la dénonciation ou la nuance-t-il ?",
        ],
      },
      audio: "Les outils stylistiques essentiels sont l'ironie de Voltaire, la satire de Boileau, le pamphlet de Zola. Chacun dénonce par des moyens différents : l'ironie feint d'approuver, la satire ridiculise, le pamphlet attaque frontalement.",
    },
    vocabulary: {
      lists: {
        verbs: ["dénoncer", "fustiger", "stigmatiser", "critiquer", "pourfendre", "incriminer", "accuser", "désapprouver", "condamner", "vilipender", "discréditer", "désavouer", "protester", "s'indigner", "s'insurger", "accabler", "bafouer", "exposer", "révéler", "fustiger"],
        adjectives: ["subversif", "véhément", "pamphlétaire", "satirique", "caustique", "polémique", "virulent", "accusateur", "indigné", "réprobateur", "cinglant", "mordant", "tracteur", "dénonciateur", "irrévérencieux", "impitoyable", "sarcasique", "derisoire", "incisif", "brûlant"],
        nouns: ["réquisitoire", "vanité", "injustice", "indignation", "plaidoyer", "satire", "pamphlet", "ironie", "dénonciation", "engagement", "libelle", "charge", "attaque", "révulsion", "scandale", "abus", "corruption", "hypocrisie", "travers", "réquisitoire"],
      },
      audio: "Le vocabulaire clé : réquisitoire, vanité, indignation, pamphlet, subversif. Ces mots sont indispensables pour analyser et rédiger sur les textes qui dénoncent les travers de la société.",
    },
    works: [{ title: "La Parure", bookId: "la-parure" }, { title: "Le Dernier Jour d'un Condamné", bookId: "dernier-jour-condamne" }],
  },
  "Se raconter, se représenter": {
    definition: { items: ["Récit autobiographique à la première personne", "Pacte de sincérité entre l'auteur et le lecteur", "Réflexion sur soi et son identité"], audio: "Se raconter, se représenter est une séquence centrée sur l'autobiographie et le récit de soi. L'auteur raconte sa propre vie à la première personne, dans un pacte de sincérité avec le lecteur." },
    context: { items: ["Littérature personnelle et intime", "Tradition de Montaigne à Rousseau", "Question de l'identité et de la mémoire"], audio: "Cette séquence s'inscrit dans la tradition de la littérature intime, de Montaigne à Rousseau. Elle pose la question de l'identité, de la mémoire et de la construction de soi par l'écriture." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Analepse", example: "« Je me souviens que, vers ma sixième année, je fus surpris… » — Rousseau, Confessions", analysis: "Retour en arrière narratif qui structure le récit autobiographique autour de la mémoire." },
            { name: "Métaphore de la mémoire", example: "« La mémoire est un cimetière. » — Chateaubriand, Mémoires d'outre-tombe", analysis: "Image qui rend sensible la dimension affective et mortuaire du souvenir." },
            { name: "Hyperbole", example: "« Je n'ai jamais été aussi heureux que ce jour-là. » — Sarraute, Enfance", analysis: "Exagération qui traduit l'intensité émotionnelle du souvenir vécu." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre lyrique", example: "« Ô nuit, ô souvenirs, pourquoi me revenir ? » — Musset", analysis: "Expression directe des émotions, souvent à la première personne, avec effusion du moi." },
            { name: "Registre pathétique", example: "« Je pleurai beaucoup en relisant ces lignes. » — Valéry", analysis: "Émotion partagée avec le lecteur pour créer une intimité mémorielle." },
            { name: "Registre ironique", example: "« J'étais un enfant modèle, ce qui ne dura pas. » — Perec", analysis: "Distance ironique qui questionne la sincérité du pacte autobiographique." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Romantisme", example: "Rousseau, Les Confessions — je veux montrer à mes semblables un homme dans toute la vérité de la nature", analysis: "Culte du moi et de l'authenticité, l'autobiographie devient exploration sincère de l'intériorité." },
            { name: "Nouveau Roman", example: "Sarraute, Enfance — tu n'as pas honte ? Non, je n'ai pas honte.", analysis: "Déconstruction du pacte : le dialogue intérieur met en doute la fiabilité du souvenir." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un récit autobiographique",
        steps: [
          "Vérifier le pacte de sincérité : l'auteur s'engage-t-il à dire la vérité ? Comment ?",
          "Identifier le narrateur (auteur = personnage ?) et la focalisation adoptée.",
          "Repérer les analepses et prolepses qui structurent le retour sur soi.",
          "Analyser le registre dominant et la distance ironique éventuelle.",
          "Conclure sur la visée : comprendre soi, témoigner, ou construire une légende ?",
        ],
      },
      audio: "Les outils essentiels sont l'analepse de Rousseau, la métaphore de la mémoire chez Chateaubriand. Le narrateur, le personnage et l'auteur ne font qu'un dans l'autobiographie authentique.",
    },
    vocabulary: {
      lists: {
        verbs: ["se souvenir", "se remémorer", "rappeler", "revivre", "évoquer", "confier", "témoigner", "conter", "redire", "se découvrir", "s'interroger", "se chercher", "s'examiner", "se révéler", "se peindre", "se dépeindre", "s'analyser", "se raconter", "s'avouer", "revivre"],
        adjectives: ["nostalgique", "intime", "sincère", "rétrospectif", "autobiographique", "mémoriel", "confidentiel", "émouvant", "affectif", "subjectif", "vécu", "ressenti", "irrévocable", "préservé", "latent", "intérieur", "vulnerable", "authentique", "confidentiel", "rétrospectif"],
        nouns: ["autobiographie", "nostalgie", "introspection", "pacte", "mémoire", "identité", "souvenir", "rétrospection", "analepse", "confession", "récit", "jeunesse", "souvenance", "expérience", "remémoration", "intimité", "moi", "réminiscence", "enracinement", "pacte"],
      },
      audio: "Le vocabulaire clé : autobiographie, nostalgie, introspection, pacte, mémoire, identité. Ces termes te permettent d'analyser les récits autobiographiques avec précision.",
    },
    works: [{ title: "L'Enfant Noir", bookId: "enfant-noir" }],
  },
  "Visions poétiques du monde": {
    definition: { items: ["Poésie comme regard sur le monde", "Expression du réel par l'imaginaire", "Quête de sens par le lyrisme"], audio: "Visions poétiques du monde explore la poésie comme un regard particulier sur le monde, où l'expression du réel passe par l'imaginaire et le lyrisme." },
    context: { items: ["Du romantisme au symbolisme", "Figures de Hugo, Baudelaire, Rimbaud", "Révolution poétique du XIXe siècle"], audio: "Cette séquence traverse les mouvements poétiques du XIXe siècle, du romantisme au symbolisme, avec des figures majeures comme Hugo, Baudelaire et Rimbaud." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Métaphore", example: "« La terre est bleue comme une orange. » — Éluard, L'Amour la poésie", analysis: "Images rapprochées inattendues : le monde devient autre, la vision poétique transfigure le réel." },
            { name: "Personnification", example: "« Et la Nature t'invite, et t'aime, et te console. » — Lamartine", analysis: "La nature est animée, douée de sentiments, créant une intimité entre le poète et le monde." },
            { name: "Synesthésie", example: "« Des parfums verts comme les prairies. » — Baudelaire, Correspondances", analysis: "Mélange des sens (odorat + couleur) qui traduit une perception unifiée du monde." },
            { name: "Enjambement", example: "« Je suis seul, je suis unique, / Et le monde est à moi. » — La Forêt (adapté)", analysis: "Le vers déborde sur le suivant, créant un élan qui mime la liberté de la vision." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre lyrique", example: "« Ô temps, suspends ton vol ! » — Lamartine, Le Lac", analysis: "Expression directe du moi et de l'émotion, exaltation des sentiments face au monde." },
            { name: "Registre élégiaque", example: "« Un soir, j'ai assis la Beauté sur mes genoux. » — Rimbaud, Une Saison en enfer", analysis: "Mélancolie et plainte, la beauté s'évanouit et le poète la pleure." },
            { name: "Registre épique", example: "« Où l'homme n'est plus, Dieu règne encore. » — Hugo, Les Contemplations", analysis: "Souffle grandiose qui élève le regard au-dessus du monde terrestre." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Romantisme", example: "Hugo, Les Contemplations — je regardais cette étoile", analysis: "Le poète romantique dialogue avec la nature et exprime son moi intérieur." },
            { name: "Symbolisme", example: "Baudelaire, Correspondances — la Nature est un temple", analysis: "Le monde visible cache des correspondances mystérieuses que le poète révèle." },
            { name: "Surréalisme", example: "Éluard, Capital de la douleur — la terre est bleue comme une orange", analysis: "L'image surréaliste libère l'inconscient et invente une nouvelle vision du réel." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser une vision poétique",
        steps: [
          "Identifier le registre dominant (lyrique, élégiaque, épique) à partir du champ lexical et des pronoms.",
          "Repérer les images poétiques (métaphores, comparaisons, synesthésies) et leur effet de vision.",
          "Analyser la forme : vers, rimes, enjambements — comment la forme sert-elle la vision ?",
          "Contextualiser dans le courant littéraire (romantisme, symbolisme, surréalisme).",
          "Conclure : quelle vision du monde le poète propose-t-il ? Est-elle cohérente ?",
        ],
      },
      audio: "Les outils du poète : images poétiques, personnification, enjambement, allitération. La synesthésie de Baudelaire mélange les sens pour révéler les correspondances du monde.",
    },
    vocabulary: {
      lists: {
        verbs: ["chanter", "célébrer", "exalter", "transfigurer", "révéler", "suggérer", "évoquer", "méditer", "contempler", "rêver", "imaginer", "sublimer", "métamorphoser", "illuminer", "poétiser", "symboliser", "exprimer", "ressentir", "s'émerveiller", "s'élever"],
        adjectives: ["lyrique", "mélancolique", "enthousiaste", "élégiaque", "épique", "onirique", "suggestif", "musical", "irréel", "transfiguré", "symboliste", "contemplatif", "visionnaire", "éthéré", "lumineux", "vapoureux", "mystérieux", "enivrant", "féerique", "ineffable"],
        nouns: ["lyrisme", "mélancolie", "enthousiasme", "élégie", "ode", "illumination", "vers", "strophe", "enjambement", "image", "correspondance", "synesthésie", "allégorie", "rêverie", "contemplation", "harmonie", "musicalité", "symbole", "vision", "voix"],
      },
      audio: "Le vocabulaire : lyrique, mélancolie, enthousiasme, élégie, ode, illumination. Ces mots te permettent d'analyser la dimension poétique des textes.",
    },
    works: [],
  },
  "Agir dans la cité : individu et pouvoir": {
    definition: { items: ["Rapport entre l'individu et le pouvoir", "Confrontation entre convictions et loi", "Engagement civique et résistance"], audio: "Agir dans la cité explore le rapport entre l'individu et le pouvoir. C'est la confrontation entre les convictions personnelles et la loi de l'État, l'engagement civique et la résistance." },
    context: { items: ["Réflexion sur la démocratie", "Figures de la résistance", "Littérature engagée et citoyenne"], audio: "Cette séquence s'inscrit dans une réflexion sur la démocratie et la citoyenneté, avec des figures de la résistance et une littérature engagée." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Ironie politique", example: "« Dans ce pays-ci, il est bon de tuer de temps en temps un amiral pour encourager les autres. » — Voltaire, Candide", analysis: "L'ironie tourne la cruauté en plaisanterie pour mieux la dénoncer." },
            { name: "Question rhétorique", example: "« Jusqu'à quand fermerons-nous les yeux ? » — Victor Hugo, Discours", analysis: "Question sans réponse qui force le lecteur à réfléchir et à s'impliquer." },
            { name: "Réquisitoire", example: "« Vous ne voulez rien savoir, rien voir, rien entendre. » — Zola, J'accuse", analysis: "Énumération accablante qui construit une charge systématique contre l'adversaire." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre argumentatif", example: "« Il est donc prouvé que la liberté est un droit. » — Condorcet", analysis: "Raisonnement logique qui vise à convaincre par des preuves et des arguments." },
            { name: "Registre polémique", example: "« Mensonge ! Tout cela n'est que mensonge ! » — Camus", analysis: "Attaque directe et violente contre l'adversaire, le ton est combatif." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Littérature d'idées", example: "Voltaire, Dictionnaire philosophique — articles engagés", analysis: "Textes qui visent à éclairer le lecteur et à défendre une cause civique par l'argumentation." },
            { name: "Existentialisme", example: "Sartre, Les Mains sales — l'engagement est nécessaire", analysis: "L'individu est condamné à choisir ; s'engager est une responsabilité ontologique." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un texte civique",
        steps: [
          "Identifier la thèse défendue et la thèse réfutée.",
          "Repérer les connecteurs logiques qui structurent l'argumentation.",
          "Analyser le registre (polémique, argumentatif) et les figures (ironie, question rhétorique).",
          "Évaluer la visée : convaincre, persuader, ou délibérer ?",
          "Conclure sur l'efficacité de l'engagement : l'auteur mobilise-t-il bien le lecteur ?",
        ],
      },
      audio: "Les outils : argumentation, réquisitoire, plaidoyer, ironie politique. L'ironie voltairienne consiste à feindre d'accepter pour mieux détruire l'adversaire.",
    },
    vocabulary: {
      lists: {
        verbs: ["argumenter", "convaincre", "persuader", "délibérer", "protester", "s'engager", "résister", "désobéir", "revendiquer", "exiger", "dénoncer", "accuser", "réfuter", "concéder", "objecter", "contester", "affirmer", "prouver", "démontrer", "souligner"],
        adjectives: ["citoyen", "résistant", "obéissant", "juste", "libre", "engagé", "civique", "polémique", "argumentatif", "légitime", "illégitime", "injuste", "contestataire", "rebelle", "déterminé", "responsable", "courageux", "revendicatif", "libéral", "autoritaire"],
        nouns: ["citoyen", "résistance", "obéissance", "justice", "liberté", "engagement", "pouvoir", "loi", "droit", "devoir", "plaidoyer", "réquisitoire", "argument", "thèse", "démocratie", "citoyenneté", "concession", "objection", "délibération", "verdict"],
      },
      audio: "Le vocabulaire : citoyen, résistance, obéissance, justice, liberté, engagement. Ces mots sont essentiels pour analyser les textes sur le pouvoir et l'individu.",
    },
    works: [{ title: "Le Dernier Jour d'un Condamné", bookId: "dernier-jour-condamne" }],
  },
  "Le roman et le récit du XVIIIe au XXIe siècle": {
    definition: { items: ["Évolution du roman sur 3 siècles", "Personnages, intrigue, narrateur", "Reflet de la société à travers la fiction"], audio: "Le roman et le récit du XVIIIe au XXIe siècle explore l'évolution du genre romanesque sur trois siècles, avec ses personnages, son intrigue et son reflet de la société." },
    context: { items: ["Du roman classique au roman moderne", "Réalisme, naturalisme, nouveau roman", "Balzac, Flaubert, Zola, Maupassant"], audio: "Cette séquence couvre l'évolution du roman, du classique au moderne, à travers les mouvements réaliste et naturaliste, avec Balzac, Flaubert et Maupassant." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Focalisation interne", example: "« Emma regardait la route, songeuse. » — Flaubert, Madame Bovary", analysis: "Le narrateur adopte le point de vue du personnage, le lecteur voit par ses yeux." },
            { name: "Discours indirect libre", example: "« Elle serait heureuse enfin, cette fois-ci c'était sûr. » — Flaubert", analysis: "Les pensées du personnage s'infiltrent dans la narration sans guillemets, effet de subjectivité." },
            { name: "Description réaliste", example: "« La pièce sentait le renfermé et l'humidité. » — Balzac, Le Père Goriot", analysis: "Description minutieuse qui ancre la fiction dans un réel documentaire." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre réaliste", example: "« La rue était sale, les maisons grises. » — Maupassant, Bel-Ami", analysis: "Ton neutre, précis, qui restitue le réel sans idéalisation." },
            { name: "Registre pathétique", example: "« Le père Goriot pleurait en silence, abandonné de tous. » — Balzac", analysis: "Émotion du lecteur sollicitée pour dénoncer l'ingratitude filiale." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Réalisme", example: "Balzac, La Comédie humaine — peindre toute la société", analysis: "Le romancier se fait historien, il observe et classe les types sociaux." },
            { name: "Naturalisme", example: "Zola, Les Rougon-Macquart — déterminisme social et héréditaire", analysis: "Le roman devient expérimental, il met en scène les forces qui déterminent l'individu." },
            { name: "Nouveau Roman", example: "Robbe-Grillet, La Jalousie — déconstruction de l'intrigue", analysis: "Refus du personnage et de l'intrigue traditionnels, le roman explore la perception." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un roman",
        steps: [
          "Identifier le type de narrateur et la focalisation (zéro, interne, externe).",
          "Repérer le discours (direct, indirect, indirect libre) et son effet de subjectivité.",
          "Analyser la description : est-elle réaliste, symbolique, au service de l'intrigue ?",
          "Situer le roman dans son courant (réalisme, naturalisme, nouveau roman).",
          "Conclure : le roman propose-t-il une vision critique ou consolante de la société ?",
        ],
      },
      audio: "Les outils : focalisation, description réaliste, discours direct et indirect, schéma narratif. Le discours indirect libre de Flaubert infiltre les pensées du personnage dans la narration.",
    },
    vocabulary: {
      lists: {
        verbs: ["narrer", "décrire", "peindre", "représenter", "évoquer", "dépeindre", "brosser", "esquisser", "mettre en scène", "dérouler", "construire", "structurer", "révéler", "suggérer", "analyser", "exposer", "figurer", "situer", "caractériser", "détailler"],
        adjectives: ["focalisé", "diégétique", "réaliste", "naturaliste", "romanesque", "narratif", "descriptif", "subjectif", "objectif", "psychologique", "social", "minutieux", "documentaire", "critique", "moderne", "classique", "linéaire", "fragmenté", "polyphonique", "halluciné"],
        nouns: ["focalisation", "diégèse", "arriviste", "anti-héros", "naturalisme", "réalisme", "narrateur", "personnage", "intrigue", "schéma", "péripétie", "dénouement", "description", "discours", "point de vue", "récit", "cadre", "dialogue", "monologue", "focalisation"],
      },
      audio: "Le vocabulaire : focalisation, diégèse, arriviste, anti-héros, naturalisme, réalisme. Ces termes sont indispensables pour analyser les romans.",
    },
    works: [{ title: "Bel-Ami", bookId: "bel-ami" }],
  },
  "Le théâtre du XVIIe au XXIe siècle": {
    definition: { items: ["Art du spectacle vivant", "Conflit, dialogue, action", "Tragédie, comédie, drame"], audio: "Le théâtre du XVIIe au XXIe siècle est l'art du spectacle vivant, organisé autour du conflit, du dialogue et de l'action, qu'il s'agisse de tragédie, de comédie ou de drame." },
    context: { items: ["Classicisme (Racine, Molière)", "Théâtre moderne et absurde", "Anouilh, Beckett, Ionesco"], audio: "Cette séquence traverse le théâtre classique de Racine et Molière, jusqu'au théâtre moderne et de l'absurde avec Anouilh, Beckett et Ionesco." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Stichomythie", example: "« — Vous l'aimez ? — Je l'adore. — Fuyez ! — Jamais. » — Racine, Andromaque", analysis: "Échange rapide de répliques courtes qui crée une tension dramatique maximale." },
            { name: "Monologue", example: "« Être ou ne pas être, telle est la question. » — Shakespeare (trad.)", analysis: "Le personnage seul sur scène expose son dilemme intérieur au public." },
            { name: "Aparté", example: "« Ah ! si vous saviez ce que je cache… » — Molière, Tartuffe", analysis: "Le personnage parle au public à l'insu des autres, créant un effet de complicité." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre tragique", example: "« Je vis, je meurs ; je me brûle pour moi-même. » — Racine, Phèdre", analysis: "Le personnage est écrasé par une fatalité, la passion le dépasse." },
            { name: "Registre comique", example: "« Que diable allait-il faire dans cette galère ? » — Molière, Les Fourberies de Scapin", analysis: "Le rire naît du quiproquo, de l'exagération ou de la situation absurde." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Classicisme", example: "Racine, Phèdre — respect des trois unités", analysis: "Le théâtre classique obéit aux règles de bienséance et des trois unités (lieu, temps, action)." },
            { name: "Théâtre de l'absurde", example: "Beckett, En attendant Godot — rien à faire, rien à dire", analysis: "Déconstruction du langage et de l'intrigue, le dialogue de sourds met en scène l'absurdité." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser une scène de théâtre",
        steps: [
          "Identifier le genre (tragédie, comédie, drame) et les règles en vigueur.",
          "Repérer les didascalies et leur fonction (espace, temps, ton, geste).",
          "Analyser les procédés (stichomythie, monologue, aparté) et leur effet dramatique.",
          "Étudier le registre (tragique, comique, pathétique) et le conflit en jeu.",
          "Conclure : la scène crée-t-elle tension, identification, ou distanciation ?",
        ],
      },
      audio: "Les outils théâtraux : stichomythie, monologue, aparté, didascalie. La stichomythie crée la tension par un dialogue rapide et incisif.",
    },
    vocabulary: {
      lists: {
        verbs: ["jouer", "interpréter", "déclamer", "réciter", "mimer", "exposer", "affronter", "confronter", "délibérer", "s'affronter", "hésiter", "se débattre", "succomber", "résister", "céder", "improviser", "répliquer", "répondre", "débattre", "déclamer"],
        adjectives: ["tragique", "comique", "dramatique", "pathétique", "stichomythique", "didascalique", "théâtral", "scénique", "classique", "absurde", "conventionnel", "régulier", "libre", "moderne", "déconstructif", "épuré", "exagéré", "farcical", "solennel", "dérisoire"],
        nouns: ["stichomythie", "catharsis", "hubris", "prologue", "péripétie", "dénouement", "monologue", "aparté", "didascalie", "acte", "scène", "réplique", "tirade", "dialogue", "conflit", "unités", "bienséance", "tragédie", "comédie", "drame"],
      },
      audio: "Le vocabulaire : stichomythie, catharsis, hubris, prologue, péripétie, dénouement. Ces termes sont essentiels pour l'analyse théâtrale.",
    },
    works: [{ title: "Antigone", bookId: "antigone" }],
  },
  "La poésie du XIXe au XXIe siècle": {
    definition: { items: ["Art du langage et de l'émotion", "Quête du sens par la forme", "Engagement et intimité"], audio: "La poésie du XIXe au XXIe siècle est l'art du langage et de l'émotion, une quête de sens par la forme, entre engagement et intimité." },
    context: { items: ["Romantisme, symbolisme, surréalisme", "Baudelaire, Rimbaud, Apollinaire", "Révolution vers libre et modernité"], audio: "Cette séquence traverse le romantisme, le symbolisme et le surréalisme, avec Baudelaire, Rimbaud et Apollinaire comme figures majeures." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Allitération", example: "« Pour qui sont ces serpents qui sifflent sur vos têtes ? » — Racine", analysis: "Répétition de consonnes (s) qui crée une musicalité suggestive et imitative." },
            { name: "Calligramme", example: "Apollinaire, Calligrammes — La Cravate et la Montre", analysis: "Le poème prend la forme de son objet, le texte et l'image fusionnent." },
            { name: "Vers libre", example: "« Et moi, je suis parti, les poings dans mes poches. » — Rimbaud", analysis: "Affranchissement du mètre et de la rime, le rythme suit l'émotion." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre lyrique", example: "« Âme, ô mon âme, sois toujours prête à chanter. » — Hugo", analysis: "Exaltation du moi et de l'émotion, expression directe des sentiments." },
            { name: "Registre satirique", example: "« Les moutons sont rois, les loups traîtres. » — La Fontaine", analysis: "Le poète critique par le rire et la moquerie, la poésie devient arme." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Parnasse", example: "Leconte de Lisle — Art pour l'art", analysis: "Refus de l'engagement, recherche de la perfection formelle et de l'impersonnalité." },
            { name: "Surréalisme", example: "Aragon, Le Paysan de Paris — images automatiques", analysis: "Écriture automatique, libération de l'inconscient, images incongrues." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un poème",
        steps: [
          "Identifier la forme (vers régulier, vers libre, prose poétique) et le mètre.",
          "Repérer les sonorités (allitérations, assonances) et leur effet musical.",
          "Analyser les images (métaphores, calligrammes) et leur dimension visuelle.",
          "Situer dans le courant (romantisme, parnasse, surréalisme).",
          "Conclure : la forme sert-elle l'émotion, la contestation, ou la beauté pure ?",
        ],
      },
      audio: "Les outils : vers, mètre, rime, assonance, enjambement. Le vers libre, popularisé par Rimbaud et Apollinaire, libère la poésie des contraintes classiques.",
    },
    vocabulary: {
      lists: {
        verbs: ["versifier", "rimer", "scander", "mesurer", "cadencer", "harmoniser", "sonoriser", "mélodiser", "transfigurer", "exalter", "chanter", "souffler", "s'élever", "s'envoler", "célébrer", "conjurer", "transmuter", "voiler", "dévoiler", "résonner"],
        adjectives: ["alexandrin", "décasyllabe", "rimé", "libre", "lyrique", "musical", "harmonieux", "cadencé", "allitératif", "assonant", "surréaliste", "symboliste", "parnassien", "onirique", "suggestif", "polyphonique", "féerique", "étrange", "lumineux", "ineffable"],
        nouns: ["alexandrin", "décasyllabe", "allitération", "synesthésie", "surréalisme", "symbolisme", "rime", "assonance", "enjambement", "calligramme", "strophe", "vers", "mètre", "césure", "hémistiche", "refrain", "élégie", "ode", "sonnet", "blason"],
      },
      audio: "Le vocabulaire : alexandrin, décasyllabe, allitération, synesthésie, surréalisme, symbolisme. Ces termes permettent d'analyser la forme et le fond des poèmes.",
    },
    works: [],
  },
  "La littérature d'idées et la presse du XIXe au XXIe siècle": {
    definition: { items: ["Textes qui argumentent et convainquent", "Pamphlet, essai, article", "Littérature engagée"], audio: "La littérature d'idées et la presse regroupe les textes qui argumentent et convainquent : pamphlets, essais et articles, au service de l'engagement." },
    context: { items: ["Pamphlet et presse au XIXe", "Voltaire, Zola, Hugo", "Liberté d'expression et censure"], audio: "Cette séquence explore la tradition du pamphlet et de la presse au XIXe siècle, avec Voltaire, Hugo et Zola comme figures de l'engagement intellectuel." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Ironie voltairienne", example: "« Tout est pour le mieux dans le meilleur des mondes possibles. » — Voltaire, Candide", analysis: "L'auteur feint d'adopter la thèse adverse pour la ridiculiser par l'exagération." },
            { name: "Pamphlet", example: "« J'accuse ! La vérité est en marche et rien ne l'arrêtera. » — Zola", analysis: "Texte court, violent, qui désigne nommément les coupables et appelle à l'action." },
            { name: "Exemplum", example: "« Prenez la fable du loup et de l'agneau… » — La Fontaine", analysis: "L'exemple concret illustre et rend convaincant un argument abstrait." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre polémique", example: "« C'est à vous, monsieur, que j'en veux. » — Zola, J'accuse", analysis: "Attaque directe et personnelle, le ton est combatif et indigné." },
            { name: "Registre didactique", example: "« La presse a pour mission d'éclairer le citoyen. » — Hugo", analysis: "Ton pédagogique qui vise à instruire le lecteur de façon claire et ordonnée." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Lumières", example: "Voltaire, Dictionnaire philosophique", analysis: "Les philosophes du XVIIIe utilisent l'écrit pour combattre l'obscurantisme et défendre la raison." },
            { name: "Naturalisme social", example: "Zola, J'accuse et articles de presse", analysis: "Le romancier naturaliste met sa plume au service de la justice dans la presse." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un texte d'idées",
        steps: [
          "Identifier le genre (pamphlet, essai, article) et le destinataire visé.",
          "Repérer la thèse défendue et la thèse réfutée.",
          "Analyser les procédés (ironie, exemplum, connecteurs logiques) et la stratégie argumentative.",
          "Étudier le registre (polémique, didactique) et la tonalité.",
          "Conclure : l'auteur vise-t-il à convaincre, persuader, ou inciter à l'action ?",
        ],
      },
      audio: "Les outils : ironie, argumentation, exemple, connecteurs logiques. L'ironie voltairienne consiste à feindre d'accepter pour mieux détruire l'adversaire.",
    },
    vocabulary: {
      lists: {
        verbs: ["argumenter", "convaincre", "persuader", "dénoncer", "réfuter", "attaquer", "accuser", "exiger", "revendiquer", "contester", "protester", "démontrer", "prouver", "illustrer", "exemplifier", "objecter", "concéder", "souligner", "affirmer", "inciter"],
        adjectives: ["pamphlétaire", "polémique", "engagé", "didactique", "argumentatif", "satirique", "virulent", "caustique", "subversif", "réformateur", "contestataire", "idéologique", "rhétorique", "incisif", "cinglant", "provocateur", "revendicatif", "réprobateur", "révolutionnaire", "émancipateur"],
        nouns: ["pamphlet", "plaidoyer", "réquisitoire", "ironie", "polémique", "utopie", "essai", "article", "éditorial", "tribune", "charge", "libelle", "argument", "thèse", "exemplum", "connecteur", "concession", "objection", "refutation", "engagement"],
      },
      audio: "Le vocabulaire : pamphlet, plaidoyer, réquisitoire, ironie, polémique, utopie. Ces mots sont essentiels pour analyser les textes argumentatifs.",
    },
    works: [{ title: "Candide ou l'Optimisme", bookId: "candide" }],
  },
  "Personnages en marge, plaisirs du romanesque": {
    definition: { items: ["Figures marginales et atypiques", "Plaisir du récit et de la fiction", "Transgression des normes"], audio: "Personnages en marge, plaisirs du romanesque explore les figures marginales et atypiques, le plaisir du récit et la transgression des normes dans le roman." },
    context: { items: ["Parcours bac de français 1ère", "Roman du Moyen Âge au XXIe", "Marginalité et intégration"], audio: "Ce parcours du bac de français en 1ère explore la marginalité dans le roman, du Moyen Âge au XXIe siècle, en questionnant l'intégration et l'exclusion." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Focalisation interne", example: "« Quasimodo regardait Esmeralda avec une adoration muette. » — Hugo, Notre-Dame de Paris", analysis: "Le narrateur adopte le regard du marginal, le lecteur s'identifie à sa subjectivité." },
            { name: "Hyperbole", example: "« Il était si laid que les enfants fuyaient en pleurant. » — Hugo", analysis: "L'exagération souligne l'écart entre le marginal et la norme sociale." },
            { name: "Antithèse", example: "« Monstre par dehors, ange par dedans. » — Hugo, Notre-Dame de Paris", analysis: "L'opposition met en valeur la dualité du personnage marginal : apparence vs intériorité." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre pathétique", example: "« Quasimodo pleura la mort d'Esmeralda. » — Hugo", analysis: "La compassion du lecteur est sollicitée pour le marginal, déplacer la pitié vers l'identification." },
            { name: "Registre romanesque", example: "« Les aventures de d'Artagnan le menèrent jusqu'au roi. » — Dumas", analysis: "Le plaisir du récit, l'aventure et l'idéalisation caractérisent le registre romanesque." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Romantisme", example: "Hugo, Notre-Dame de Paris — Quasimodo", analysis: "Le romantisme exalte le marginal comme figure de la singularité et de la révolte contre la norme." },
            { name: "Nouveau Roman", example: "Modiano, La Place de l'Étoile — je ne suis personne", analysis: "Le personnage marginal devient une ombre, le roman explore la quête d'identité." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un personnage marginal",
        steps: [
          "Identifier les marqueurs de la marginalité (physique, social, psychologique).",
          "Repérer la focalisation : le regard est-il interne (identification) ou externe (distanciation) ?",
          "Analyser les procédés (antithèse, hyperbole) qui construisent l'écart à la norme.",
          "Étudier l'évolution : le marginal s'intègre-t-il, se révolte-t-il, ou reste-t-il en marge ?",
          "Conclure : le roman valorise-t-il la marginalité ou en propose-t-il une critique ?",
        ],
      },
      audio: "Les outils : construction du personnage, focalisation interne, évolution psychologique, schéma actanciel. Ces procédés révèlent la complexité des personnages marginaux.",
    },
    vocabulary: {
      lists: {
        verbs: ["exclure", "marginaliser", "isoler", "stigmatiser", "rejeter", "ostraciser", "bannir", "exiler", "transgresser", "s'affranchir", "s'évader", "s'enfuir", "résister", "se rebeller", "s'intégrer", "s'adapter", "se cacher", "se dissimuler", "se révéler", "transgresser"],
        adjectives: ["marginal", "romanesque", "paria", "exclu", "transgressif", "atypique", "déviant", "rebelle", "défavorisé", "déshérité", "singulier", "inadapté", "disgracié", "banni", "solitaire", "inclassable", "subversif", "ideal", "extraordinaire", "singulier"],
        nouns: ["marginal", "romanesque", "paria", "exclusion", "transgression", "identification", "intégration", "stigmatisation", "rejet", "isolement", "bannissement", "exil", "écart", "norme", "déviance", "singularité", "révolte", "liberté", "aventure", "quête"],
      },
      audio: "Le vocabulaire : marginal, romanesque, paria, exclusion, transgression, identification. Ces mots permettent d'analyser la figure du personnage en marge.",
    },
    works: [{ title: "Le Père Goriot", bookId: "pere-goriot" }, { title: "La Princesse de Clèves", bookId: "princesse-de-cleves" }],
  },
  "Émancipation créatrice": {
    definition: { items: ["Libération de l'expression artistique", "Innovation et rupture poétique", "Quête de liberté par l'art"], audio: "Émancipation créatrice explore la libération de l'expression artistique, l'innovation et la rupture poétique comme quête de liberté par l'art." },
    context: { items: ["Parcours bac de français 1ère", "Poésie moderne et contemporaine", "Apollinaire, Cendrars, Ponge"], audio: "Ce parcours du bac de français en 1ère porte sur la poésie moderne et contemporaine, avec Apollinaire et la rupture des formes classiques." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Vers libre", example: "« La fille que j'aime est à New York » — Cendrars, Kodak", analysis: "Libération du mètre, le rythme suit l'émotion et le souffle du poète moderne." },
            { name: "Calligramme", example: "Apollinaire, Calligrammes — Il pleut", analysis: "Le texte dessine son sujet, la page devient espace graphique et poétique." },
            { name: "Collage", example: "« Déchires-toi tout seul dans ta toile » — Apollinaire", analysis: "Emprunt et juxtaposition d'éléments hétérogènes, le texte se construit par fragments." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre lyrique moderne", example: "« Sous le pont Mirabeau coule la Seine et nos amours » — Apollinaire", analysis: "Le lyrisme moderne mêle intimité et urbain, la chanson et la rupture formelle." },
            { name: "Registre prophétique", example: "« Vous qui n'avez plus d'yeux pour voir » — Apollinaire", analysis: "Le poète devine l'avenir et invite à une nouvelle vision du monde." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Futurisme", example: "Marinetti — nous voulons chanter l'amour du danger", analysis: "Exaltation de la vitesse, de la machine et de la rupture avec le passé." },
            { name: "Surréalisme", example: "Breton, Manifeste du surréalisme — dictée de la pensée", analysis: "Écriture automatique, libération de l'inconscient, l'art devient révolution." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser une poésie émancipée",
        steps: [
          "Identifier les ruptures formelles (vers libre, calligramme, prose poétique).",
          "Repérer les images surréalistes et leur dimension libératrice.",
          "Analyser le rapport entre forme libre et sens : la rupture sert-elle l'expression ?",
          "Situer dans le mouvement (futurisme, surréalisme, modernité).",
          "Conclure : l'émancipation formelle traduit-elle une libération intérieure ?",
        ],
      },
      audio: "Les outils : vers libre, calligramme, image surréaliste, synesthésie. Le vers libre et le calligramme d'Apollinaire libèrent la poésie des contraintes.",
    },
    vocabulary: {
      lists: {
        verbs: ["émanciper", "libérer", "innover", "rompre", "transgresser", "inventer", "révolutionner", "bouleverser", "dérégler", "s'affranchir", "se libérer", "s'ouvrir", "explorer", "expérimenter", "transmuter", "métamorphoser", "subvertir", "transgresser", "réinventer", "libérer"],
        adjectives: ["émancipé", "avant-garde", "moderne", "libre", "innovant", "surréaliste", "révolutionnaire", "transgressif", "subversif", "expérimental", "onirique", "automatique", "fragmenté", "polyphonique", "éclaté", "inconventionnel", "irrévérencieux", "novateur", "audacieux", "fugace"],
        nouns: ["émancipation", "avant-garde", "modernité", "vers libre", "calligramme", "surréalisme", "futurisme", "collage", "automatisme", "inconscient", "rêve", "image", "rupture", "liberté", "innovation", "révolution", "expérimentation", "subversion", "transgression", "avant-garde"],
      },
      audio: "Le vocabulaire : émancipation, avant-garde, modernité, vers libre, calligramme, surréalisme. Ces mots sont essentiels pour analyser la poésie moderne.",
    },
    works: [],
  },
  "Le théâtre de l'absurde": {
    definition: { items: ["Théâtre qui refuse la logique classique", "Déconstruction du langage", "Absurdité de l'existence"], audio: "Le théâtre de l'absurde refuse la logique classique, déconstruit le langage et met en scène l'absurdité de l'existence humaine." },
    context: { items: ["Parcours bac de français 1ère", "Ionesco, Beckett, Adamov", "Après-guerre et doute existentiel"], audio: "Ce parcours du bac de français en 1ère explore le théâtre de l'absurde, avec Ionesco et Beckett, dans le contexte de l'après-guerre et du doute existentiel." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Dialogue de sourds", example: "« — Il y a un signe à la porte. — Quel signe ? — Le signe de la porte. » — Ionesco, La Cantatrice chauve", analysis: "Les personnages parlent sans se comprendre, le langage perd sa fonction communicative." },
            { name: "Répétition", example: "« Attendre. Attendre. Toujours attendre. » — Beckett, En attendant Godot", analysis: "La répétition mime l'enlisement et la vacuité de l'existence." },
            { name: "Didascalie absurde", example: "« Silence. Long silence. Puis, un cri. » — Beckett", analysis: "Les didascalies structurent le vide, le silence devient un personnage à part entière." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre dérisoire", example: "« Nous sommes tous des bonshommes de neige. » — Ionesco", analysis: "Le rire naît de l'absurdité, mais il est teinté d'angoisse métaphysique." },
            { name: "Registre tragique absurde", example: "« La fin est au commencement. » — Beckett, Fin de partie", analysis: "La fatalité n'est plus divine mais ontologique : l'existence n'a pas de sens." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Théâtre de l'absurde", example: "Ionesco, La Cantatrice chauve", analysis: "Mouvement qui déconstruit le langage et la dramaturgie pour dire l'absurdité de la condition." },
            { name: "Existentialisme", example: "Sartre, Huis clos — l'enfer, c'est les autres", analysis: "L'existence précède l'essence : l'homme est condamné à inventer son sens." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser une scène absurde",
        steps: [
          "Identifier les ruptures dramaturgiques (pas d'intrigue, personnages types, circularité).",
          "Repérer le dialogue de sourds et la dégradation du langage.",
          "Analyser les didascalies et leur fonction (vide, répétition, silence).",
          "Étudier le registre : dérisoire, tragique absurde, ou comique métaphysique.",
          "Conclure : l'absurde dit-il l'angoisse ou invite-t-il à la révolte ?",
        ],
      },
      audio: "Les outils : dialogue de sourds, répétition, dérision, rupture des règles. Le dialogue de sourds crée un comique absurde et métaphysique.",
    },
    vocabulary: {
      lists: {
        verbs: ["déconstruire", "dérisionner", "répéter", "énumérer", "dégrader", "disloquer", "fragmenter", "vaciller", "s'enliser", "tourner", "tournoyer", "dériver", "s'égarer", "se perdre", "s'éteindre", "décliner", "découdre", "délayer", "désunir", "vaciller"],
        adjectives: ["absurde", "dérisoire", "incohérent", "existentialiste", "grotesque", "circulaire", "vide", "répétitif", "disloqué", "fragmenté", "métaphysique", "ontologique", "fataliste", "nihiliste", "épuré", "minimaliste", "irrationnel", "incommunicable", "délirant", "grotesque"],
        nouns: ["absurde", "dérision", "incohérence", "existentialisme", "grotesque", "dialogue de sourds", "répétition", "circularité", "didascalie", "silence", "vide", "angoisse", "absurdité", "fatalité", "condition", "néant", "solitude", "attente", "enlisement", "grotesque"],
      },
      audio: "Le vocabulaire : absurde, dérision, incohérence, existentialisme, grotesque. Ces termes permettent d'analyser le théâtre de l'absurde.",
    },
    works: [],
  },
  "Vivre et écrire aujourd'hui": {
    definition: { items: ["Littérature contemporaine et presse", "Témoignage et engagement moderne", "Écriture du présent"], audio: "Vivre et écrire aujourd'hui explore la littérature contemporaine et la presse comme témoignage et engagement, une écriture du présent." },
    context: { items: ["Parcours bac de français 1ère", "Littérature d'idées contemporaine", "Presse, blog, réseaux sociaux"], audio: "Ce parcours du bac de français en 1ère porte sur la littérature d'idées contemporaine, la presse et les nouveaux modes d'expression." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Témoignage", example: "« J'ai vu, j'étais là, je raconte. » — Ernaux, La Place", analysis: "L'auteur se fait témoin direct, l'écriture ancre le récit dans l'expérience vécue." },
            { name: "Plaidoyer moderne", example: "« Il faut agir maintenant, avant qu'il ne soit trop tard. » — article éditorial", analysis: "L'engagement direct appelle le lecteur à l'action, le texte devient un acte citoyen." },
            { name: "Chronique", example: "« Chaque lundi, je note ce qui m'a frappé. » — chroniqueur", analysis: "Format court et régulier qui capte l'actualité et l'interprète pour le lecteur." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre didactique", example: "« Voici ce qu'il faut comprendre de cette loi. » — article", analysis: "Ton pédagogique qui vise à éclairer le citoyen sur un sujet complexe." },
            { name: "Registre polémique", example: "« Ce silence est une honte. » — éditorial", analysis: "L'indignation directe qui dénonce et mobilise l'opinion." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Autofiction", example: "Ernaux, La Place — je raconte mon père", analysis: "Mélange de récit autobiographique et de fiction, le je est à la fois auteur et personnage." },
            { name: "Littérature de témoignage", example: "Camus, Chroniques algériennes", analysis: "L'écrivain témoigne de son époque et s'engage dans les débats contemporains." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse : analyser un texte contemporain",
        steps: [
          "Identifier le genre (article, chronique, témoignage, autofiction) et le support.",
          "Repérer la posture de l'auteur (témoins, expert, citoyen engagé ?).",
          "Analyser les procédés (plaidoyer, témoignage, ironie) et la stratégie argumentative.",
          "Étudier le registre (didactique, polémique) et le destinataire visé.",
          "Conclure : le texte éclaire-t-il, mobilise-t-il, ou transforme-t-il le lecteur ?",
        ],
      },
      audio: "Les outils : article de presse, chronique, témoignage, plaidoyer. L'article de presse combine information, analyse et engagement.",
    },
    vocabulary: {
      lists: {
        verbs: ["témoigner", "éclairer", "informer", "analyser", "interpréter", "engager", "dénoncer", "alerter", "mobiliser", "interroger", "questionner", "souligner", "révéler", "exposer", "chroniquer", "éditorialiser", "tribuner", "rapporter", "retranscrire", "documenter"],
        adjectives: ["contemporain", "engagé", "pédagogique", "polémique", "informatif", "analytique", "interactif", "numérique", "viral", "urgent", "actuel", "moderne", "libre", "indépendant", "pluraliste", "accessible", "réactif", "citoyen", "urgent", "moderne"],
        nouns: ["témoignage", "engagement", "chronique", "éditorial", "article", "tribune", "blog", "réseau social", "info", "fake news", "débat", "opinion", "citoyen", "presse", "média", "viralité", "actualité", "urgent", "pamphlet moderne", "contemporain"],
      },
      audio: "Le vocabulaire : témoignage, engagement, chronique, éditorial, pamphlet moderne, contemporain. Ces mots sont essentiels pour analyser les textes d'idées d'aujourd'hui.",
    },
    works: [],
  },
};

function generateGeneric(name) {
  const linkedBooks = OEUVRES.filter((b) => b.objetEtude === name);
  return {
    definition: { items: [`Séquence : ${name}`, "Contenu en cours de développement", "Structure prête à être enrichie"], audio: `Cette séquence s'intitule ${name}. Le contenu détaillé est en cours de développement.` },
    context: { items: ["Contexte littéraire à enrichir", "Époque et mouvements à définir"], audio: "Le contexte littéraire et historique de cette séquence sera enrichi prochainement." },
    tools: {
      subCategories: [
        {
          label: "Figures de style", emoji: "🎭",
          items: [
            { name: "Métaphore", example: "À enrichir avec une citation du programme", analysis: "Comparaison sans mot outil, image suggestive." },
            { name: "Comparaison", example: "À enrichir", analysis: "Rapprochement explicite de deux éléments via un mot outil (comme, tel)." },
            { name: "Personnification", example: "À enrichir", analysis: "Attribution de traits humains à un être inanimé ou non humain." },
          ],
        },
        {
          label: "Registres", emoji: "🎨",
          items: [
            { name: "Registre lyrique", example: "À enrichir", analysis: "Expression directe des émotions du moi." },
            { name: "Registre polémique", example: "À enrichir", analysis: "Ton combatif qui attaque une thèse adverse." },
          ],
        },
        {
          label: "Courants littéraires", emoji: "📚",
          items: [
            { name: "Romantisme", example: "À enrichir", analysis: "Culte du moi, de la nature et de l'émotion." },
            { name: "Réalisme", example: "À enrichir", analysis: "Représentation fidèle de la réalité sociale." },
          ],
        },
      ],
      method: {
        title: "💡 Méthode d'analyse",
        steps: ["Identifier le registre dominant.", "Repérer les figures de style.", "Analyser la visée de l'auteur.", "Conclure sur l'efficacité du texte."],
      },
      audio: "Les outils stylistiques de cette séquence seront bientôt disponibles.",
    },
    vocabulary: {
      lists: {
        verbs: ["analyser", "interpréter", "comprendre", "identifier", "relever", "étudier", "examiner", "dégager", "souligner", "mettre en évidence", "démontrer", "illustrer", "justifier", "comparer", "opposer", "relier", "associer", "distinguer", "caractériser", "définir"],
        adjectives: ["littéraire", "poétique", "romanesque", "théâtral", "argumentatif", "lyrique", "réaliste", "symboliste", "moderne", "classique", "engagé", "intime", "social", "philosophique", "critique", "expressif", "suggestif", "subjectif", "objectif", "descriptif"],
        nouns: ["texte", "auteur", "narrateur", "personnage", "registre", "figure", "style", "courant", "genre", "récit", "poème", "scène", "dialogue", "description", "argument", "thèse", "contexte", "époque", "mouvement", "œuvre"],
      },
      audio: "Le vocabulaire thématique sera enrichi prochainement.",
    },
    works: linkedBooks.map((b) => ({ title: b.title, bookId: b.id })),
  };
}

export function getMindMapData(sequenceName) {
  return SPECIFIC[sequenceName] || generateGeneric(sequenceName);
}