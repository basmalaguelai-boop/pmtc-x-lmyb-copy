// Campaign level data for Maths, Physique-Chimie & SVT progression.
// Palette: Baby Pink / Purple / Violet / Yellow (app chart).

import { MATHS_CURRICULUM } from "@/lib/curriculum/mathsData";
import { getChaptersForCurriculum } from "@/lib/curriculumLabs";
import { getGamingSPCChapters, getGamingSVTChapters } from "@/lib/sciencesChapters";

const BABY_COLORS = ["#A685E2", "#9575E8", "#DCD6F7", "#F9A8D4", "#FFE169", "#90CAF9"];
const MATHS_LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "Terminale" };

// Real curriculum chapters for the selected level (6e → Terminale).
export function getCampaignLevels(subject, gradeLevel) {
  if (subject === "maths") {
    const key = MATHS_LEVEL_MAP[gradeLevel] || "3ème";
    const data = MATHS_CURRICULUM[key];
    if (!data) return MATHS_LEVELS;
    const items = [];
    data.subParts.forEach(sp => {
      if (sp.isMethod) return;
      sp.items.forEach(it => {
        items.push({ id: it.label, name: it.label, emoji: sp.emoji, color: BABY_COLORS[items.length % BABY_COLORS.length], difficulty: "moyen", topics: [it.label] });
      });
    });
    return items.length ? items : MATHS_LEVELS;
  }
  if (subject === "physique" || subject === "spc") {
    if (["6e", "5e", "4e", "3e"].includes(gradeLevel)) {
      const chs = getGamingSPCChapters(gradeLevel);
      if (chs.length) return chs.map((c, i) => ({ id: c.id, name: c.title, emoji: c.emoji, color: BABY_COLORS[i % BABY_COLORS.length], difficulty: "moyen", topics: c.topics, labo_component_id: c.labo_component_id }));
    }
    const chs = getChaptersForCurriculum("physique", null, gradeLevel);
    if (!chs.length) return SPC_LEVELS;
    return chs.map((c, i) => ({ id: c.chapitre_numero, name: c.chapitre_titre, emoji: c.domaine === "CHIMIE" ? "🧪" : "⚡", color: BABY_COLORS[i % BABY_COLORS.length], difficulty: "moyen", topics: [c.chapitre_titre], labo_component_id: c.labo_component_id }));
  }
  if (subject === "svt") {
    if (["6e", "5e", "4e", "3e"].includes(gradeLevel)) {
      const chs = getGamingSVTChapters(gradeLevel);
      if (chs.length) return chs.map((c, i) => ({ id: c.id, name: c.title, emoji: c.emoji, color: BABY_COLORS[i % BABY_COLORS.length], difficulty: "moyen", topics: c.topics, labo_component_id: c.labo_component_id }));
    }
    const chs = getChaptersForCurriculum("svt", null, gradeLevel);
    if (!chs.length) return SVT_LEVELS;
    return chs.map((c, i) => ({ id: c.chapitre_numero, name: c.chapitre_titre, emoji: "🧬", color: BABY_COLORS[i % BABY_COLORS.length], difficulty: "moyen", topics: [c.chapitre_titre], labo_component_id: c.labo_component_id }));
  }
  return getLevels(subject);
}

// Maths chapters for a given level (flat list for the chapter picker)
export function getMathsChapters(level) {
  const key = MATHS_LEVEL_MAP[level] || "3ème";
  const data = MATHS_CURRICULUM[key];
  if (!data) return MATHS_LEVELS.map(l => ({ id: l.id, title: l.name, emoji: l.emoji, topics: l.topics }));
  const items = [];
  data.subParts.forEach(sp => {
    if (sp.isMethod) return;
    sp.items.forEach(it => items.push({ id: it.label, title: it.label, emoji: sp.emoji, topics: [it.label] }));
  });
  return items.length ? items : MATHS_LEVELS.map(l => ({ id: l.id, title: l.name, emoji: l.emoji, topics: l.topics }));
}

