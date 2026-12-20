// Données figées pour les jeux History Timeline, Geo Map & Match des Définitions
// Mnémotechniques visuelles et mémorables (image mentale, forme, jeu de mots).

export const HISTORY_CHAPTERS = [
  {
    id: "ww1",
    title: "La Première Guerre Mondiale (1914-1918)",
    events: [
      { date: "28 juin 1914", event: "Assassinat de l'archiduc François-Ferdinand à Sarajevo" },
      { date: "Août 1914", event: "Déclaration de guerre de l'Allemagne à la France" },
      { date: "1916", event: "Bataille de Verdun (300 000 morts)" },
      { date: "1917", event: "Entrée en guerre des États-Unis" },
      { date: "11 nov. 1918", event: "Armistice signé à Rethondes" },
    ],
    definitions: [
      { term: "Armistice", definition: "Accord de cessez-le-feu signé entre les belligérants mettant fin aux combats" },
      { term: "Tranchées", definition: "Fossés défensifs creusés par les soldats pour se protéger sur le front" },
      { term: "Mobilisation générale", definition: "Convocation de tous les hommes valides pour servir dans l'armée" },
      { term: "Belligérants", definition: "Nations ou groupes engagés dans un conflit armé" },
      { term: "Guerre de position", definition: "Phase du conflit où les armées s'enterrent face à face sans progression" },
      { term: "Traité de Versailles", definition: "Traité de paix imposé à l'Allemagne en 1919 après sa défaite" },
    ],
  },
  {
    id: "revolution",
    title: "La Révolution française (1789-1799)",
    events: [
      { date: "5 mai 1789", event: "Ouverture des États généraux à Versailles" },
      { date: "14 juil. 1789", event: "Prise de la Bastille" },
      { date: "26 août 1789", event: "Déclaration des Droits de l'Homme et du Citoyen" },
      { date: "21 janv. 1793", event: "Exécution de Louis XVI" },
      { date: "9 nov. 1799", event: "Coup d'État de Bonaparte (18 brumaire)" },
    ],
    definitions: [
      { term: "États généraux", definition: "Assemblée réunissant les délégués des trois ordres (clergé, noblesse, tiers-état)" },
      { term: "Tiers-État", definition: "Ordre social représentant le peuple (98% de la population) contre clergé et noblesse" },
      { term: "Bastille", definition: "Prison royale de Paris prise le 14 juillet 1789, symbole de l'oppression monarchique" },
      { term: "Sans-culottes", definition: "Militants populaires parisiens portant le pantalon au lieu de la culotte noble" },
      { term: "Terreur", definition: "Période de répression politique de 1793 à 1794 sous Robespierre" },
      { term: "Girondins", definition: "Groupe politique modéré représentant la bourgeoisie provinciale au début de la Révolution" },
    ],
  },
  {
    id: "ww2",
    title: "La Seconde Guerre Mondiale (1939-1945)",
    events: [
      { date: "1er sept. 1939", event: "Invasion de la Pologne par l'Allemagne" },
      { date: "Sept. 1940", event: "Appel du 18 juin du général de Gaulle" },
      { date: "8 nov. 1942", event: "Débarquement allié en Afrique du Nord" },
      { date: "6 juin 1944", event: "Débarquement allié en Normandie" },
      { date: "8 mai 1945", event: "Capitulation allemande" },
    ],
    definitions: [
      { term: "Blitzkrieg", definition: "Stratégie de guerre éclair basée sur la rapidité des blindés et de l'aviation" },
      { term: "Résistance", definition: "Mouvements organisés contre l'occupation nazie en France" },
      { term: "Collaboration", definition: "Coopération du régime de Vichy avec l'Allemagne nazie" },
      { term: "Rafle", definition: "Arrestation massive et soudaine de civils, souvent juifs, organisée par la police" },
      { term: "Débarquement", definition: "Opération militaire consistant à faire arriver des troupes par mer sur un littoral ennemi" },
      { term: "Shoah", definition: "Génocide systématique des Juifs d'Europe perpétré par le régime nazi" },
    ],
  },
  {
    id: "decolonisation",
    title: "La Décolonisation (1945-1962)",
    events: [
      { date: "1947", event: "Indépendance de l'Inde" },
      { date: "1949", event: "Indépendance de l'Indonésie" },
      { date: "1954", event: "Défaite française à Diên Biên Phu" },
      { date: "1956", event: "Indépendances tunisienne et marocaine" },
      { date: "1962", event: "Accords d'Évian et indépendance de l'Algérie" },
    ],
    definitions: [
      { term: "Décolonisation", definition: "Processus par lequel les colonies obtiennent leur indépendance de la métropole" },
      { term: "Nationalisme", definition: "Mouvement politique revendiquant l'indépendance et l'unité d'une nation" },
      { term: "Accords d'Évian", definition: "Traités signés en 1962 mettant fin à la guerre d'Algérie et accordant l'indépendance" },
      { term: "Tiers-Monde", definition: "Ensemble des pays pauvres ou en développement, anciennement colonisés" },
      { term: "Indépendance", definition: "Statut d'un État qui se gouverne lui-même sans tutelle étrangère" },
      { term: "FLN", definition: "Front de Libération Nationale, mouvement algérien luttant pour l'indépendance" },
    ],
  },
];

