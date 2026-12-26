// Ateliers des matières « studio » : Sciences de l'ingénieur, Histoire-Géo,
// Anglais — Literature. Chaque atelier suit la même architecture que les
// autres matières : un cours adossé à des sources fiables, un entraînement
// (atelier d'essai / de dossier) et une partie méthode.
import { HIST_GEO_CURRICULUM } from "@/lib/curriculum/histGeoData";

const SOURCES = {
  programmes: { label: "Éduscol — programmes officiels", url: "https://eduscol.education.fr" },
  education: { label: "Ministère de l'Éducation nationale", url: "https://www.education.gouv.fr" },
  lumni: { label: "Lumni — cours et vidéos", url: "https://www.lumni.fr" },
  gallica: { label: "Gallica — Bibliothèque nationale de France", url: "https://gallica.bnf.fr" },
  persee: { label: "Persée — revues scientifiques", url: "https://www.persee.fr" },
  openedition: { label: "OpenEdition — sciences humaines", url: "https://www.openedition.org" },
  viePublique: { label: "Vie-publique.fr — institutions et politiques", url: "https://www.vie-publique.fr" },
  insee: { label: "INSEE — données statistiques", url: "https://www.insee.fr" },
  cnrs: { label: "CNRS — recherche scientifique", url: "https://www.cnrs.fr" },
  cea: { label: "CEA — énergie et technologies", url: "https://www.cea.fr" },
  techniques: { label: "Techniques de l'ingénieur", url: "https://www.techniques-ingenieur.fr" },
  nasa: { label: "NASA — ressources techniques", url: "https://www.nasa.gov" },
  britannica: { label: "Encyclopaedia Britannica", url: "https://www.britannica.com" },
  poetry: { label: "Poetry Foundation", url: "https://www.poetryfoundation.org" },
  bl: { label: "British Library — ressources littéraires", url: "https://www.bl.uk" },
  gutenberg: { label: "Project Gutenberg — textes libres de droits", url: "https://www.gutenberg.org" },
  shakespeare: { label: "MIT — Shakespeare complet", url: "https://shakespeare.mit.edu" },
  poets: { label: "Academy of American Poets", url: "https://poets.org" },
};

// ── Histoire-Géographie : les chapitres sont ceux du programme déjà en place,
// chaque chapitre ouvre le cours existant (fiches, cartes mentales, EMC). ──
const HG_SOURCES = {
  histoire: [SOURCES.education, SOURCES.programmes, SOURCES.lumni, SOURCES.gallica],
  geographie: [SOURCES.programmes, SOURCES.lumni, SOURCES.insee, SOURCES.viePublique],
  emc: [SOURCES.education, SOURCES.viePublique, SOURCES.lumni],
};