export const MATHS_LEVELS = [
  { id: 1, name: "Nombres & Calculs", emoji: "🔢", color: "#A685E2", difficulty: "facile", topics: ["Fractions", "Puissances", "Nombres relatifs"] },
  { id: 2, name: "Géométrie", emoji: "📐", color: "#9575E8", difficulty: "facile", topics: ["Pythagore", "Thalès", "Aires et volumes"] },
  { id: 3, name: "Calcul Littéral", emoji: "✏️", color: "#DCD6F7", difficulty: "moyen", topics: ["Développement", "Factorisation", "Équations"] },
  { id: 4, name: "Fonctions", emoji: "📊", color: "#F9A8D4", difficulty: "moyen", topics: ["Fonctions affines", "Représentation graphique"] },
  { id: 5, name: "Proba & Stats", emoji: "🎲", color: "#FFE169", difficulty: "dur", topics: ["Probabilités", "Moyenne", "Médiane"] },
  { id: 6, name: "Arithmétique", emoji: "🧮", color: "#FFB7C5", difficulty: "dur", topics: ["PGCD", "Nombres premiers", "Fractions irréductibles"] },
];

export const SPC_LEVELS = [
  { id: 1, name: "La Matière", emoji: "⚗️", color: "#9575E8", difficulty: "facile", topics: ["Atomes", "Molécules", "États de la matière"], category: "chimie" },
  { id: 2, name: "Énergie & Forces", emoji: "⚡", color: "#FFE169", difficulty: "facile", topics: ["Énergie cinétique", "Forces", "Vitesse"], category: "physique" },
  { id: 3, name: "Électricité", emoji: "🔌", color: "#DCD6F7", difficulty: "moyen", topics: ["Circuits", "Tension", "Intensité", "Loi d'Ohm"], category: "physique" },
  { id: 4, name: "Chimie & Réactions", emoji: "🧪", color: "#F9A8D4", difficulty: "moyen", topics: ["Réactions chimiques", "Acides et bases", "Combustion"], category: "chimie" },
  { id: 5, name: "Mécanique & Gravité", emoji: "🌍", color: "#A685E2", difficulty: "dur", topics: ["Poids et masse", "Gravitation", "Mouvements"], category: "physique" },
];

export const SVT_LEVELS = [
  { id: 1, name: "Le Vivant & Cellule", emoji: "🧬", color: "#DCD6F7", difficulty: "facile", topics: ["Cellule", "Organites", "Division cellulaire"] },
  { id: 2, name: "Génétique & Hérédité", emoji: "🧪", color: "#F9A8D4", difficulty: "moyen", topics: ["ADN", "Gènes", "Hérédité", "Mutations"] },
  { id: 3, name: "Système Nerveux", emoji: "🧠", color: "#9575E8", difficulty: "moyen", topics: ["Neurones", "Synapses", "Réflexes", "Cerveau"] },
  { id: 4, name: "Écosystèmes & Biodiversité", emoji: "🌿", color: "#FFB7C5", difficulty: "dur", topics: ["Chaînes alimentaires", "Biodiversité", "Cycles"] },
  { id: 5, name: "Respiration & Circulation", emoji: "❤️", color: "#FFE169", difficulty: "dur", topics: ["Cœur", "Vaisseaux", "Échanges gazeux"] },
];

export function getLevels(subject) {
  if (subject === "maths") return MATHS_LEVELS;
  if (subject === "physique" || subject === "spc") return SPC_LEVELS;
  if (subject === "svt") return SVT_LEVELS;
  return [];
}

const PROGRESS_KEY = "campaign_progress";

export function getProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); } catch { return {}; }
}

export function isLevelUnlocked(subject, levelId) {
  return true;
}

export function isLevelCompleted(subject, levelId) {
  const progress = getProgress();
  return (progress[subject] || []).includes(levelId);
}

export function completeLevel(subject, levelId) {
  const progress = getProgress();
  if (!progress[subject]) progress[subject] = [];
  if (!progress[subject].includes(levelId)) {
    progress[subject].push(levelId);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }
}