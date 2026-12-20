// Pictogrammes de la carte mentale.
// Un petit pictogramme par carte, choisi d'après la matière, le chapitre puis le
// libellé de l'idée : la carte gagne des repères visuels sans devenir bavarde.
// Tout vient de lucide-react (trait fin, style flaticon), aucun appel réseau.

import {
  Atom,
  Binary,
  BookMarked,
  BookOpen,
  Brain,
  CircleHelp,
  CloudSun,
  Code2,
  Coins,
  Compass,
  Dna,
  Feather,
  Flag,
  FlaskConical,
  FunctionSquare,
  Globe2,
  Landmark,
  Languages,
  Leaf,
  Lightbulb,
  LineChart,
  ListChecks,
  Magnet,
  Map,
  MessageSquare,
  Microscope,
  Music,
  Palette,
  PencilLine,
  Quote,
  Ruler,
  Scale,
  Shapes,
  Sigma,
  Sparkles,
  TrendingUp,
  Triangle,
  Waves,
  Zap,
} from "lucide-react";

const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// 1. La matière donne le ton général.
const SUBJECTS = [
  { icon: Sigma, keys: ["math"] },
  { icon: Atom, keys: ["physique"] },
  { icon: FlaskConical, keys: ["chimie"] },
  { icon: Leaf, keys: ["svt", "biologie", "sciences de la vie", "science de la vie"] },
  { icon: Brain, keys: ["philo"] },
  { icon: Landmark, keys: ["histoire"] },
  { icon: Globe2, keys: ["geographie"] },
  { icon: BookOpen, keys: ["francais", "litterature", "lettres"] },
  { icon: Languages, keys: ["anglais", "espagnol", "allemand", "langue"] },
  { icon: Code2, keys: ["nsi", "informatique", "python", "numerique"] },
  { icon: LineChart, keys: ["ses", "economie", "gestion"] },
  { icon: Palette, keys: ["art"] },
  { icon: Music, keys: ["musique"] },
];

// 2. Le chapitre ou le libellé précise l'idée : c'est plus juste que la matière.
const KEYWORDS = [
  { icon: Leaf, keys: ["photosynthese", "chlorophylle", "feuille", "plante", "vegetal", "stomate", "graine", "fleur"] },
  { icon: Dna, keys: ["adn", "arn", "gene", "genome", "cellule", "mitose", "meiose", "chromosome", "proteine", "enzyme"] },
  { icon: Microscope, keys: ["microscope", "observation", "experience", "preparation"] },
  { icon: FlaskConical, keys: ["molecule", "reaction", "mole", "acide", "base", "ph ", "titrage", "solution", "concentration", "oxydation"] },
  { icon: Atom, keys: ["atome", "ion", "electron", "radioactiv", "noyau"] },
  { icon: Waves, keys: ["onde", "frequence", "son", "lumiere", "diffraction", "interference", "spectre"] },
  { icon: Magnet, keys: ["magnet", "champ"] },
  { icon: Zap, keys: ["energie", "force", "tension", "courant", "puissance", "electric", "mouvement", "vitesse", "acceleration", "gravitation"] },
  { icon: FunctionSquare, keys: ["fonction", "derivee", "limite", "integrale", "suite", "equation", "vecteur", "probabilite", "theoreme", "complexe", "logarithme", "exponentielle"] },
  { icon: TrendingUp, keys: ["variation", "croissante", "decroissante", "courbe", "graphique", "signe"] },
  { icon: Triangle, keys: ["geometrie", "triangle", "cercle", "pythagore", "thales", "angle", "aire", "volume"] },
  { icon: Ruler, keys: ["mesure", "unite", "echelle", "proportionnalite"] },
  { icon: Landmark, keys: ["revolution", "guerre", "siecle", "empire", "republique", "chronologie", "date"] },
  { icon: Map, keys: ["carte", "territoire", "relief", "population", "frontiere", "pays", "ville"] },
  { icon: CloudSun, keys: ["climat", "atmosphere", "effet de serre", "meteo", "temperature"] },
  { icon: Feather, keys: ["roman", "poeme", "poesie", "auteur", "recit", "theatre", "personnage", "figure de style", "dissertation", "commentaire", "argumentation", "texte"] },
  { icon: Quote, keys: ["citation", "extrait", "vers"] },
  { icon: Brain, keys: ["conscience", "liberte", "verite", "morale", "bonheur", "raison", "libre arbitre", "notion"] },
  { icon: Scale, keys: ["loi", "droit", "justice", "etat", "democratie", "citoyen"] },
  { icon: Binary, keys: ["binaire", "bit", "octet", "codage"] },
  { icon: Code2, keys: ["algorithme", "programme", "boucle", "variable"] },
  { icon: LineChart, keys: ["marche", "prix", "offre", "demande", "pib", "croissance", "chomage"] },
  { icon: Coins, keys: ["monnaie", "budget", "cout", "finance"] },
];

// 3. À défaut, la nature pédagogique de la carte.
const TYPES = {
  topic: Sparkles,
  concept: Sparkles,
  definition: BookMarked,
  formula: Sigma,
  method: ListChecks,
  example: Lightbulb,
  application: Compass,
  question: CircleHelp,
  schema: Shapes,
  exercise: PencilLine,
  objection: MessageSquare,
  argument: Scale,
  conclusion: Flag,
};

export function iconForNode({ label = "", chapter = "", subject = "", type = "" } = {}) {
  const text = norm(`${chapter} ${label}`);
  const byKeyword = KEYWORDS.find((k) => k.keys.some((w) => text.includes(w)));
  if (byKeyword) return byKeyword.icon;

  const matiere = norm(subject);
  const bySubject = SUBJECTS.find((s) => s.keys.some((w) => matiere.includes(w)));
  if (bySubject) return bySubject.icon;

  return TYPES[String(type || "").toLowerCase()] || Sparkles;
}