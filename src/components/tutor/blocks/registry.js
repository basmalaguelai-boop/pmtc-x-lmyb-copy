import { discriminant, signTable, variationTable, reactionProgress, probabilityTree } from "@/lib/sciMath";
import VariationTable from "./VariationTable";
import SignTable from "./SignTable";
import DeltaSolver from "./DeltaSolver";
import ProbabilityTree from "./ProbabilityTree";
import ReactionProgressTable from "./ReactionProgressTable";
import GenericTable from "./GenericTable";
import GenericGraph from "./GenericGraph";
import CalcSteps from "./CalcSteps";
import FlowDiagram from "./FlowDiagram";
import CircuitDiagram from "./CircuitDiagram";
import ForceDiagram from "./ForceDiagram";
import OpticsDiagram from "./OpticsDiagram";
import ExperimentSetup from "./ExperimentSetup";
import MoleculeDiagram from "./MoleculeDiagram";
import AnatomySchema from "./AnatomySchema";
import InteractiveProbe from "./InteractiveProbe";
import { PROBE_MODELS } from "@/lib/sciProbe";
import Eli5Animation from "./Eli5Animation";
import ExplainerBlock from "./explainer/ExplainerBlock";
import { MODEL_KEYS } from "./explainer/models.jsx";

// ── Utilitaires de validation partagés ──
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (typeof v === "string" ? v.trim() : "");
const txtList = (v) => (Array.isArray(v) ? v : []).map(txt).filter(Boolean);