function hgChapters(level) {
  const lvl = HIST_GEO_CURRICULUM[level];
  if (!lvl) return [];
  return lvl.subParts
    .filter((sp) => !sp.isMethod)
    .flatMap((sp) =>
      sp.items.map((item) => ({
        id: `hg-${level}-${item.label}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: item.label,
        family: sp.name,
        familyColor: sp.color,
        redirect: {
          path: "/hist-geo-emc",
          state: { discipline: item.discipline, level, chapter: item.label },
        },
        sources: HG_SOURCES[item.discipline] || HG_SOURCES.histoire,
      })),
    );
}

const HG_LEVELS = Object.keys(HIST_GEO_CURRICULUM);

export const STUDIOS = {
  // ═══════════════════════════ SCIENCES DE L'INGÉNIEUR ═════════════════════
  "sciences-ingenieur": {
    id: "sciences-ingenieur",
    name: "Sciences de l'ingénieur",
    short: "SI",
    emoji: "🛠️",
    color: "#6366F1",
    gradient: "from-indigo-400 to-violet-500",
    tagline: "Analyser, modéliser, justifier une solution technique",
    levels: ["2nde", "1ère", "Terminale"],
    sources: [SOURCES.programmes, SOURCES.education, SOURCES.cea, SOURCES.techniques, SOURCES.cnrs],
    chapters: {
      "2nde": [
        {
          id: "si-2nde-besoin",
          title: "Du besoin au cahier des charges",
          essentiel:
            "Un système technique n'existe que pour rendre un service à un utilisateur. Le cahier des charges fonctionnel (CdCF) traduit ce besoin en fonctions de service et en contraintes mesurables, qui serviront ensuite à comparer les solutions.",
          notions: [
            { title: "Besoin et fonctions de service", text: "Le besoin se formule par un utilisateur, un usage et un milieu d'utilisation. Chaque fonction de service décrit ce que le système doit apporter à l'utilisateur, indépendamment de la solution technique choisie." },
            { title: "Contraintes", text: "Une contrainte est une exigence imposée au concepteur : normes et sécurité, coût maximal, masse, encombrement, durée de vie, impact environnemental, conditions d'utilisation." },
            { title: "Critères et niveaux", text: "Un critère d'appréciation est la grandeur qui permet de vérifier une fonction (autonomie, effort, temps de charge). Son niveau est la valeur attendue, avec une tolérance." },
            { title: "Valider un CdCF", text: "Un CdCF est valide si chaque fonction possède au moins un critère mesurable et si le besoin de l'utilisateur est couvert sans ajouter de solution imposée." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.lumni],
        },
        {
          id: "si-2nde-chaines",
          title: "Chaîne d'énergie et chaîne d'information",
          essentiel:
            "Tout système automatisé se lit en deux chaînes : celle qui transporte et convertit l'énergie, et celle qui transporte l'information. Les séparer permet de comprendre où se situent les pertes et où se décide le comportement du système.",
          notions: [
            { title: "Chaîne d'énergie", text: "Alimenter → Distribuer → Convertir → Transmettre. Exemple du vélo à assistance électrique : batterie, variateur, moteur, transmission par courroie." },
            { title: "Chaîne d'information", text: "Acquérir → Traiter → Communiquer. Les capteurs acquièrent une grandeur physique, le calculateur la traite selon un programme, l'interface la communique à l'utilisateur." },
            { title: "Rendement", text: "Le rendement d'un constituant est le rapport puissance utile / puissance absorbée, toujours inférieur à 1. Le rendement global est le produit des rendements des constituants en série." },
            { title: "Lire un schéma", text: "Sur un schéma fonctionnel, on repère d'abord les deux chaînes, puis les grandeurs d'entrée et de sortie de chaque bloc, avec leur unité." },
          ],
          sources: [SOURCES.programmes, SOURCES.cea, SOURCES.techniques],
        },
        {
          id: "si-2nde-representation",
          title: "Représenter et modéliser un système",
          essentiel:
            "Avant de calculer, il faut représenter : une pièce se dessine en projection orthogonale et se cote, un mécanisme se modélise par un schéma cinématique, un assemblage se décrit par une nomenclature.",
          notions: [
            { title: "Projection orthogonale", text: "Vue de face, vue de dessus, vue de gauche : chaque vue montre la pièce projetée sur un plan perpendiculaire à l'observateur. Les arêtes cachées sont en traits interrompus." },
            { title: "Cotation et tolérances", text: "La cotation donne les dimensions nécessaires à la fabrication ; les tolérances indiquent l'intervalle acceptable. Une cote en double est une faute de dessin." },
            { title: "Modèle 3D et nomenclature", text: "Le modèle numérique (CAO) porte la géométrie ; la nomenclature liste les pièces, leurs repères et leurs quantités." },
            { title: "Schéma cinématique", text: "Il remplace chaque pièce par son symbole normalisé et chaque liaison (pivot, glissière, rotule) par son symbole, en indiquant les mobilités." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques],
        },
      ],
      "1ère": [
        {
          id: "si-1ere-sysml",
          title: "Analyse fonctionnelle et diagrammes SysML",
          essentiel:
            "SysML sert à décrire un système avant de le concevoir : qui l'utilise, quelles exigences il doit satisfaire, de quels blocs il est composé. Chaque exigence doit pouvoir être reliée à une solution et à un test.",
          notions: [
            { title: "Cas d'utilisation", text: "Un acteur (utilisateur ou système extérieur) réalise des cas d'utilisation avec le système. Cela délimite le périmètre du système étudié." },
            { title: "Diagramme d'exigences", text: "Chaque exigence porte un identifiant et une valeur cible vérifiable (par exemple : autonomie supérieure à 60 km). Les exigences se décomposent en exigences filles." },
            { title: "BDD et IBD", text: "Le diagramme de définition de blocs décrit la structure (composition, spécialisation) ; le diagramme de blocs internes décrit les flux entre blocs." },
            { title: "Traçabilité", text: "Une exigence non reliée à un bloc et à un essai est une exigence non tenue. La traçabilité exigence → solution → validation est attendue dans tout dossier." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
        {
          id: "si-1ere-transmission",
          title: "Transmission et conversion de puissance",
          essentiel:
            "Un moteur tourne trop vite et avec trop peu de couple pour l'usage : réducteurs, poulies et engrenages adaptent vitesse et couple. Le rendement mesure ce que la transmission consomme au passage.",
          notions: [
            { title: "Rapport de transmission", text: "r = ωsortie / ωentrée = Zentraînement / Zentraîné pour un engrenage. Un réducteur a r < 1 : la vitesse baisse, le couple augmente." },
            { title: "Puissance et couple", text: "P = C · ω (C en N·m, ω en rad/s). À puissance constante, diviser la vitesse par deux multiplie le couple par deux." },
            { title: "Rendement d'une transmission", text: "η = P utile / P absorbée. Les pertes viennent du frottement et de la déformation : un train d'engrenages a un rendement de l'ordre de 0,95 à 0,98 par étage." },
            { title: "Choix d'une solution", text: "On compare les solutions (courroie, chaîne, engrenage, vis-écrou) sur le rapport, le rendement, l'encombrement, le bruit et la maintenance." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cea],
        },
        {
          id: "si-1ere-statique",
          title: "Statique et moments",
          essentiel:
            "Un solide reste immobile si les forces qui s'exercent sur lui se compensent et si leurs moments se compensent. Le principe fondamental de la statique permet de calculer les efforts dans une liaison.",
          notions: [
            { title: "Bilan des actions mécaniques", text: "On isole un solide, on recense toutes les actions extérieures (pesanteur, contact, pression) et on les modélise par des forces ou des torseurs." },
            { title: "Moment d'une force", text: "M = F · d, où d est la distance perpendiculaire entre l'axe et la direction de la force. Le moment s'exprime en N·m et dépend du point de calcul." },
            { title: "Principe fondamental de la statique", text: "La somme des forces est nulle et la somme des moments est nulle. Ces deux conditions donnent les équations à résoudre." },
            { title: "Ordre de grandeur", text: "On vérifie toujours le résultat par un ordre de grandeur et par le sens physique : une poutre ne peut pas supporter un effort dirigé vers le haut sans appui." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques],
        },
        {
          id: "si-1ere-capteurs",
          title: "Capteurs et chaîne d'information",
          essentiel:
            "Un capteur convertit une grandeur physique en signal exploitable. Entre la grandeur réelle et la valeur affichée, il y a une conversion analogique-numérique, une quantification et un traitement : chacune introduit une erreur.",
          notions: [
            { title: "Capteur et conditionneur", text: "Le capteur délivre une tension ou un courant proportionnel à la grandeur mesurée ; le conditionneur met ce signal au format attendu par le calculateur." },
            { title: "Sensibilité et étendue de mesure", text: "La sensibilité est le rapport variation de sortie / variation d'entrée ; l'étendue de mesure est l'intervalle où le capteur est fiable." },
            { title: "Conversion analogique-numérique", text: "Un CAN code une tension sur n bits. La résolution vaut (tension pleine échelle) / 2^n : elle fixe le plus petit écart détectable." },
            { title: "Erreurs", text: "Erreur de justesse (décalage), de linéarité, de quantification et erreur de mesure : on les distingue pour savoir si le problème vient du capteur ou du traitement." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
      ],
      // ── Terminale — programme de spécialité SI : analyse fonctionnelle,
      // mécanique, énergie, information, automatique, ingénierie et société.
      "Terminale": [
        {
          id: "si-term-exigences",
          title: "Analyse fonctionnelle et exigences (SysML)",
          essentiel:
            "En Terminale, l'analyse fonctionnelle se mène avec SysML : on identifie les acteurs et les cas d'utilisation, on formalise les exigences avec des valeurs cibles vérifiables, puis on relie chaque exigence à un bloc de la solution et à un essai de validation.",
          notions: [
            { title: "Cas d'utilisation et périmètre", text: "Le diagramme de cas d'utilisation délimite le système : acteurs externes d'un côté, fonctions rendues au profit de ces acteurs de l'autre. Tout ce qui n'est ni acteur ni cas d'utilisation est hors périmètre." },
            { title: "Exigences et critères", text: "Une exigence s'écrit avec un identifiant, une contrainte et une valeur cible mesurable (par exemple : autonomie ≥ 60 km, masse ≤ 22 kg). Une exigence sans valeur vérifiable ne peut pas être validée." },
            { title: "BDD et IBD", text: "Le diagramme de définition de blocs (BDD) décrit la structure statique : composition, spécialisation, quantités. Le diagramme de blocs internes (IBD) décrit les flux de matière, d'énergie et d'information entre blocs." },
            { title: "Traçabilité exigence → solution → essai", text: "Le dossier technique attendu au bac relie chaque exigence à la fonction technique qui la porte et au protocole d'essai qui la vérifie. Une exigence orpheline est une exigence non tenue." },
          ],
          sources: [SOURCES.programmes, SOURCES.education, SOURCES.techniques],
        },
        {
          id: "si-term-cinematique",
          title: "Cinématique du solide",
          essentiel:
            "La cinématique décrit les mouvements sans s'occuper des efforts : on choisit un référentiel, on repère les trajectoires, puis on relie vitesses et accélérations pour dimensionner une transmission ou vérifier un cahier des charges.",
          notions: [
            { title: "Référentiel et repère", text: "Un mouvement n'existe que par rapport à un référentiel. Le repère (origine + trois axes) permet d'exprimer le vecteur position d'un point du solide." },
            { title: "Vitesse et accélération", text: "Le vecteur vitesse est la dérivée du vecteur position par rapport au temps ; l'accélération est la dérivée du vecteur vitesse. En mouvement circulaire, l'accélération possède une composante centripète v²/r." },
            { title: "Mouvements usuels", text: "Translation rectiligne uniforme (vitesse constante), rotation uniforme autour d'un axe fixe (ω constante), mouvement rectiligne uniformément varié (accélération constante) : chaque cas donne une relation simple entre position, vitesse et temps." },
            { title: "Relation entrée / sortie d'une transmission", text: "Pour un réducteur de rapport r, ωsortie = r · ωentrée et Csorite = Centrée / r (aux pertes près). Le produit couple × vitesse se conserve à rendement près." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques],
        },
        {
          id: "si-term-statique",
          title: "Statique et dynamique",
          essentiel:
            "La statique détermine les efforts dans les liaisons d'un système à l'équilibre ; la dynamique relie ces efforts au mouvement. Les deux reposent sur le même bilan des actions mécaniques, complété par l'énergie.",
          notions: [
            { title: "Bilan des actions mécaniques", text: "On isole un solide (ou un ensemble), on recense toutes les actions extérieures : pesanteur, contacts, pression, ressort. Chaque action est modélisée par une force ou un torseur." },
            { title: "Principe fondamental de la statique", text: "À l'équilibre, la somme des forces est nulle et la somme des moments en un point est nulle. Ces deux équations vectorielles donnent jusqu'à six équations scalaires dans l'espace." },
            { title: "Moment et couple", text: "Le moment d'une force vaut M = F · d, où d est la distance perpendiculaire à la direction de la force. Un couple est un torseur de résultante nulle dont le moment ne dépend pas du point." },
            { title: "Dynamique et énergie", text: "En mouvement, la somme des efforts vaut m · a (translation) ou J · dω/dt (rotation). Le théorème de l'énergie cinétique relie le travail des efforts à la variation d'énergie cinétique." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
        {
          id: "si-term-rdm",
          title: "Résistance des matériaux et choix de matériaux",
          essentiel:
            "Une pièce se déforme puis peut rompre sous l'effort. La contrainte compare l'effort à la section, la déformation caractérise l'allongement, et le coefficient de sécurité compare la contrainte réelle à la limite du matériau.",
          notions: [
            { title: "Contrainte normale", text: "σ = F / S, en MPa (N/mm²). En traction ou compression simple, la contrainte est uniforme si la pièce est droite et de section constante." },
            { title: "Essai de traction", text: "La courbe contrainte-déformation donne la limite d'élasticité Re, la résistance maximale Rm et l'allongement à la rupture A%. Ces trois grandeurs suffisent à comparer deux matériaux." },
            { title: "Déformation et raideur", text: "Dans le domaine élastique, σ = E · ε (loi de Hooke), où E est le module d'Young. L'allongement vaut ΔL = F · L / (E · S) : une pièce longue et fine se déforme davantage." },
            { title: "Dimensionnement", text: "On choisit la section pour que σ ≤ Re / s (s = coefficient de sécurité), puis on vérifie que la déformation reste admissible pour l'usage." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques],
        },
        {
          id: "si-term-energie",
          title: "Chaîne d'énergie et rendement",
          essentiel:
            "La chaîne d'énergie décrit le trajet de la puissance, de la source jusqu'à l'actionneur : alimenter, distribuer, convertir, transmettre. Le rendement mesure ce qui est perdu à chaque étage.",
          notions: [
            { title: "Puissance et couple", text: "En rotation, P = C · ω (C en N·m, ω en rad/s) ; en translation, P = F · v. Une même puissance peut être obtenue avec beaucoup de couple et peu de vitesse, ou l'inverse." },
            { title: "Rendement", text: "η = P utile / P absorbée, toujours inférieur à 1. Le rendement global d'une chaîne en série est le produit des rendements de chaque constituant." },
            { title: "Bilan de puissance", text: "On écrit Pabsorbée = Putile + pertes. Les pertes sont thermiques (frottement, effet Joule, pertes fer) : elles expliquent l'échauffement et limitent le point de fonctionnement." },
            { title: "Choix de l'actionneur", text: "On compare moteur à courant continu, brushless, asynchrone et vérin selon le couple, la vitesse, la précision, l'encombrement, la maintenance et l'autonomie." },
          ],
          sources: [SOURCES.programmes, SOURCES.cea, SOURCES.techniques],
        },
        {
          id: "si-term-information",
          title: "Chaîne d'information, capteurs et conversion",
          essentiel:
            "La chaîne d'information acquiert une grandeur physique, la convertit en signal numérique, la traite puis la communique. Chaque étape introduit une erreur qu'il faut savoir chiffrer.",
          notions: [
            { title: "Capteur et conditionneur", text: "Le capteur délivre une grandeur électrique proportionnelle à la grandeur mesurée ; le conditionneur (pont, amplificateur, filtre) l'adapte à l'entrée du convertisseur." },
            { title: "Sensibilité, étendue, résolution", text: "La sensibilité est la variation de sortie pour une variation d'entrée ; l'étendue de mesure est l'intervalle de validité ; la résolution est le plus petit écart détectable." },
            { title: "Conversion analogique-numérique", text: "Un CAN code la tension sur n bits : le quantum vaut Upleine échelle / 2^n. Une tension de 5 V sur 10 bits donne un quantum d'environ 4,9 mV." },
            { title: "Traitement et erreurs", text: "Le calculateur applique une loi de conversion (linéarisation, moyenne, filtre). Erreur de justesse, de linéarité, de quantification et bruit se cumulent : on les compare à l'exigence de mesure." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
        {
          id: "si-term-embarque",
          title: "Numérique embarqué et objets communicants",
          essentiel:
            "Un microcontrôleur acquiert, traite et commande en boucle. Autour de lui, les bus et les protocoles sans fil relient le système local au réseau, avec des contraintes fortes d'énergie et de sécurité.",
          notions: [
            { title: "Microcontrôleur et programme", text: "Le programme s'exécute en boucle : lire les entrées, traiter, écrire les sorties. Les entrées-sorties se configurent (numériques, analogiques, PWM) avant tout usage." },
            { title: "Bus de terrain", text: "I2C (deux fils, composants adressés), SPI (rapide, quatre fils), UART (point à point) : on choisit selon le débit, le nombre d'esclaves et la longueur des liaisons." },
            { title: "Communication sans fil", text: "Wi-Fi (débit élevé, consommation forte), Bluetooth Low Energy (appairé, faible consommation), LoRa (longue portée, très faible débit) : le choix découle de l'autonomie et de la portée exigées." },
            { title: "Sûreté de fonctionnement", text: "Un objet communicant doit authentifier ses messages, résister aux coupures d'alimentation et rester dans son budget énergétique. Un défaut de sécurité est un défaut de conception." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
        {
          id: "si-term-asservissement",
          title: "Asservissements et stabilité",
          essentiel:
            "Un asservissement compare en permanence la consigne et la mesure pour corriger l'écart. Cette boucle fermée rend le système insensible aux perturbations, mais peut aussi le rendre instable.",
          notions: [
            { title: "Boucle ouverte et boucle fermée", text: "En boucle ouverte, la sortie ne sert pas à la commande. En boucle fermée, le capteur renvoie la mesure et le correcteur agit sur l'écart ε = consigne − mesure." },
            { title: "Correcteurs", text: "Le correcteur proportionnel amplifie l'écart ; le correcteur intégral annule l'erreur statique mais ralentit la réponse ; le dérivé anticipe et réduit le dépassement." },
            { title: "Performances", text: "Stabilité, précision (erreur statique), rapidité (temps de réponse à 5 %) et dépassement : ces quatre performances se dégradent souvent les unes les autres, d'où la notion de compromis réglé." },
            { title: "Stabilité", text: "Un système est stable si sa réponse revient à l'équilibre après une perturbation. Un gain trop élevé provoque des oscillations qui divergent : on vérifie la stabilité avant d'augmenter la précision." },
          ],
          sources: [SOURCES.programmes, SOURCES.techniques, SOURCES.cnrs],
        },
        {
          id: "si-term-eco",
          title: "Éco-conception et analyse du cycle de vie",
          essentiel:
            "Concevoir durablement, c'est comparer les solutions sur tout leur cycle de vie : extraction des matières, fabrication, usage, fin de vie. Le bilan énergétique chiffre ce que consomme réellement le système.",
          notions: [
            { title: "Analyse du cycle de vie", text: "L'ACV quantifie les impacts (énergie, gaz à effet de serre, eau, ressources) étape par étape, du berceau à la tombe. Elle permet de repérer l'étape la plus impactante, souvent l'usage ou la fabrication." },
            { title: "Leviers de conception", text: "Réduire la masse, choisir des matériaux recyclables, allonger la durée de vie, faciliter le démontage et la réparation, limiter le nombre de matériaux différents." },
            { title: "Sobriété et usage", text: "Le meilleur gain vient souvent de l'usage : dimensionner juste, supprimer la veille inutile, informer l'utilisateur de sa consommation réelle." },
            { title: "Réglementation et normes", text: "Les exigences environnementales (indice de réparabilité, éco-labels, directives) s'ajoutent au cahier des charges : elles deviennent des critères de comparaison des solutions." },
          ],
          sources: [SOURCES.programmes, SOURCES.cea, SOURCES.cnrs],
        },
      ],
    },
    methods: [
      {
        id: "si-besoin",
        title: "Analyser le besoin",
        icon: "🔎",
        subtitle: "Du problème exprimé aux critères mesurables",
        steps: [
          { title: "Nommer l'utilisateur et l'usage", description: "Qui utilise le système, dans quel milieu, pour quelle activité ? Sans cela, aucune exigence n'est justifiable." },
          { title: "Formuler les fonctions de service", description: "Un verbe à l'infinitif + un complément : « permettre à l'utilisateur de se déplacer sans effort »." },
          { title: "Associer un critère et un niveau", description: "Chaque fonction reçoit une grandeur mesurable et une valeur cible avec tolérance." },
          { title: "Lister les contraintes", description: "Normes, sécurité, coût, masse, énergie, maintenance, environnement." },
          { title: "Vérifier la cohérence", description: "Aucune solution imposée, aucune exigence sans critère, aucune contradiction entre deux niveaux." },
        ],
        example:
          "Besoin : « me déplacer en ville sans transpirer ». Fonction : « assister l'utilisateur dans son pédalage ». Critère : couple d'assistance (N·m), niveau ≥ 30 N·m. Contraintes : autonomie ≥ 50 km, masse ≤ 22 kg, charge en 3 h.",
      },
      {
        id: "si-conception",
        title: "Comparer et justifier des solutions",
        icon: "⚖️",
        subtitle: "La démarche de conception attendue au bac",
        steps: [
          { title: "Poser les fonctions à assurer", description: "Reprendre les fonctions du CdCF concernées par le choix technique." },
          { title: "Lister les solutions possibles", description: "Au moins trois familles de solutions, sans en privilégier une d'emblée." },
          { title: "Choisir des critères de comparaison", description: "Performance, rendement, encombrement, coût, masse, maintenance, impact environnemental." },
          { title: "Comparer avec des valeurs", description: "Un tableau de comparaison chiffré, pas des adjectifs : chaque case porte une valeur ou une note justifiée." },
          { title: "Conclure et assumer le compromis", description: "La solution retenue est celle qui respecte le mieux les critères prioritaires, en expliquant ce qui est sacrifié." },
        ],
        example:
          "Pour transmettre le mouvement : courroie (silencieuse, glissement possible), chaîne (robuste, bruyante), engrenage (précis, rigide). Avec un besoin de précision d'angle, l'engrenage est retenu malgré son bruit.",
      },
      {
        id: "si-calcul",
        title: "Rédiger un calcul technique",
        icon: "📐",
        subtitle: "Notation, unités, vérification",
        steps: [
          { title: "Écrire la relation littérale", description: "La formule d'abord, avec les grandeurs nommées, jamais les valeurs directement." },
          { title: "Convertir dans les unités du système international", description: "mm → m, tr/min → rad/s, g → kg. Une conversion oubliée fausse tout le résultat." },
          { title: "Calculer et arrondir", description: "Trois chiffres significatifs, unité explicite, résultat encadré." },
          { title: "Vérifier l'ordre de grandeur", description: "Le résultat est-il plausible ? Un couple de 5000 N·m pour une trottinette signale une erreur." },
          { title: "Conclure par rapport au critère", description: "« Le couple disponible (32 N·m) est supérieur au critère (30 N·m) : la fonction est assurée. »" },
        ],
        example:
          "ω = 2πN/60 avec N = 3000 tr/min, donc ω ≈ 314 rad/s. P = C·ω = 2,5 × 314 ≈ 785 W, cohérent avec un moteur de 800 W.",
      },
    ],
    studio: {
      title: "Atelier de dossier technique",
      subtitle: "Problématique technique, plan argumenté, rédaction justifiée.",
      placeholder: "Justifier le choix d'un moteur brushless plutôt qu'un moteur à courant continu pour une trottinette électrique…",
      essayLabel: "Dossier",
      planLabel: "Plan & arguments",
      language: "fr",
      samples: [
        "Justifier le choix d'un moteur brushless plutôt qu'un moteur à courant continu pour une trottinette électrique.",
        "Comparer un capteur infrarouge et un capteur à ultrasons pour la détection d'obstacle d'un robot.",
        "Analyser les pertes d'énergie dans la chaîne de transmission d'un vélo à assistance électrique.",
      ],
      rubric: [
        "Problématique technique claire",
        "Critères de comparaison explicites",
        "Valeurs et unités correctes",
        "Justification du compromis retenu",
        "Conclusion reliée au cahier des charges",
      ],
    },
  },

  // ═══════════════════════════ HISTOIRE-GÉOGRAPHIE ═════════════════════════
  "hist-geo": {
    id: "hist-geo",
    name: "Histoire-Géographie",
    short: "HG",
    emoji: "🌍",
    color: "#F59E0B",
    gradient: "from-amber-400 to-orange-500",
    tagline: "Chronologie, échelles et acteurs — puis la composition",
    levels: HG_LEVELS,
    sources: [SOURCES.education, SOURCES.programmes, SOURCES.lumni, SOURCES.gallica, SOURCES.viePublique, SOURCES.insee],
    chapters: Object.fromEntries(HG_LEVELS.map((lvl) => [lvl, hgChapters(lvl)])),
    methods: [
      {
        id: "hg-composition",
        title: "La composition (dissertation)",
        icon: "✍️",
        subtitle: "Sujet, problématique, plan, rédaction",
        steps: [
          { title: "Décoder le sujet", description: "Repérer le cadre spatial, la période, le type de sujet (analyse, bilan, « dans quelle mesure ») et les mots-clés à définir." },
          { title: "Dégager la problématique", description: "Une tension entre deux idées, formulée en une question. Elle doit être tranchée par le plan." },
          { title: "Construire un plan", description: "Deux ou trois parties, chacune répondant à une part de la problématique. Une partie ne décrit jamais, elle démontre." },
          { title: "Mobiliser les repères", description: "Dates, acteurs nommés, lieux, échelles, chiffres : chaque argument s'appuie sur au moins un repère précis." },
          { title: "Rédiger introduction et conclusion", description: "Introduction : contexte, sujet, problématique, annonce du plan. Conclusion : réponse nette et mise en perspective." },
        ],
        example:
          "Sujet : « Dans quelle mesure l'occupation nazie de l'Europe a-t-elle servi l'économie de guerre allemande ? » Problématique : prédation économique et projet racial entrent en concurrence. Plan : 1) une exploitation systématique, 2) une idéologie qui prime sur l'efficacité, 3) les contradictions qui accélèrent la défaite.",
      },
      {
        id: "hg-document",
        title: "L'étude critique de documents",
        icon: "🔍",
        subtitle: "Nature, auteur, contexte, portée, limites",
        steps: [
          { title: "Présenter le document", description: "Nature, auteur, date, destinataire, contexte de production, thème." },
          { title: "Dégager l'idée principale", description: "Ce que le document dit, en une phrase, sans recopier." },
          { title: "Analyser et critiquer", description: "Relever les procédés, les omissions, le point de vue de l'auteur : que veut-il faire croire ?" },
          { title: "Confronter au cours", description: "Ce que le document confirme, nuance ou contredit, avec d'autres exemples datés." },
          { title: "Répondre à la consigne", description: "Une réponse organisée qui utilise le document comme preuve, jamais comme simple illustration." },
        ],
        example:
          "Discours de Pétain du 17 juin 1940 : document officiel, adressé à la nation, dans un contexte de défaite. Il annonce la demande d'armistice ; sa portée est politique et sa limite est qu'il ne dit rien des conditions réelles de l'armistice.",
      },
      {
        id: "hg-croquis",
        title: "Le croquis de géographie",
        icon: "🗺️",
        subtitle: "Titre, légende organisée, figurés",
        steps: [
          { title: "Lire le sujet et choisir l'échelle", description: "Le croquis répond à un sujet précis : l'échelle et le cadrage en découlent." },
          { title: "Organiser la légende", description: "Deux ou trois parties qui suivent le plan du croquis, chaque figuré ayant un sens unique." },
          { title: "Choisir des figurés lisibles", description: "Aplats pour les ensembles, hachures pour les dynamiques, flèches pour les flux, ponctuels pour les lieux majeurs." },
          { title: "Réaliser proprement", description: "Crayon, couleurs limitées, écriture horizontale, figurés de taille proportionnée." },
          { title: "Titrer et vérifier", description: "Un titre qui reprend le sujet ; toute la légende doit figurer sur le croquis, et rien de plus." },
        ],
        example:
          "Sujet : « L'organisation du territoire français ». Légende : 1) des métropoles inégalement réparties, 2) des axes et des flux, 3) des territoires en marge. Titre : « Un territoire organisé par ses métropoles et ses axes ».",
      },
    ],
    studio: {
      title: "Atelier de composition",
      subtitle: "Repères chronologiques, jeux d'échelles et acteurs nommés.",
      placeholder: "Dans quelle mesure la mondialisation réduit-elle les inégalités de développement ?",
      essayLabel: "Composition",
      planLabel: "Plan & arguments",
      language: "fr",
      samples: [
        "Dans quelle mesure l'occupation nazie de l'Europe (1939-1945) a-t-elle eu pour but d'approvisionner l'Allemagne ?",
        "La mondialisation réduit-elle les inégalités de développement ?",
        "1945, un tournant dans l'histoire du monde ?",
      ],
      rubric: [
        "Problématique explicite et tranchée",
        "Repères chronologiques exacts",
        "Jeux d'échelles maîtrisés",
        "Acteurs nommés et datés",
        "Conclusion qui répond à la problématique",
      ],
    },
  },

  // ═══════════════════════ ANGLAIS — LITERATURE ════════════════════════════
  "anglais-lit": {
    id: "anglais-lit",
    name: "Anglais — Literature",
    short: "Literature",
    emoji: "📚",
    color: "#0EA5E9",
    gradient: "from-sky-400 to-blue-500",
    tagline: "Read closely, argue precisely, write in English",
    levels: ["2nde", "1ère", "Terminale"],
    sources: [SOURCES.programmes, SOURCES.bl, SOURCES.gutenberg, SOURCES.poetry, SOURCES.britannica, SOURCES.shakespeare],
    chapters: {
      "2nde": [
        {
          id: "lit-2nde-short-story",
          title: "The Short Story — voice, twist, ending",
          essentiel:
            "La nouvelle concentre une histoire en quelques pages : un narrateur, un cadre, un tournant. L'analyse porte sur la voix narrative, le rythme et la chute, qui change le sens de tout ce qui précède.",
          notions: [
            { title: "Narrator & point of view", text: "First-person narrator (I), third-person limited (he/she, one character's mind) or omniscient. The choice decides what the reader can know." },
            { title: "Setting", text: "The time and place are never neutral: a decaying house, a cold kitchen or a crowded street carries meaning before a single word of dialogue." },
            { title: "The twist", text: "A short story often ends on a reversal. The reader must then reread earlier clues — the ending is prepared, never random." },
            { title: "Key texts", text: "Edgar Allan Poe, « The Tell-Tale Heart » (1843) ; Katherine Mansfield, « The Doll's House » (1922) ; Roald Dahl, « Lamb to the Slaughter » (1953)." },
          ],
          sources: [SOURCES.gutenberg, SOURCES.bl, SOURCES.britannica],
        },
        {
          id: "lit-2nde-poetry",
          title: "Poetry — sound, image, rhythm",
          essentiel:
            "Un poème se lit d'abord à voix haute : le rythme, les sonorités et les images portent une part du sens que la paraphrase détruit. On repère la forme avant d'interpréter.",
          notions: [
            { title: "Form", text: "Stanza, line, rhyme scheme (ABAB), free verse. A sonnet has fourteen lines and a turn (volta) between the octave and the sestet." },
            { title: "Rhythm", text: "Metre counts stressed and unstressed syllables: iambic pentameter (ten syllables, five beats) is the backbone of English poetry." },
            { title: "Imagery & figures", text: "Simile (like/as), metaphor, personification, symbol. An image is analysed by what it compares, not by what it decorates." },
            { title: "Key texts", text: "Emily Dickinson, « Because I could not stop for Death » ; Robert Frost, « The Road Not Taken » ; Wilfred Owen, « Dulce et Decorum Est »." },
          ],
          sources: [SOURCES.poetry, SOURCES.poets, SOURCES.bl],
        },
        {
          id: "lit-2nde-drama",
          title: "Drama — Shakespeare's stage",
          essentiel:
            "Au théâtre, le texte est écrit pour être joué : les didascalies, l'espace, le rythme des répliques et le public participent au sens. Une scène s'analyse comme une action, pas comme un poème.",
          notions: [
            { title: "Dramatic structure", text: "Exposition, complication, crisis, climax, resolution. Each act moves the conflict forward." },
            { title: "Stage directions", text: "Entrances, exits, asides and soliloquies tell the actor and the reader what cannot be said aloud." },
            { title: "Dramatic irony", text: "The audience knows what a character ignores: this gap creates tension and, in comedy, laughter." },
            { title: "Key texts", text: "Shakespeare, « A Midsummer Night's Dream » (1595) ; « Romeo and Juliet » (1597) ; Tennessee Williams, « A Streetcar Named Desire » (1947)." },
          ],
          sources: [SOURCES.shakespeare, SOURCES.bl, SOURCES.britannica],
        },
      ],
      "1ère": [
        {
          id: "lit-1ere-novel",
          title: "The Novel — character, point of view, setting",
          essentiel:
            "Le roman construit un monde et une conscience. Analyser un extrait, c'est montrer comment le narrateur installe un point de vue, un cadre et un personnage — puis ce que cela produit sur le lecteur.",
          notions: [
            { title: "Characterisation", text: "Direct (what the narrator says) and indirect (speech, actions, reactions of others). A character is built by details, not by a summary." },
            { title: "Point of view", text: "Free indirect speech blends the narrator's voice and the character's thoughts; it creates ambiguity and intimacy." },
            { title: "Setting as meaning", text: "The ballroom, the valley of ashes, the locked room: space organises social relations and reveals the theme." },
            { title: "Key texts", text: "Jane Austen, « Pride and Prejudice » (1813) ; F. Scott Fitzgerald, « The Great Gatsby » (1925) ; Charles Dickens, « Great Expectations » (1861)." },
          ],
          sources: [SOURCES.gutenberg, SOURCES.bl, SOURCES.britannica],
        },
        {
          id: "lit-1ere-gothic",
          title: "The Gothic — fear and the uncanny",
          essentiel:
            "Le gothique explore ce que la raison refuse : monstres, doubles, lieux clos. Derrière l'effroi, il pose des questions sur la science, la responsabilité et la transgression des limites.",
          notions: [
            { title: "Gothic conventions", text: "Castles, ruins, storms, night, secrecy, sublime landscapes, a threatened heroine, a transgressive hero." },
            { title: "The uncanny", text: "The familiar becoming strange (das Unheimliche): a home that feels hostile, a face that is almost human." },
            { title: "The double", text: "Jekyll and Hyde, Frankenstein's creature: the double externalises what society represses." },
            { title: "Key texts", text: "Mary Shelley, « Frankenstein » (1818) ; Robert Louis Stevenson, « Dr Jekyll and Mr Hyde » (1886) ; Bram Stoker, « Dracula » (1897)." },
          ],
          sources: [SOURCES.gutenberg, SOURCES.bl, SOURCES.britannica],
        },
        {
          id: "lit-1ere-american-dream",
          title: "The American Dream — promise and cracks",
          essentiel:
            "Le rêve américain promet la réussite par le travail. La littérature du XXe siècle en montre le prix : exclusion, solitude, violence, illusion. On analyse le décalage entre le mythe et l'expérience.",
          notions: [
            { title: "The myth", text: "Self-made man, Manifest Destiny, the frontier: success is presented as a moral as well as an economic reward." },
            { title: "The cracks", text: "Class, race and gender limit the promise; the dream becomes a mask for inequality." },
            { title: "Narrative distance", text: "Irony and unreliable narration let the author expose what the characters cannot see." },
            { title: "Key texts", text: "John Steinbeck, « Of Mice and Men » (1937) ; F. Scott Fitzgerald, « The Great Gatsby » (1925) ; Arthur Miller, « Death of a Salesman » (1949)." },
          ],
          sources: [SOURCES.britannica, SOURCES.gutenberg, SOURCES.bl],
        },
      ],
      "Terminale": [
        {
          id: "lit-term-dystopia",
          title: "Dystopia — power and language",
          essentiel:
            "La dystopie décrit un monde pire que le nôtre pour interroger le présent. Le pouvoir y passe par le langage, la surveillance et la réécriture du passé : l'analyse littéraire devient politique.",
          notions: [
            { title: "Dystopian features", text: "A totalitarian state, surveillance, propaganda, a controlled language, a protagonist who begins to doubt." },
            { title: "Language as power", text: "Newspeak reduces the words available to think; naming things is already resisting." },
            { title: "Narrative control", text: "The diary form (Offred) or the third-person past (Winston) shapes what the reader can know and when." },
            { title: "Key texts", text: "George Orwell, « Nineteen Eighty-Four » (1949) ; Margaret Atwood, « The Handmaid's Tale » (1985) ; Aldous Huxley, « Brave New World » (1932)." },
          ],
          sources: [SOURCES.britannica, SOURCES.bl, SOURCES.gutenberg],
        },
        {
          id: "lit-term-postcolonial",
          title: "Postcolonial voices — identity and language",
          essentiel:
            "Les littératures postcoloniales écrivent depuis la fracture de la colonisation. Elles interrogent la langue de l'ancien colonisateur, la mémoire et la construction d'une identité propre.",
          notions: [
            { title: "Writing back", text: "Postcolonial texts answer the imperial canon, reworking its plots, characters and language." },
            { title: "Language and identity", text: "English is both inherited and appropriated: pidgin, vernacular words and oral rhythms claim the language." },
            { title: "Hybridity", text: "Identities are mixed, never pure; the in-between position is a source of both pain and creativity." },
            { title: "Key texts", text: "Chinua Achebe, « Things Fall Apart » (1958) ; Jean Rhys, « Wide Sargasso Sea » (1966) ; Jamaica Kincaid, « A Small Place » (1988)." },
          ],
          sources: [SOURCES.britannica, SOURCES.bl, SOURCES.gutenberg],
        },
        {
          id: "lit-term-tragedy",
          title: "Tragedy — ambition and fate",
          essentiel:
            "La tragédie montre un héros dont la grandeur et la faute sont inséparables. On analyse la progression de la faute, les avertissements ignorés et le rôle du surnaturel dans la chute.",
          notions: [
            { title: "Hamartia", text: "The flaw is not a defect but the very quality that makes the hero exceptional — Macbeth's ambition is also his courage." },
            { title: "The supernatural", text: "Witches, ghosts and prophecies do not force the hero's hand: they make visible a desire already present." },
            { title: "Dramatic irony", text: "The audience measures how far the hero misreads his own situation; each scene tightens the gap." },
            { title: "Key texts", text: "Shakespeare, « Macbeth » (1606) ; « Hamlet » (1601) ; « King Lear » (1606)." },
          ],
          sources: [SOURCES.shakespeare, SOURCES.bl, SOURCES.britannica],
        },
      ],
    },
    methods: [
      {
        id: "lit-essay",
        title: "The literary essay",
        icon: "🖋️",
        subtitle: "Thesis, evidence, analysis, link",
        steps: [
          { title: "Turn the question into a thesis", description: "Answer the question in one sentence that can be argued against. Never announce the topic instead of taking a position." },
          { title: "Build two or three movements", description: "Each paragraph defends one idea, in a progression: yes, but, and therefore." },
          { title: "Use short, precise quotations", description: "Quote three or four words and analyse them: the word, the device, the effect on the reader." },
          { title: "Analyse, do not describe", description: "Every quotation is followed by what it reveals — a theme, a character, the author's intention." },
          { title: "Conclude by answering", description: "The conclusion repeats the thesis with its nuance; it opens on the wider question of the work." },
        ],
        example:
          "Question: how far does Gatsby criticise the American Dream? Thesis: the novel does not reject the dream, it shows the dream surviving its own failure. Paragraph: the green light — an image of desire — is unreachable by construction.",
      },
      {
        id: "lit-commentary",
        title: "The commentary (explication de texte)",
        icon: "🔎",
        subtitle: "From close reading to organised analysis",
        steps: [
          { title: "Situate the extract", description: "Work, author, date, place of the passage in the plot, narrator and point of view." },
          { title: "Read for the main movement", description: "What changes between the first and the last line? That movement gives the plan." },
          { title: "Group your observations", description: "Lexical fields, syntax, rhythm, images, punctuation: organise them into two or three axes." },
          { title: "Quote and analyse", description: "Each device is named and linked to an effect; the analysis never stops at identification." },
          { title: "Conclude on the whole work", description: "The extract's function in the work: exposition, turning point, revelation." },
        ],
        example:
          "In the opening of « The Great Gatsby », Nick's advice from his father installs a narrator who claims to reserve judgement — a claim the whole novel quietly contradicts.",
      },
      {
        id: "lit-oral",
        title: "The oral — present a work",
        icon: "🎙️",
        subtitle: "Structure, quotations, timing",
        steps: [
          { title: "Plan for the time you have", description: "Two minutes of introduction, a clear body, one minute of conclusion: rehearse with a timer." },
          { title: "Announce a question", description: "The presentation answers a personal question about the work, not a summary of the plot." },
          { title: "Choose three key moments", description: "Three precise scenes or quotations, analysed, rather than a general impression." },
          { title: "Speak in your own words", description: "Learn the quotations by heart, but never recite a written text: the examiner tests your reading." },
          { title: "Anticipate the discussion", description: "Prepare two links with the other works of the programme and one personal reaction." },
        ],
        example:
          "Question: how does Orwell make power visible? Three moments: the telescreen, the Newspeak appendix, the final surrender in the Chestnut Tree Café.",
      },
    ],
    studio: {
      title: "Literature Essay Studio",
      subtitle: "Close reading, clear thesis, textual evidence.",
      placeholder: "How far does « The Great Gatsby » criticise the American Dream?",
      essayLabel: "Essay",
      planLabel: "Plan & arguments",
      language: "en",
      samples: [
        "How far does « The Great Gatsby » criticise the American Dream?",
        "Discuss the role of the supernatural in « Macbeth ».",
        "In what ways does « Frankenstein » question the limits of knowledge?",
      ],
      rubric: [
        "Clear thesis answering the question",
        "Short, analysed quotations",
        "Literary devices named",
        "Progression between paragraphs",
        "Correct and precise English",
      ],
    },
  },
};

export function getStudio(id) {
  return STUDIOS[id] || null;
}

export function studioChapters(studio, level) {
  if (!studio) return [];
  return studio.chapters?.[level] || [];
}

export const STUDIO_IDS = Object.keys(STUDIOS);