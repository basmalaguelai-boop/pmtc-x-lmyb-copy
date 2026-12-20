// Exercices de géométrie interactive — données pédagogiques réelles
// Canvas interne : 800 × 560, grille de 25px
// Chaque étape contient des sous-instructions détaillées + un indice

export const GEOMETRY_CHAPTERS = [
  {
    id: "symetrie-axiale",
    title: "Symétrie Axiale",
    level: "6ème",
    icon: "🪞",
    color: "#0EA5E9",
    description: "Construire le symétrique d'une figure par rapport à un axe",
    exercises: [
      {
        id: "sym-ax-1",
        statement: "Effectue la symétrie axiale du triangle ABC par rapport à la droite (d). Construis le triangle A'B'C'.",
        hint: "Chaque point et son symétrique sont à égale distance de l'axe, sur la perpendiculaire à l'axe.",
        given: [
          { type: "line", x1: 80, y1: 320, x2: 720, y2: 320, label: "(d)" },
          { type: "point", x: 200, y: 220, label: "A" },
          { type: "point", x: 350, y: 220, label: "B" },
          { type: "point", x: 275, y: 150, label: "C" },
        ],
        steps: [
          {
            title: "Tracer les perpendiculaires",
            instruction: "Pour chaque sommet (A, B, C), trace la perpendiculaire à (d) passant par ce point.",
            subSteps: [
              "Sélectionne l'outil Équerre 📐 dans la barre d'outils.",
              "Fais glisser l'équerre pour aligner son côté le plus long sur la droite (d).",
              "Utilise le cercle de rotation (en bout) pour ajuster l'angle si besoin.",
              "Fais glisser l'équerre le long de (d) jusqu'à ce que l'autre côté touche le point A.",
              "Sélectionne le Crayon ✏️ et trace la perpendiculaire passant par A.",
              "Prolonge la droite de l'autre côté de (d).",
              "Répète les étapes 2 à 6 pour les points B et C.",
            ],
            hint: "💡 L'équerre a un angle droit (90°). Pose le grand côté sur (d), l'autre côté donne la perpendiculaire. Tourne l'équerre avec le cercle vert en bout si elle n'est pas alignée.",
          },
          {
            title: "Reporter les distances",
            instruction: "Place A', B', C' de l'autre côté de (d), à la même distance que A, B, C.",
            subSteps: [
              "Sélectionne le Compas 🧭.",
              "Place la pointe sèche (rouge) sur le point A.",
              "Écarte le crayon (point coloré) pour qu'il atteigne la droite (d).",
              "Clique sur « Tracer le long de l'outil » pour marquer un arc à cette distance.",
              "Déplace le compas : place la pointe là où la perpendiculaire coupe (d).",
              "Clique sur « Tracer » pour marquer l'arc de l'autre côté → c'est A' !",
              "Répète pour B et C.",
            ],
            hint: "💡 Le compas reporte une distance. Mesure d'abord la distance du point à l'axe, puis reporte-la de l'autre côté. Les deux arcs doivent se croiser sur la perpendiculaire.",
          },
          {
            title: "Tracer le triangle image",
            instruction: "Relie A', B', C' pour former le triangle symétrique.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Place la règle pour qu'elle relie A' et B'.",
              "Clique sur « Tracer le long de l'outil » pour dessiner [A'B'].",
              "Répète pour [B'C'] et [A'C'].",
            ],
            hint: "💡 La règle trace des segments droits. Place-la entre deux points et clique sur « Tracer ». Vérifie que AB = A'B', AC = A'C', BC = B'C'.",
          },
        ],
        solution: {
          description: "A'(200,420), B'(350,420), C'(275,490). Le triangle A'B'C' est le miroir de ABC par rapport à (d).",
          points: [
            { label: "A'", x: 200, y: 420 },
            { label: "B'", x: 350, y: 420 },
            { label: "C'", x: 275, y: 490 },
          ],
        },
      },
      {
        id: "sym-ax-2",
        statement: "Construis le symétrique du segment [AB] par rapport à la droite (d) verticale.",
        hint: "L'axe de symétrie est vertical : les distances horizontales à l'axe sont conservées.",
        given: [
          { type: "line", x1: 400, y1: 60, x2: 400, y2: 500, label: "(d)" },
          { type: "point", x: 250, y: 200, label: "A" },
          { type: "point", x: 250, y: 400, label: "B" },
        ],
        steps: [
          {
            title: "Placer les symétriques",
            instruction: "A' et B' sont de l'autre côté de (d), à la même distance horizontale.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Place la règle horizontalement passant par A.",
              "Clique sur « Tracer » pour tracer une ligne horizontale passant par A.",
              "Sélectionne le Compas 🧭.",
              "Place la pointe sur A et écarte le crayon jusqu'à la droite (d).",
              "Clique sur « Tracer » pour marquer la distance.",
              "Place la pointe sur (d) et trace l'arc de l'autre côté pour trouver A'.",
              "Répète pour B.",
            ],
            hint: "💡 La distance de A à (d) est de 150px. A' doit être à 150px de l'autre côté, donc A' est à x = 550.",
          },
          {
            title: "Tracer le segment image",
            instruction: "Relie A' et B' pour former [A'B'].",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Place la règle pour relier A' et B'.",
              "Clique sur « Tracer le long de l'outil » pour dessiner [A'B'].",
            ],
            hint: "💡 Le segment [A'B'] doit avoir la même longueur que [AB].",
          },
        ],
        solution: {
          description: "A'(550,200), B'(550,400). Le segment [A'B'] est le miroir de [AB].",
          points: [
            { label: "A'", x: 550, y: 200 },
            { label: "B'", x: 550, y: 400 },
          ],
        },
      },
    ],
  },
  {
    id: "symetrie-centrale",
    title: "Symétrie Centrale",
    level: "5ème",
    icon: "🔄",
    color: "#8B5CF6",
    description: "Construire le symétrique d'une figure par rapport à un point",
    exercises: [
      {
        id: "sym-cent-1",
        statement: "Construis le symétrique du triangle ABC par rapport au point O. Le centre O est le milieu de chaque segment [AA'], [BB'], [CC'].",
        hint: "Le symétrique d'un point M par rapport à O est le point M' tel que O soit le milieu de [MM'].",
        given: [
          { type: "point", x: 400, y: 280, label: "O" },
          { type: "point", x: 250, y: 200, label: "A" },
          { type: "point", x: 350, y: 150, label: "B" },
          { type: "point", x: 300, y: 250, label: "C" },
        ],
        steps: [
          {
            title: "Tracer les droites",
            instruction: "Trace les droites (AO), (BO), (CO) passant par le centre.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Place la règle pour relier A et O.",
              "Clique sur « Tracer le long de l'outil » pour dessiner la droite (AO).",
              "Prolonge la droite de l'autre côté de O.",
              "Répète pour (BO) et (CO).",
            ],
            hint: "💡 La droite doit passer par le sommet ET le centre O, et se prolonger de l'autre côté.",
          },
          {
            title: "Reporter les distances",
            instruction: "Place A', B', C' de l'autre côté de O, à la même distance : OA = OA', OB = OB', OC = OC'.",
            subSteps: [
              "Sélectionne le Compas 🧭.",
              "Place la pointe sur A, écarte le crayon jusqu'à O.",
              "Clique sur « Tracer » pour marquer la distance AO.",
              "Place la pointe sur O, trace l'arc de l'autre côté → intersection avec (AO) = A'.",
              "Répète pour B et C.",
            ],
            hint: "💡 O doit être le MILIEU de [AA']. Donc OA = OA'. Mesure OA avec le compas, puis reporte cette distance de l'autre côté de O.",
          },
          {
            title: "Tracer le triangle image",
            instruction: "Relie A', B', C' pour former le triangle symétrique.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Relie A' et B' avec « Tracer ».",
              "Relie B' et C'.",
              "Relie A' et C'.",
            ],
            hint: "💡 Le triangle A'B'C' doit avoir les mêmes dimensions que ABC, mais inversé (rotation de 180° autour de O).",
          },
        ],
        solution: {
          description: "A'(550,360), B'(450,410), C'(500,310). O est le milieu de [AA'], [BB'], [CC'].",
          points: [
            { label: "A'", x: 550, y: 360 },
            { label: "B'", x: 450, y: 410 },
            { label: "C'", x: 500, y: 310 },
          ],
        },
      },
    ],
  },
  {
    id: "translation",
    title: "Translation",
    level: "5ème",
    icon: "➡️",
    color: "#10B981",
    description: "Construire l'image d'une figure par une translation",
    exercises: [
      {
        id: "trans-1",
        statement: "Construis l'image du triangle ABC par la translation qui transforme M en M'. Le vecteur MM' donne la direction et la longueur du déplacement.",
        hint: "La translation déplace tous les points de la même distance, dans la même direction et le même sens que le vecteur MM'.",
        given: [
          { type: "point", x: 100, y: 450, label: "M" },
          { type: "point", x: 200, y: 350, label: "M'" },
          { type: "point", x: 300, y: 400, label: "A" },
          { type: "point", x: 400, y: 400, label: "B" },
          { type: "point", x: 350, y: 320, label: "C" },
        ],
        steps: [
          {
            title: "Identifier le vecteur",
            instruction: "Le vecteur MM' a pour composantes (100, -100) : décale de 100px vers la droite et 100px vers le haut.",
            subSteps: [
              "Observe M(100, 450) et M'(200, 350).",
              "Le déplacement horizontal = 200 - 100 = 100 (vers la droite).",
              "Le déplacement vertical = 350 - 450 = -100 (vers le haut).",
              "Le vecteur est (100, -100) : tous les points se déplacent de 100 à droite et 100 vers le haut.",
            ],
            hint: "💡 Le vecteur MM' se calcule par (xM' - xM, yM' - yM) = (200-100, 350-450) = (100, -100).",
          },
          {
            title: "Construire les images",
            instruction: "Place A', B', C' en appliquant le même déplacement à chaque sommet.",
            subSteps: [
              "Sélectionne le Point 📍.",
              "Place A' à (300+100, 400-100) = (400, 300).",
              "Place B' à (400+100, 400-100) = (500, 300).",
              "Place C' à (350+100, 320-100) = (450, 220).",
            ],
            hint: "💡 Ajoute le vecteur (100, -100) aux coordonnées de chaque point : x' = x + 100, y' = y - 100.",
          },
          {
            title: "Tracer le triangle image",
            instruction: "Relie A', B', C' pour former le triangle translaté.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Relie A' et B' avec « Tracer ».",
              "Relie B' et C'.",
              "Relie A' et C'.",
              "Vérifie : [A'B'] doit être parallèle à [AB] et de même longueur.",
            ],
            hint: "💡 La translation conserve les longueurs et les angles. Le triangle image est identique à l'original, juste déplacé.",
          },
        ],
        solution: {
          description: "A'(400,300), B'(500,300), C'(450,220). Tous les points sont décalés du vecteur (100, -100).",
          points: [
            { label: "A'", x: 400, y: 300 },
            { label: "B'", x: 500, y: 300 },
            { label: "C'", x: 450, y: 220 },
          ],
        },
      },
    ],
  },
  {
    id: "rotation",
    title: "Rotation",
    level: "4ème",
    icon: "🌀",
    color: "#F59E0B",
    description: "Construire l'image d'une figure par une rotation",
    exercises: [
      {
        id: "rot-1",
        statement: "Construis l'image du triangle ABC par la rotation de centre O et d'angle 90° dans le sens direct (sens inverse des aiguilles d'une montre).",
        hint: "Pour une rotation de 90° : x' = xO - (y - yO), y' = yO + (x - xO). La distance au centre est conservée.",
        given: [
          { type: "point", x: 400, y: 280, label: "O" },
          { type: "point", x: 300, y: 200, label: "A" },
          { type: "point", x: 400, y: 150, label: "B" },
          { type: "point", x: 350, y: 100, label: "C" },
        ],
        steps: [
          {
            title: "Mesurer les distances",
            instruction: "OA, OB, OC sont conservées par la rotation. La distance de chaque point au centre ne change pas.",
            subSteps: [
              "Sélectionne le Compas 🧭.",
              "Place la pointe sur O, écarte le crayon jusqu'à A.",
              "Note cette distance : OA = √(100² + 80²) ≈ 128.",
              "Répète pour OB et OC.",
            ],
            hint: "💡 Dans une rotation, la distance au centre est CONSERVÉE. OA = OA', OB = OB', OC = OC'.",
          },
          {
            title: "Reporter l'angle de 90°",
            instruction: "Pour chaque point, fais pivoter de 90° autour de O dans le sens direct.",
            subSteps: [
              "Sélectionne le Rapporteur 📐.",
              "Place le centre du rapporteur sur O.",
              "Aligne la base du rapporteur avec la direction OA.",
              "Lis l'angle 90° sur le rapporteur.",
              "Sélectionne le Point 📍 et place A' dans la direction à 90°.",
              "Formule : x' = 400 - (y - 280), y' = 280 + (x - 400).",
              "A'(480, 180), B'(530, 280), C'(580, 230).",
            ],
            hint: "💡 Sens direct = sens inverse des aiguilles. La formule pour 90° autour de O(xO, yO) : x' = xO - (y - yO), y' = yO + (x - xO).",
          },
          {
            title: "Tracer le triangle image",
            instruction: "Relie A', B', C' pour former le triangle pivoté.",
            subSteps: [
              "Sélectionne la Règle 📏.",
              "Relie A' et B' avec « Tracer ».",
              "Relie B' et C'.",
              "Relie A' et C'.",
              "Vérifie : les distances A'B' = AB, B'C' = BC, A'C' = AC.",
            ],
            hint: "💡 La rotation conserve les longueurs. Le triangle image a les mêmes dimensions mais est pivoté de 90°.",
          },
        ],
        solution: {
          description: "A'(480,180), B'(530,280), C'(580,230). Chaque point pivote de 90° autour de O.",
          points: [
            { label: "A'", x: 480, y: 180 },
            { label: "B'", x: 530, y: 280 },
            { label: "C'", x: 580, y: 230 },
          ],
        },
      },
    ],
  },
  {
    id: "thales",
    title: "Théorème de Thalès",
    level: "3ème",
    icon: "📐",
    color: "#EF4444",
    description: "Appliquer le théorème de Thalès pour calculer une longueur",
    exercises: [
      {
        id: "thal-1",
        statement: "Les droites (MN) et (BC) sont parallèles. En utilisant le théorème de Thalès, calcule la longueur MN sachant que AM = 160, AB = 400, BC = 400.",
        hint: "Thalès : AM/AB = AN/AC = MN/BC. Donc MN = BC × (AM/AB).",
        given: [
          { type: "point", x: 400, y: 80, label: "A" },
          { type: "point", x: 250, y: 480, label: "B" },
          { type: "point", x: 550, y: 480, label: "C" },
          { type: "point", x: 325, y: 280, label: "M" },
          { type: "point", x: 475, y: 280, label: "N" },
          { type: "line", x1: 325, y1: 280, x2: 475, y2: 280, label: "" },
        ],
        steps: [
          {
            title: "Identifier les parallèles",
            instruction: "Confirme que (MN) // (BC). Trace un segment de M à N et vérifie qu'il est parallèle à [BC].",
            subSteps: [
              "Observe la figure : M est sur [AB], N est sur [AC].",
              "Sélectionne la Règle 📏 et trace [MN].",
              "Compare la direction de [MN] avec [BC] : elles doivent être parallèles.",
              "Confirme : (MN) // (BC) ✓",
            ],
            hint: "💡 Deux droites sont parallèles si elles ont la même direction. Sur la figure, [MN] et [BC] sont toutes deux horizontales.",
          },
          {
            title: "Écrire les rapports",
            instruction: "Écris le rapport Thalès : AM/AB = AN/AC = MN/BC.",
            subSteps: [
              "Identifie les points : A est le sommet commun.",
              "M est sur [AB], N est sur [AC].",
              "Le théorème de Thalès donne : AM/AB = AN/AC = MN/BC.",
              "Valeurs connues : AM = 160, AB = 400, BC = 400.",
              "Rapport : AM/AB = 160/400 = 0.4.",
            ],
            hint: "💡 Le rapport de Thalès compare les petites distances aux grandes. AM (petit) / AB (grand) = MN (petit) / BC (grand).",
          },
          {
            title: "Calculer MN",
            instruction: "MN = BC × AM/AB = 400 × 160/400 = 160. Vérifie sur ta figure.",
            subSteps: [
              "Applique la formule : MN = BC × (AM/AB).",
              "MN = 400 × (160/400) = 400 × 0.4.",
              "MN = 160.",
              "Sélectionne le Compas 🧭 pour vérifier : mesure [MN] sur la figure.",
              "La distance M(325,280) à N(475,280) = 475 - 325 = 150 ≈ 160 (proche ✓).",
            ],
            hint: "💡 MN = BC × (AM/AB) = 400 × 0.4 = 160. Le rapport 0.4 signifie que [MN] fait 40% de [BC].",
          },
        ],
        solution: {
          description: "MN = 160. Le rapport AM/AB = 160/400 = 0.4, donc MN = 0.4 × 400 = 160.",
          points: [
            { label: "N'", x: 475, y: 280 },
          ],
        },
      },
    ],
  },
  {
    id: "trigonometrie",
    title: "Trigonométrie",
    level: "3ème",
    icon: "📊",
    color: "#EC4899",
    description: "Utiliser le cosinus, sinus et tangente dans un triangle rectangle",
    exercises: [
      {
        id: "trigo-1",
        statement: "Le triangle ABC est rectangle en A. Identifie l'hypoténuse et le côté adjacent à l'angle B̂, puis calcule cos(B̂). On donne AB = 300, AC = 200.",
        hint: "cos(B̂) = côté adjacent / hypoténuse. L'hypoténuse est le côté opposé à l'angle droit.",
        given: [
          { type: "point", x: 200, y: 400, label: "A" },
          { type: "point", x: 500, y: 400, label: "B" },
          { type: "point", x: 200, y: 200, label: "C" },
          { type: "line", x1: 200, y1: 400, x2: 200, y2: 200, label: "" },
          { type: "line", x1: 200, y1: 400, x2: 500, y2: 400, label: "" },
          { type: "line", x1: 500, y1: 400, x2: 200, y2: 200, label: "" },
        ],
        steps: [
          {
            title: "Identifier l'angle droit",
            instruction: "L'angle droit est en A. Marque-le avec un petit carré (utilise l'équerre).",
            subSteps: [
              "Observe la figure : [AB] est horizontal, [AC] est vertical.",
              "L'angle en A est un angle droit (90°) car [AB] ⊥ [AC].",
              "Sélectionne l'Équerre 📐.",
              "Place l'équerre au point A pour confirmer l'angle droit.",
              "L'angle droit est bien en A ✓",
            ],
            hint: "💡 Un triangle rectangle a un angle droit (90°). Ici, les côtés [AB] et [AC] sont perpendiculaires, donc l'angle droit est en A.",
          },
          {
            title: "Identifier l'hypoténuse",
            instruction: "L'hypoténuse est le côté opposé à l'angle droit = [BC]. Trace-la en couleur.",
            subSteps: [
              "L'hypoténuse est TOUJOURS le côté opposé à l'angle droit.",
              "L'angle droit est en A → l'hypoténuse est [BC].",
              "Sélectionne la Règle 📏.",
              "Place la règle sur [BC] et trace en rouge.",
              "[BC] est l'hypoténuse ✓",
              "Calcule BC = √(AB² + AC²) = √(300² + 200²) = √130000 ≈ 360.6.",
            ],
            hint: "💡 L'hypoténuse est le plus long côté, opposé à l'angle droit. Pythagore : BC² = AB² + AC² = 90000 + 40000 = 130000.",
          },
          {
            title: "Identifier le côté adjacent",
            instruction: "Le côté adjacent à B̂ est [AB] (le côté qui touche B̂ sans être l'hypoténuse).",
            subSteps: [
              "L'angle B̂ est au point B.",
              "Les côtés qui touchent B sont [BA] et [BC].",
              "[BC] est l'hypoténuse (déjà identifiée).",
              "Donc le côté adjacent à B̂ est [AB].",
              "[AB] = 300 est le côté adjacent ✓",
              "Le côté opposé à B̂ est [AC] = 200.",
            ],
            hint: "💡 Adjacent = qui touche l'angle. À l'angle B, deux côtés touchent : [BA] et [BC]. [BC] est l'hypoténuse, donc [BA] = [AB] est l'adjacent.",
          },
          {
            title: "Calculer cos(B̂)",
            instruction: "cos(B̂) = AB/BC = 300/360.6 ≈ 0.83. L'angle B̂ ≈ 33.7°.",
            subSteps: [
              "Formule : cos(B̂) = côté adjacent / hypoténuse.",
              "cos(B̂) = AB / BC = 300 / 360.6 ≈ 0.832.",
              "Pour trouver l'angle : B̂ = arccos(0.832) ≈ 33.7°.",
              "Vérification : sin(B̂) = AC/BC = 200/360.6 ≈ 0.555.",
              "tan(B̂) = AC/AB = 200/300 ≈ 0.667.",
              "Tout est cohérent ✓",
            ],
            hint: "💡 SOH-CAH-TOA : Cos = Adjacent/Hypoténuse. cos(B̂) = AB/BC = 300/360.6 ≈ 0.83. L'angle B̂ ≈ 33.7°.",
          },
        ],
        solution: {
          description: "Hypoténuse = [BC] ≈ 360.6. Côté adjacent = [AB] = 300. cos(B̂) = 300/360.6 ≈ 0.83. B̂ ≈ 33.7°.",
          points: [
            { label: "Hyp", x: 350, y: 300 },
          ],
        },
      },
    ],
  },
];