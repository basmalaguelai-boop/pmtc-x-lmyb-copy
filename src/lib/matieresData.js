// Données pour le répertoire Matières — sujets + séquences françaises
import * as US from "@/lib/curriculumUS";

export const MATIERES = [
  { id: "francais", name: "Français", emoji: "📖", color: "#EC4899", gradient: "from-pink-400 to-rose-500", description: "Littérature & étude de la langue", hasSubOptions: true, levels: ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"] },
  { id: "hist-geo", name: "Histoire-Géographie", emoji: "🌍", color: "#F59E0B", gradient: "from-amber-400 to-orange-500", description: "Chapitres, cartes mentales & EMC", hasSubOptions: true },
  { id: "maths", name: "Mathématiques", emoji: "📐", color: "#3B82F6", gradient: "from-blue-400 to-indigo-500", description: "Exercices & méthodes" },
  { id: "ses", name: "SES", emoji: "📊", color: "#14B8A6", gradient: "from-teal-400 to-cyan-500", description: "Sciences économiques & sociales", placeholder: true, levels: ["2nde", "1ère", "Terminale"] },
  { id: "spc", name: "Physique-Chimie", emoji: "⚗️", color: "#8B5CF6", gradient: "from-violet-400 to-purple-500", description: "Sciences physiques", levels: ["5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"] },
  { id: "svt", name: "SVT", emoji: "🌿", color: "#10B981", gradient: "from-emerald-400 to-green-500", description: "Sciences de la vie & de la Terre", levels: ["5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"] },
  { id: "sciences", name: "Sciences", emoji: "🔬", color: "#14B8A6", gradient: "from-teal-400 to-cyan-500", description: "SVT, Physique-Chimie & Technologie", levels: ["6ème"] },
  { id: "philo", name: "Philosophie", emoji: "🧠", color: "#D946EF", gradient: "from-fuchsia-400 to-pink-500", description: "17 notions & dissertation", levels: ["Terminale"] },
  { id: "techno", name: "Technologie", emoji: "⚙️", color: "#F97316", gradient: "from-orange-400 to-red-500", description: "Sciences de l'ingénieur & projets", placeholder: true, levels: ["5ème", "4ème", "3ème"] },
  { id: "si", name: "Sciences de l'ingénieur", emoji: "🛠️", color: "#6366F1", gradient: "from-indigo-400 to-violet-500", description: "Cours, atelier technique & méthode", levels: ["2nde", "1ère", "Terminale"] },
  { id: "langues", name: "Langues Vivantes", emoji: "🌐", color: "#0EA5E9", gradient: "from-sky-400 to-blue-500", description: "Anglais, Espagnol, Allemand" },
  { id: "anglais-lit", name: "Anglais — Literature", emoji: "📚", color: "#0EA5E9", gradient: "from-sky-400 to-blue-500", description: "Œuvres, essay & méthode", levels: ["2nde", "1ère", "Terminale"] },
];

const COLLEGE_LEVELS = ["6ème", "5ème", "4ème", "3ème"];

// Matières non pertinentes pour le système américain.
const AMERICAN_EXCLUDE = ["Philosophie", "Français", "Technologie", "SES", "Maths Expertes", "Maths Complémentaires", "Grand Oral"];

// Génère les cartes de matières américaines depuis SUBJECTS de curriculumUS.js.
function buildAmericanMatieres(level) {
  const subjects = US.getSubjectsForLevel(level);
  return subjects
    .filter((s) => !AMERICAN_EXCLUDE.includes(s))
    .map((s) => ({
      id: s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      name: s,
      // Nom exact dans curriculumUS : c'est lui qui donne accès aux chapitres.
      usSubject: s,
      emoji: US.SUBJECT_SOLID[s]?.emoji || "📘",
      color: "#6366F1",
      gradient: "from-indigo-400 to-blue-500",
      description: "",
    }));
}

// Niveaux (grades) où la matière américaine est proposée.
export function getUSSubjectGrades(subject) {
  if (!subject) return [];
  return US.LEVELS.filter((lvl) => (US.SUBJECTS[lvl] || []).includes(subject));
}

// Chapitres du programme américain pour une matière et un grade donnés.
export function getUSSubjectChapters(subject, level) {
  if (!subject || !level) return [];
  return US.getChaptersForSubject(subject, level);
}

export function getVisibleMatieres(level, system) {
  if (system === "american") return buildAmericanMatieres(level);
  if (!level) return MATIERES;
  const isCollege = COLLEGE_LEVELS.includes(level);
  return MATIERES.filter((m) => {
    if (!m.levels) return true;
    return m.levels.includes(level);
  });
}

export const FRENCH_SEQUENCES = {
  "6ème": ["Le monstre, aux limites de l'humain", "Héros, héroïnes et héroïsme", "Récits d'aventures", "La lettre"],
  "5ème": ["Le voyage et l'aventure", "L'être humain est-il maître de la nature ?", "Récits de création", "La lettre"],
  "4ème": ["Dire l'amour", "Individu et société : confrontation des personnages", "Enjeux planétaires contemporains", "La lettre"],
  "3ème": ["Se raconter, se représenter", "Dénoncer les travers de la société", "Visions poétiques du monde", "Agir dans la cité : individu et pouvoir"],
  "2nde": ["Le roman et le récit du XVIIIe au XXIe siècle", "Le théâtre du XVIIe au XXIe siècle", "La poésie du XIXe au XXIe siècle", "La littérature d'idées et la presse du XIXe au XXIe siècle"],
  "1ère": ["Personnages en marge, plaisirs du romanesque", "Émancipation créatrice", "Le théâtre de l'absurde", "Vivre et écrire aujourd'hui"],
  "Terminale": [
    "Le roman et le récit du Moyen Âge au XXIe siècle",
    "La littérature d'idées du XVIe au XVIIIe siècle",
    "Le théâtre du XVIIe au XXIe siècle",
    "La poésie du XIXe au XXIe siècle",
  ],
};