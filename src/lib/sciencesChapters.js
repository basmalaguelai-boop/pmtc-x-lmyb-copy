// Programmes officiels de Physique-Chimie et SVT par niveau (module Jeux & Quiz)
// Sources : Éducation Nationale — Cycle 3 (6e) et Cycle 4 (5e/4e/3e)
// Chaque niveau a des chapitres distincts et conformes.

export const SPC_CHAPTERS = {
  "6e": [
    { id: "6pc1", title: "Matières, états et formes d'énergie", emoji: "🔋", category: "chimie", topics: ["Solide, liquide, gaz", "Mélanges simples"], labo_component_id: "chim_state_change" },
    { id: "6pc2", title: "Signal et information", emoji: "📡", category: "physique", topics: ["Signaux lumineux", "Signaux sonores"], labo_component_id: "phys_oscilloscope" },
    { id: "6pc3", title: "Mouvement et vitesse", emoji: "🏃", category: "physique", topics: ["Trajectoires", "Mouvements uniformes"], labo_component_id: "phys_chronophoto" },
  ],
  "5e": [
    { id: "5pc1", title: "Organisation et transformations de la matière", emoji: "🧪", category: "chimie", topics: ["Masse volumique", "Mélanges homogènes/hétérogènes", "Eau solvant"], labo_component_id: "chim_density_balance" },
    { id: "5pc2", title: "Circuits électriques simples", emoji: "🔌", category: "physique", topics: ["Circuit en série", "Schématisation", "Dipôles"], labo_component_id: "phys_circuit_builder" },
    { id: "5pc3", title: "Mouvements et interactions", emoji: "⚡", category: "physique", topics: ["Vitesse moyenne", "Forces simples"], labo_component_id: "phys_dynamometer" },
    { id: "5pc4", title: "Signaux : la lumière et les ombres", emoji: "💡", category: "physique", topics: ["Ombres", "Propagation de la lumière"], labo_component_id: "phys_light_speed" },
  ],
  "4e": [
    { id: "4pc1", title: "Le modèle particulaire et les molécules / atomes", emoji: "⚛️", category: "chimie", topics: ["Conservation de la masse", "Réactions de combustion"], labo_component_id: "chim_molecule_builder" },
    { id: "4pc2", title: "Tension et intensité électrique", emoji: "📊", category: "physique", topics: ["Lois des nœuds et des mailles", "Circuit en dérivation"], labo_component_id: "phys_circuit_builder" },
    { id: "4pc3", title: "Mouvement : vitesse relative et référentiel", emoji: "🔄", category: "physique", topics: ["Vitesse relative", "Référentiel"], labo_component_id: "phys_referential" },
    { id: "4pc4", title: "Signaux : vitesse du son et de la lumière", emoji: "📢", category: "physique", topics: ["Vitesse de propagation", "Son et lumière"], labo_component_id: "phys_light_speed" },
  ],
  "3e": [
    { id: "3pc1", title: "Transformations chimiques : ions et pH", emoji: "🧪", category: "chimie", topics: ["Solutés acides et basiques", "Réactions fer/acide", "pH"], labo_component_id: "chim_ph_tester" },
    { id: "3pc2", title: "Gravitation universelle, poids et masse", emoji: "🌍", category: "physique", topics: ["P = m × g", "Gravitation"], labo_component_id: "phys_gravity_compare" },
    { id: "3pc3", title: "Énergie cinétique et conservation", emoji: "🎢", category: "physique", topics: ["Ec = ½mv²", "Énergie mécanique", "Conservation"], labo_component_id: "phys_rollercoaster" },
    { id: "3pc4", title: "Puissance et énergie électrique", emoji: "⚡", category: "physique", topics: ["P = U × I", "E = P × t"], labo_component_id: "phys_energy_meter" },
  ],
};

export const SVT_CHAPTERS = {
  "6e": [
    { id: "6s1", title: "Le vivant, sa diversité et ses fonctions", emoji: "🌿", topics: ["Classer les organismes", "Nutrition des végétaux et animaux"], labo_component_id: "svt_photosynthesis" },
    { id: "6s2", title: "La Terre, une planète habitée", emoji: "🌍", topics: ["Conditions de vie", "Ressources naturelles", "Saisons"], labo_component_id: "svt_greenhouse" },
  ],
  "5e": [
    { id: "5s1", title: "Le corps humain et la santé : effort physique", emoji: "💪", topics: ["Besoins des muscles", "Dioxygène et glucose", "Circulation sanguine"], labo_component_id: "svt_heart" },
    { id: "5s2", title: "La dynamique de la Terre : volcanisme et séismes", emoji: "🌋", topics: ["Volcanisme", "Séismes", "Risques géologiques"], labo_component_id: "svt_volcano" },
    { id: "5s3", title: "Écosystèmes et action humaine", emoji: "🌳", topics: ["Gestion de la biodiversité locale"], labo_component_id: "svt_biodiversity_count" },
  ],
  "4e": [
    { id: "4s1", title: "Reproduction humaine et contraception", emoji: "👶", topics: ["Transmission de la vie", "Hormones", "IST"], labo_component_id: "svt_hormones" },
    { id: "4s2", title: "Le système nerveux et les perturbations", emoji: "🧠", topics: ["Neurones", "Synapses", "Sommeil", "Drogues et écrans"], labo_component_id: "svt_neuron" },
    { id: "4s3", title: "Tectonique des plaques et dynamique lithosphérique", emoji: "🏔️", topics: ["Dérive des continents", "Subduction", "Dorsales"], labo_component_id: "svt_tectonics" },
  ],
  "3e": [
    { id: "3s1", title: "Génétique et hérédité", emoji: "🧬", topics: ["Chromosomes", "ADN", "Gènes", "Allèles", "Méïose et fécondation"], labo_component_id: "svt_dna_alleles" },
    { id: "3s2", title: "Le système immunitaire et la santé", emoji: "🛡️", topics: ["Bactéries", "Virus", "Phagocytose", "Lymphocytes", "Vaccination", "Antibiotiques"], labo_component_id: "svt_immunity" },
    { id: "3s3", title: "Évolution des espèces et histoire de la Terre", emoji: "🦴", topics: ["Fossiles", "Crise biologique", "Sélection naturelle"], labo_component_id: "svt_selection" },
  ],
};

export function getGamingSPCChapters(level, subSubject) {
  const chapters = SPC_CHAPTERS[level] || [];
  if (!subSubject) return chapters;
  return chapters.filter(c => c.category === subSubject);
}

export function getGamingSVTChapters(level) {
  return SVT_CHAPTERS[level] || [];
}