// Nombre accepté sous forme 2, "2", "2,5", "-3" ; null si non numérique.
function num(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.trim().replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

// Polynôme du second degré : coefficients a, b, c numériques.
function polyABC(p) {
  if (!isObj(p)) return null;
  const a = num(p.a);
  const b = num(p.b);
  const c = num(p.c);
  return a === null || b === null || c === null ? null : { a, b, c };
}

const cellText = (v) => (v === null || v === undefined ? "" : typeof v === "string" ? v.trim() : String(v));

// Clé de comparaison : minuscules, sans accents ("Vers le bas" → "vers le bas").
const normalizeKey = (v) => String(v || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .trim();

/**
 * BLOCK_REGISTRY — source unique de vérité des blocs du Tableau.
 * Chaque entrée : { label, doc, validate(params), compute(params), component }.
 *   - doc       : description des paramètres, injectée telle quelle dans le prompt IA
 *                 (le prompt ne peut donc pas se désynchroniser du code) ;
 *   - validate  : normalise et valide les paramètres ; null = bloc ignoré ;
 *   - compute   : calcule les données affichées — jamais l'IA ;
 *   - component : composant de rendu, reçoit { data }.
 * Ajouter un type de bloc = ajouter UNE entrée ici : validation, prompt, rendu et
 * filet de sécurité suivent automatiquement.
 */
export const BLOCK_REGISTRY = {
  delta: {
    label: "Discriminant Δ",
    doc: `"delta" — discriminant d'un polynôme a x² + b x + c : "params": { "a": 2, "b": -3, "c": 1 } (trois nombres, sans guillemets)`,
    validate: polyABC,
    compute: (p) => discriminant(p.a, p.b, p.c),
    component: DeltaSolver,
  },

  sign_table: {
    label: "Tableau de signes",
    doc: `"sign_table" — tableau de signes de a x² + b x + c : "params": { "a": 1, "b": 0, "c": -1 }`,
    validate: polyABC,
    compute: (p) => signTable(p.a, p.b, p.c),
    component: SignTable,
  },

  variation_table: {
    label: "Tableau de variations",
    doc: `"variation_table" — tableau de variations de a x² + b x + c : "params": { "a": 1, "b": -2, "c": -3 }`,
    validate: polyABC,
    compute: (p) => variationTable(p.a, p.b, p.c),
    component: VariationTable,
  },

  probability_tree: {
    label: "Arbre de probabilités",
    doc: `"probability_tree" — arbre pondéré : "params": { "branches": [ [{ "label": "A", "p": 0.4 }, { "label": "B", "p": 0.6 }], [{ "label": "C", "p": 0.5 }, { "label": "D", "p": 0.5 }] ] } — un tableau par niveau, "p" entre 0 et 1, somme de chaque niveau = 1`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const branches = (Array.isArray(p.branches) ? p.branches : [])
        .map((level) => (Array.isArray(level) ? level : [])
          .map((node) => {
            if (!isObj(node)) return null;
            const label = txt(node.label);
            const prob = num(node.p);
            return label && prob !== null && prob >= 0 && prob <= 1 ? { label, p: prob } : null;
          })
          .filter(Boolean))
        .filter((level) => level.length > 0);
      return branches.length ? { branches } : null;
    },
    compute: (p) => probabilityTree(p.branches),
    component: ProbabilityTree,
  },

  reaction_progress: {
    label: "Tableau d'avancement",
    doc: `"reaction_progress" — tableau d'avancement : "params": { "reactifs": ["H2", "O2"], "produits": ["H2O"], "coefficients": [2, 1, 2], "n0": [2, 1, 0] } — "coefficients" et "n0" listent TOUTES les espèces dans l'ordre (réactifs puis produits)`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const reactifs = txtList(p.reactifs);
      const produits = txtList(p.produits);
      const total = reactifs.length + produits.length;
      if (!reactifs.length || !produits.length) return null;
      const coefficients = (Array.isArray(p.coefficients) ? p.coefficients : []).map(num);
      if (coefficients.length !== total || coefficients.some((n) => n === null)) return null;
      const initial = (Array.isArray(p.n0) ? p.n0 : []).map(num);
      const n0 = initial.length === total && initial.every((n) => n !== null) ? initial : null;
      return { reactifs, produits, coefficients, ...(n0 ? { n0 } : {}) };
    },
    compute: (p) => reactionProgress(p.reactifs, p.produits, p.n0, p.coefficients),
    component: ReactionProgressTable,
  },

  generic_table: {
    label: "Tableau",
    doc: `"generic_table" — TOUT tableau (valeurs, comparaison, données expérimentales, proportionnalité, croisement, échiquier, statistiques) : "params": { "titre": "…", "colonnes": ["x", "f(x)"], "lignes": [["-2", "4"], ["0", "0"]], "mise_en_evidence": [2] } — "mise_en_evidence" = numéros des lignes à surligner (1 = première ligne, facultatif)`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const colonnes = txtList(p.colonnes);
      const lignes = (Array.isArray(p.lignes) ? p.lignes : [])
        .map((row) => (Array.isArray(row) ? row.map(cellText) : null))
        .filter((row) => row && row.length);
      if (!colonnes.length || !lignes.length) return null;
      const mise_en_evidence = (Array.isArray(p.mise_en_evidence) ? p.mise_en_evidence : [])
        .map(num)
        .filter((n) => n !== null && n >= 1)
        .map((n) => Math.round(n) - 1);
      return { titre: txt(p.titre), colonnes, lignes, mise_en_evidence };
    },
    compute: (p) => p,
    component: GenericTable,
  },

  generic_graph: {
    label: "Courbe / histogramme",
    doc: `"generic_graph" — toute courbe, histogramme ou diagramme : "params": { "type": "line" | "bar" | "scatter" | "pie", "series": [{ "nom": "v(t)", "points": [{ "x": 0, "y": 0 }, { "x": 1, "y": 2 }] }], "axes": { "x": "temps", "y": "vitesse" }, "unites": { "x": "s", "y": "m/s" } } — pour "pie", "x" est le libellé de la part`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const type = ["line", "bar", "scatter", "pie"].includes(txt(p.type)) ? txt(p.type) : "line";
      const series = (Array.isArray(p.series) ? p.series : [])
        .map((s) => {
          if (!isObj(s)) return null;
          const points = (Array.isArray(s.points) ? s.points : [])
            .map((pt) => {
              if (!isObj(pt)) return null;
              const y = num(pt.y);
              if (y === null) return null;
              const asNum = num(pt.x);
              const x = asNum !== null ? asNum : typeof pt.x === "string" && pt.x.trim() ? pt.x.trim() : null;
              return x === null ? null : { x, y };
            })
            .filter(Boolean);
          return points.length ? { nom: txt(s.nom) || "série", points } : null;
        })
        .filter(Boolean);
      if (!series.length) return null;
      return {
        type,
        series,
        axes: isObj(p.axes) ? { x: txt(p.axes.x), y: txt(p.axes.y) } : { x: "", y: "" },
        unites: isObj(p.unites) ? { x: txt(p.unites.x), y: txt(p.unites.y) } : { x: "", y: "" },
      };
    },
    compute: (p) => p,
    component: GenericGraph,
  },

  calc_steps: {
    label: "Résolution pas à pas",
    doc: `"calc_steps" — toute résolution pas à pas (équation, conversion, n = m/M, dilution, dérivée…) : "params": { "titre": "Résolution de x² - 4x + 3 = 0", "etapes": [{ "texte": "Je calcule le discriminant", "formule": "\\\\Delta = b^2 - 4ac" }] } — "formule" en LaTeX facultatif, sans les $`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const etapes = (Array.isArray(p.etapes) ? p.etapes : [])
        .map((e) => {
          if (typeof e === "string") {
            const t = txt(e);
            return t ? { texte: t, formule: "" } : null;
          }
          if (!isObj(e)) return null;
          const texte = txt(e.texte);
          const formule = txt(e.formule);
          return texte || formule ? { texte, formule } : null;
        })
        .filter(Boolean);
      return etapes.length ? { titre: txt(p.titre), etapes } : null;
    },
    compute: (p) => p,
    component: CalcSteps,
  },

  flow_diagram: {
    label: "Cycle / chaîne / frise",
    doc: `"flow_diagram" — cycle (eau, carbone, cellulaire), chaîne alimentaire, arbre généalogique, frise chronologique, processus : "params": { "type": "cycle" | "chaine" | "arbre" | "frise", "elements": [{ "label": "Évaporation", "parent": null }], "liens": [{ "de": "A", "vers": "B" }] } — "elements" dans l'ordre de lecture ; "parent" (facultatif) donne le parent pour un "arbre" ; "liens" (facultatif) ajoute une flèche entre deux labels`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const type = ["cycle", "chaine", "arbre", "frise"].includes(txt(p.type)) ? txt(p.type) : "chaine";
      const elements = (Array.isArray(p.elements) ? p.elements : [])
        .map((e) => {
          if (typeof e === "string") {
            const label = txt(e);
            return label ? { label, parent: "" } : null;
          }
          if (!isObj(e)) return null;
          const label = txt(e.label);
          return label ? { label, parent: txt(e.parent) } : null;
        })
        .filter(Boolean);
      if (!elements.length) return null;
      const liens = (Array.isArray(p.liens) ? p.liens : [])
        .map((l) => (isObj(l) && txt(l.de) && txt(l.vers) ? { de: txt(l.de), vers: txt(l.vers) } : null))
        .filter(Boolean);
      return { type, elements, liens };
    },
    compute: (p) => p,
    component: FlowDiagram,
  },

  circuit: {
    label: "Circuit électrique",
    doc: `"circuit" — schéma électrique (générateur, résistances, lampes, interrupteur, moteur, condensateur) : "params": { "titre": "Circuit série", "pile": { "label": "G", "valeur": "6 V" }, "elements": [{ "type": "resistance" | "lampe" | "interrupteur" | "moteur" | "condensateur", "label": "R1", "valeur": "100 Ω" }], "sens": "horaire" | "antihoraire" } — 1 à 6 éléments, valeurs en texte ("6 V", "0,5 A")`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const TYPES = ["resistance", "lampe", "interrupteur", "moteur", "condensateur"];
      const elements = (Array.isArray(p.elements) ? p.elements : [])
        .map((e) => {
          if (!isObj(e)) return null;
          const type = txt(e.type);
          return TYPES.includes(type)
            ? { type, label: txt(e.label) || type, valeur: txt(e.valeur) }
            : null;
        })
        .filter(Boolean)
        .slice(0, 6);
      if (!elements.length) return null;
      const pile = isObj(p.pile) ? { label: txt(p.pile.label) || "G", valeur: txt(p.pile.valeur) } : { label: "G", valeur: "" };
      return {
        titre: txt(p.titre),
        pile,
        elements,
        sens: txt(p.sens) === "antihoraire" ? "antihoraire" : "horaire",
      };
    },
    compute: (p) => p,
    component: CircuitDiagram,
  },

  forces: {
    label: "Bilan des forces",
    doc: `"forces" — bilan des forces sur un objet : "params": { "objet": "balle", "repere": true, "forces": [{ "nom": "Poids", "symbole": "P", "direction": "bas" | "haut" | "gauche" | "droite", "valeur": "P = 5 N", "norme": 2 }] } — "norme" = nombre > 0 donnant la longueur relative de la flèche`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const DIRS = {
        droite: 0, "vers la droite": 0, horizontal: 0,
        haut: 90, "vers le haut": 90, vertical: 90,
        gauche: 180, "vers la gauche": 180,
        bas: -90, "vers le bas": -90,
      };
      const forces = (Array.isArray(p.forces) ? p.forces : [])
        .map((f) => {
          if (!isObj(f)) return null;
          const nom = txt(f.nom);
          const direction = normalizeKey(txt(f.direction));
          const angle = num(f.angle);
          const resolved = angle !== null ? angle : DIRS[direction];
          const norme = num(f.norme);
          if (!nom || resolved === undefined) return null;
          return {
            nom,
            symbole: txt(f.symbole),
            valeur: txt(f.valeur),
            angle: resolved,
            norme: norme !== null && norme > 0 ? norme : 1,
          };
        })
        .filter(Boolean);
      return forces.length ? { objet: txt(p.objet), repere: p.repere !== false, forces } : null;
    },
    compute: (p) => p,
    component: ForceDiagram,
  },

  optics: {
    label: "Construction optique",
    doc: `"optics" — lentille convergente (trajet des rayons, foyers F et F', image A'B') : "params": { "focale": 10, "distance_objet": 30, "hauteur_objet": 4 } — trois nombres en cm (l'image est calculée par le code)`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const f = num(p.focale);
      const dO = num(p.distance_objet);
      const hO = num(p.hauteur_objet);
      if (f === null || dO === null || f <= 0 || dO <= 0) return null;
      return { f, dO, hO: hO !== null && hO > 0 ? hO : 3 };
    },
    compute: (p) => {
      const atFocus = Math.abs(p.dO - p.f) < 1e-9;
      const v = atFocus ? null : (p.dO * p.f) / (p.dO - p.f);
      const hI = v === null ? null : -(p.hO * v) / p.dO;
      return { f: p.f, dO: p.dO, hO: p.hO, v, hI, atFocus };
    },
    component: OpticsDiagram,
  },

  experiment: {
    label: "Montage expérimental",
    doc: `"experiment" — SCHÉMA DE MONTAGE (le matériel est dessiné en vectoriel, jamais en boîtes de texte) : "params": { "type": "titrage" | "distillation" | "filtration", "titre": "Titrage conductimétrique", "etiquettes": [{ "label": "Burette graduée", "detail": "contient la solution titrante" }, { "label": "Sonde conductimétrique", "detail": "plonge dans le bécher" }] } — pour "titrage" les éléments légendables sont la burette graduée, la solution titrante, le robinet, le bécher, le barreau aimanté, la sonde conductimétrique, l'agitateur magnétique et la potence ; "etiquettes" dans l'ordre des repères (chaîne simple acceptée)`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const type = ["titrage", "distillation", "filtration"].includes(txt(p.type)) ? txt(p.type) : "titrage";
      const etiquettes = (Array.isArray(p.etiquettes) ? p.etiquettes : [])
        .map((e) => {
          if (typeof e === "string") {
            const label = txt(e);
            return label ? { label, detail: "" } : null;
          }
          if (!isObj(e)) return null;
          const label = txt(e.label);
          return label ? { label, detail: txt(e.detail) } : null;
        })
        .filter(Boolean)
        .slice(0, 8);
      return { type, titre: txt(p.titre), etiquettes };
    },
    compute: (p) => p,
    component: ExperimentSetup,
  },

  molecule: {
    label: "Molécule",
    doc: `"molecule" — molécule ou formule topologique : "params": { "nom": "Éthanol", "atomes": [{ "id": "C1", "symbole": "C", "x": 30, "y": 50 }, { "id": "O", "symbole": "O", "x": 60, "y": 40 }], "liaisons": [{ "de": "C1", "vers": "O", "ordre": 1 }] } — "x"/"y" facultatifs (0 à 100, sinon disposition automatique), "ordre" = 1, 2 ou 3`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const atomes = (Array.isArray(p.atomes) ? p.atomes : [])
        .map((a, i) => {
          if (!isObj(a)) return null;
          const symbole = txt(a.symbole);
          if (!symbole) return null;
          const x = num(a.x);
          const y = num(a.y);
          return {
            id: txt(a.id) || `a${i}`,
            symbole,
            ...(x !== null && y !== null ? { x, y } : {}),
          };
        })
        .filter(Boolean)
        .slice(0, 24);
      if (!atomes.length) return null;
      const ids = new Set(atomes.map((a) => a.id));
      const liaisons = (Array.isArray(p.liaisons) ? p.liaisons : [])
        .map((l) => {
          if (!isObj(l) || !ids.has(txt(l.de)) || !ids.has(txt(l.vers))) return null;
          const ordre = num(l.ordre);
          return { de: txt(l.de), vers: txt(l.vers), ordre: ordre === 2 || ordre === 3 ? ordre : 1 };
        })
        .filter(Boolean);
      return { nom: txt(p.nom), atomes, liaisons };
    },
    compute: (p) => p,
    component: MoleculeDiagram,
  },

  interactive_probe: {
    label: "Contrôle interactif",
    doc: `"interactive_probe" — contrôle scientifique interactif (prédire avant de révéler) : l'élève modifie des valeurs, annonce ce qu'il prévoit, puis la démonstration CALCULÉE par l'application s'affiche : "params": { "modele": "quadratic" | "affine" | "ohm" | "dilution", "question": "Si a devient négatif, comment varie f ?", "titre": "…", "options": ["…", "…"], "bonne_reponse": "…" } — "options"/"bonne_reponse" uniquement pour les modèles non numériques (quadratic, affine) ; ohm et dilution demandent une valeur prédite, vérifiée par le calcul`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const modele = txt(p.modele);
      if (!Object.prototype.hasOwnProperty.call(PROBE_MODELS, modele)) return null;
      const question = txt(p.question);
      if (!question) return null;
      return {
        modele,
        question,
        titre: txt(p.titre),
        options: txtList(p.options).slice(0, 5),
        bonne_reponse: txt(p.bonne_reponse),
      };
    },
    compute: (p) => p,
    component: InteractiveProbe,
  },

  anatomy: {
    label: "Schéma légendé",
    doc: `"anatomy" — coupe, anatomie, schéma légendé (feuille, cœur, cellule, organe) : "params": { "titre": "Coupe de feuille", "parties": [{ "label": "Épiderme supérieur", "x": 50, "y": 12, "description": "couche protectrice transparente" }] } — "x" et "y" en pourcentage du schéma (0 à 100)`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const parties = (Array.isArray(p.parties) ? p.parties : [])
        .map((s) => {
          if (!isObj(s)) return null;
          const label = txt(s.label);
          const x = num(s.x);
          const y = num(s.y);
          if (!label || x === null || y === null) return null;
          return { label, x, y, description: txt(s.description) };
        })
        .filter(Boolean)
        .slice(0, 12);
      return parties.length ? { titre: txt(p.titre), sous_titre: txt(p.sous_titre), parties } : null;
    },
    compute: (p) => p,
    component: AnatomySchema,
  },

  eli5_animation: {
    label: "Animation — comme à 5 ans",
    doc: `"eli5_animation" — animation qui MONTRE l'idée avec des personnages simples (explication comme à un enfant de 5 ans) : "params": { "titre": "Pourquoi ça tombe", "mots_cles": ["gravité", "attraction"], "scenes": [{ "acteur": "stickman", "nombre": 1, "action": "tombe", "texte": "Je lâche le ballon : il tombe vers le sol." }] } — "acteur" parmi stickman | ballon | banane | pomme | soleil | terre | fusee | voiture | coeur | brique ; "action" parmi tombe | monte | grandit | retrecit | avance | recule | tourne | saute | apparait | disparait ; "nombre" de 1 à 6 ; 2 à 5 scènes, une phrase de 12 mots maximum par scène, dans l'ordre de l'explication`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const ACTEURS = ["stickman", "ballon", "banane", "pomme", "soleil", "terre", "fusee", "voiture", "coeur", "brique"];
      const ACTIONS = ["tombe", "monte", "grandit", "retrecit", "avance", "recule", "tourne", "saute", "apparait", "disparait"];
      const scenes = (Array.isArray(p.scenes) ? p.scenes : [])
        .map((s) => {
          if (!isObj(s)) return null;
          const texte = txt(s.texte);
          const acteur = normalizeKey(s.acteur);
          if (!texte && !acteur) return null;
          const nombre = num(s.nombre);
          return {
            acteur: ACTEURS.includes(acteur) ? acteur : "stickman",
            action: ACTIONS.includes(normalizeKey(s.action)) ? normalizeKey(s.action) : "apparait",
            nombre: nombre === null ? 1 : Math.max(1, Math.min(6, Math.round(nombre))),
            texte,
            valeur: txt(s.valeur),
          };
        })
        .filter(Boolean)
        .slice(0, 6);
      if (!scenes.length) return null;
      return { titre: txt(p.titre), mots_cles: txtList(p.mots_cles).slice(0, 5), scenes };
    },
    compute: (p) => p,
    component: Eli5Animation,
  },

  explainer: {
    label: "Explication visuelle animée",
    doc: `"explainer" — explication visuelle animée, style vidéo explicative : un schéma propre qui évolue, un graphique qui se trace en direct à côté, des valeurs et une formule qui se mettent à jour, et une ligne de sous-titre calée sur la voix avec les mots-clés allumés : "params": { "titre": "À quelle vitesse l'eau monte-t-elle ?", "modele": "cone_eau", "formule": "V = π r² h / 3", "courbe": { "x": "temps", "y": "hauteur" }, "valeurs": [{ "label": "hauteur h", "valeur": "30", "unite": "cm" }], "scenes": [{ "texte": "phrase prononcée mot pour mot", "mots_cles": ["hauteur"] }], "fiche": { "notions": ["volume d'un cône"], "vocabulaire": ["débit : volume par seconde"], "savants": ["Torricelli — loi d'écoulement"] } } — "modele" parmi cone_eau | camion_pont | cercle_trigo | balle | generique ; 2 à 5 scènes dont chaque texte est une phrase réellement prononcée`,
    validate: (p) => {
      if (!isObj(p)) return null;
      const scenes = (Array.isArray(p.scenes) ? p.scenes : [])
        .map((s) => {
          if (!isObj(s)) return null;
          const texte = txt(s.texte);
          if (!texte) return null;
          return { texte, mots_cles: txtList(s.mots_cles).slice(0, 5) };
        })
        .filter(Boolean)
        .slice(0, 6);
      if (!scenes.length) return null;
      const modele = normalizeKey(p.modele);
      const valeurs = (Array.isArray(p.valeurs) ? p.valeurs : [])
        .map((v) => {
          if (!isObj(v)) return null;
          const label = txt(v.label);
          if (!label) return null;
          return { label, valeur: txt(v.valeur), unite: txt(v.unite) };
        })
        .filter(Boolean)
        .slice(0, 4);
      const fiche = isObj(p.fiche)
        ? {
            notions: txtList(p.fiche.notions).slice(0, 6),
            vocabulaire: txtList(p.fiche.vocabulaire).slice(0, 6),
            savants: txtList(p.fiche.savants).slice(0, 4),
          }
        : null;
      return {
        titre: txt(p.titre),
        modele: MODEL_KEYS.includes(modele) ? modele : "generique",
        formule: txt(p.formule),
        courbe: isObj(p.courbe) ? { x: txt(p.courbe.x), y: txt(p.courbe.y) } : null,
        valeurs,
        scenes,
        fiche,
      };
    },
    compute: (p) => p,
    component: ExplainerBlock,
  },
};

