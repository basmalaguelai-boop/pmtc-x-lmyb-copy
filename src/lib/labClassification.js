// Rattachement explicite simulation ↔ niveaux (collège).
// Le regroupement historique « College » (6e+5e+4e+3e) est remplacé par une
// liste de classes par simulation. Une simulation absente de cette table reste
// « à classer » : elle n'est pas proposée dans le parcours personnalisé.
export const LAB_CLASSIFICATION = {
  // SVT — cycle 4 (5e/4e/3e) et cycle 3 (6e)
  svt_seismograph: ["4e"],
  svt_volcano: ["4e"],
  svt_tectonics: ["4e"],
  svt_greenhouse: ["5e"],
  svt_erosion: ["5e"],
  svt_microscope: ["6e"],
  svt_photosynthesis: ["6e"],
  svt_digestion: ["5e"],
  svt_karyotype: ["3e"],
  svt_dna_alleles: ["3e"],
  svt_genetics_cross: ["3e"],
  svt_phylogeny: ["3e"],
  svt_selection: ["3e"],
  svt_neuron: ["4e"],
  svt_neurotoxins: ["4e"],
  svt_heart: ["5e"],
  svt_antiseptic: ["3e"],
  svt_immunity: ["3e"],
  // Physique-Chimie — collège
  chim_density_balance: ["5e"],
  chim_state_change: ["5e"],
  chim_mixture: ["5e"],
  chim_molecule_builder: ["4e"],
  chim_ion_builder: ["4e"],
  chim_reaction_balance: ["4e"],
  chim_ph_tester: ["3e"],
  phys_chronophoto: ["6e"],
  phys_dynamometer: ["4e"],
  phys_gravity_compare: ["3e"],
  phys_circuit_builder: ["5e"],
  phys_ohm_law: ["4e"],
  phys_rollercoaster: ["3e"],
  phys_energy_meter: ["3e"],
  phys_light_speed: ["4e"],
  phys_oscilloscope: ["4e"],
};

export const COLLEGE_LEVELS = ["6e", "5e", "4e", "3e"];

export function labLevelsFor(labId) {
  return LAB_CLASSIFICATION[labId] || [];
}

export function isLabClassified(labId) {
  return Boolean(LAB_CLASSIFICATION[labId]);
}

// Au collège, un laboratoire non classé pour la classe consultée est masqué.
// Hors collège, le niveau est porté explicitement par le chapitre du programme.
export function labAvailableForLevel(labId, level) {
  if (!labId) return false;
  if (!COLLEGE_LEVELS.includes(level)) return true;
  const levels = labLevelsFor(labId);
  if (!levels.length) return false;
  return levels.includes(level);
}