export const GEO_CHAPTERS = [
  {
    id: "france-amenagement",
    title: "Aménagement du territoire en France",
    mapType: "france",
    mapLabel: "Carte de France",
    stickers: [
      { id: "paris", label: "Paris", emoji: "🗼", x: 48, y: 20, mnemonic: "Paris = l'étoile du centre-nord : 8 axes TGV rayonnent depuis la capitale, au croisement de la Seine en Y." },
      { id: "lyon", label: "Lyon", emoji: "🦁", x: 52, y: 42, mnemonic: "Lyon = le lion au confluent : le Rhône et la Saône s'y embrassent, au centre-est. Porte vers l'Italie et la Suisse." },
      { id: "marseille", label: "Marseille", emoji: "⚓", x: 54, y: 62, mnemonic: "Marseille = l'ancre du sud : 1er port de France, ouverture sur la Méditerranée et l'Afrique." },
      { id: "lille", label: "Lille", emoji: "🚂", x: 49, y: 5, mnemonic: "Lille = le train vers le nord : 1ère gare frontière belge, carrefour de l'Europe du Nord." },
      { id: "bordeaux", label: "Bordeaux", emoji: "🍷", x: 28, y: 52, mnemonic: "Bordeaux = la coupe de vin au sud-ouest, sur la Garonne, ouverte sur l'Atlantique." },
      { id: "tgv", label: "Axe TGV Paris-Lyon-Marseille", emoji: "🚄", x: 51, y: 40, mnemonic: "L'axe TGV file comme une flèche Paris → Lyon → Marseille, du nord au sud-est, l'épine dorsale du territoire." },
    ],
    quiz: {
      title: "Quiz — Aménagement du territoire",
      questions: [
        { question: "Quelle est la métropole dominante en France ?", options: ["Lyon", "Paris", "Marseille", "Lille"], correct_index: 1, explanation: "Paris concentre pouvoir politique et économique." },
        { question: "Quel axe TGV relie Paris à Marseille ?", options: ["TGV Atlantique", "TGV Sud-Est", "TGV Est", "TGV Ouest"], correct_index: 1, explanation: "Le TGV Sud-Est relie Paris à Lyon puis Marseille." },
        { question: "Quel grand port maritime se trouve au sud ?", options: ["Le Havre", "Calais", "Marseille", "Nantes"], correct_index: 2, explanation: "Marseille est le premier port de France en tonnage." },
      ],
    },
    definitions: [
      { term: "Métropole", definition: "Grande ville qui concentre des fonctions de commandement (politique, économique, culturel)" },
      { term: "Aménagement du territoire", definition: "Politique visant à organiser et répartir les activités sur un espace national" },
      { term: "Désenclavement", definition: "Action de désenclaver une région en améliorant ses accès et transports" },
      { term: "TGV", definition: "Train à Grande Vitesse, réseau ferroviaire rapide français" },
      { term: "Zonage", definition: "Découpage d'un espace en zones aux fonctions spécifiques (résidentiel, industriel, etc.)" },
      { term: "Polycentrisme", definition: "Organisation du territoire autour de plusieurs pôles urbains plutôt qu'une seule capitale" },
    ],
  },
  {
    id: "megapoles",
    title: "Les plus grandes mégapoles mondiales",
    mapType: "world",
    mapLabel: "Carte du monde",
    stickers: [
      { id: "tokyo", label: "Tokyo", emoji: "🗼", x: 82, y: 35, mnemonic: "Tokyo = la tour du Pacifique : mégalopole japonaise à l'est de l'Asie, face à l'océan. Pense à la tour Tokyo qui voit le soleil se lever en premier." },
      { id: "newyork", label: "New York", emoji: "🗽", x: 25, y: 33, mnemonic: "NY = la statue de la Liberté sur la côte est américaine, porte d'entrée de l'Atlantique." },
      { id: "london", label: "Londres", emoji: "🎡", x: 46, y: 28, mnemonic: "Londres = la grande roue du nord-ouest européen, sur la Tamise, à mi-chemin entre l'Europe et l'Atlantique." },
      { id: "delhi", label: "New Delhi", emoji: "🕌", x: 65, y: 42, mnemonic: "Delhi = la mosquée au nord de l'Inde, cœur de l'Asie du Sud, à mi-chemin entre le Golfe et l'Himalaya." },
      { id: "saopaulo", label: "São Paulo", emoji: "🏙️", x: 32, y: 65, mnemonic: "São Paulo = la plus grande d'Amérique du Sud, au sud-est du Brésil, moteur industriel du continent." },
      { id: "lagos", label: "Lagos", emoji: "🌍", x: 47, y: 52, mnemonic: "Lagos = le point chaud d'Afrique de l'Ouest, sur le golfe de Guinée, 1ère mégapole du continent." },
    ],
    quiz: {
      title: "Quiz — Les mégapoles mondiales",
      questions: [
        { question: "Quelle est la plus grande mégapole du monde ?", options: ["New York", "Tokyo", "Londres", "São Paulo"], correct_index: 1, explanation: "Tokyo dépasse 37 millions d'habitants." },
        { question: "Sur quel continent se trouve Lagos ?", options: ["Asie", "Amérique", "Afrique", "Europe"], correct_index: 2, explanation: "Lagos est au Nigeria, en Afrique." },
        { question: "Quelle mégapole est en Amérique du Sud ?", options: ["Tokyo", "Delhi", "São Paulo", "Londres"], correct_index: 2, explanation: "São Paulo est la plus grande d'Amérique du Sud." },
      ],
    },
    definitions: [
      { term: "Mégapole", definition: "Aire urbaine de plus de 10 millions d'habitants" },
      { term: "Métropolisation", definition: "Concentration croissante des populations et des activités dans les grandes villes" },
      { term: "Urbanisation", definition: "Augmentation de la part de la population vivant en ville" },
      { term: "Mondialisation", definition: "Processus d'intégration des économies et sociétés à l'échelle planétaire" },
      { term: "CBD (Central Business District)", definition: "Quartier central des affaires d'une grande ville, concentrant les activités tertiaires" },
      { term: "Exode rural", definition: "Migration des populations des campagnes vers les villes" },
    ],
  },
];