// Valide un bloc complet { type, params } selon le registre ; null si inconnu ou invalide.
export function validateBlock(block) {
  if (!isObj(block)) return null;
  const type = txt(block.type);
  const entry = BLOCK_REGISTRY[type];
  if (!entry) return null;
  const params = entry.validate(block.params);
  return params ? { type, params } : null;
}

// ── Schéma JSON du bloc, injecté dans le schéma de réponse du tuteur ──
// Un objet libre ("additionalProperties: true" sans propriétés déclarées) fait
// renvoyer "params": {} par les modèles : les clés de paramètres sont donc
// déclarées explicitement (union de tous les types, toutes facultatives —
// chaque type ne garde que les siennes au moment de la validation).
const item = (properties) => ({ type: "object", properties });
const numList = { type: "array", items: { type: "number" } };
const strList = { type: "array", items: { type: "string" } };

export const BLOCK_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: Object.keys(BLOCK_REGISTRY) },
    params: {
      type: "object",
      properties: {
        a: { type: "number" }, b: { type: "number" }, c: { type: "number" },
        titre: { type: "string" }, nom: { type: "string" }, sous_titre: { type: "string" },
        modele: { type: "string" }, question: { type: "string" }, bonne_reponse: { type: "string" },
        options: strList,
        sens: { type: "string" },
        objet: { type: "string" }, repere: { type: "boolean" },
        focale: { type: "number" }, distance_objet: { type: "number" }, hauteur_objet: { type: "number" },
        pile: item({ label: { type: "string" }, valeur: { type: "string" } }),
        colonnes: strList,
        lignes: { type: "array", items: strList },
        mise_en_evidence: numList,
        reactifs: strList, produits: strList, coefficients: numList, n0: numList,
        axes: item({ x: { type: "string" }, y: { type: "string" } }),
        unites: item({ x: { type: "string" }, y: { type: "string" } }),
        series: {
          type: "array",
          items: item({
            nom: { type: "string" },
            points: { type: "array", items: item({ x: { type: "number" }, y: { type: "number" } }) },
          }),
        },
        etapes: { type: "array", items: item({ texte: { type: "string" }, formule: { type: "string" } }) },
        elements: {
          type: "array",
          items: item({
            type: { type: "string" }, label: { type: "string" },
            valeur: { type: "string" }, parent: { type: "string" },
          }),
        },
        liens: { type: "array", items: item({ de: { type: "string" }, vers: { type: "string" } }) },
        branches: { type: "array", items: { type: "array", items: item({ label: { type: "string" }, p: { type: "number" } }) } },
        forces: {
          type: "array",
          items: item({
            nom: { type: "string" }, symbole: { type: "string" }, direction: { type: "string" },
            angle: { type: "number" }, valeur: { type: "string" }, norme: { type: "number" },
          }),
        },
        etiquettes: { type: "array", items: item({ label: { type: "string" }, detail: { type: "string" } }) },
        atomes: {
          type: "array",
          items: item({
            id: { type: "string" }, symbole: { type: "string" },
            x: { type: "number" }, y: { type: "number" },
          }),
        },
        liaisons: { type: "array", items: item({ de: { type: "string" }, vers: { type: "string" }, ordre: { type: "number" } }) },
        parties: {
          type: "array",
          items: item({
            label: { type: "string" }, x: { type: "number" },
            y: { type: "number" }, description: { type: "string" },
          }),
        },
        mots_cles: strList,
        formule: { type: "string" },
        courbe: item({ x: { type: "string" }, y: { type: "string" } }),
        valeurs: { type: "array", items: item({ label: { type: "string" }, valeur: { type: "string" }, unite: { type: "string" } }) },
        fiche: item({ notions: strList, vocabulaire: strList, savants: strList }),
        scenes: {
          type: "array",
          items: item({
            acteur: { type: "string" }, action: { type: "string" },
            nombre: { type: "number" }, texte: { type: "string" }, valeur: { type: "string" },
            mots_cles: strList,
          }),
        },
      },
    },
  },
  required: ["type", "params"],
};

// Liste des types et de leurs paramètres, injectée telle quelle dans le prompt IA :
// le prompt est toujours à jour du registre (jamais de désynchronisation prompt/code).
export function blockTypesDoc() {
  return Object.entries(BLOCK_REGISTRY).map(([, e]) => `- ${e.doc}`).join("\n");
}