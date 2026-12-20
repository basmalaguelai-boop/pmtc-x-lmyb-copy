// Modèles de fiches officiels — one per subject group, provided by the teacher.
// These are the REAL reference sheets students should use, not AI-generated ones.

export const SUBJECT_MODELS = {
  // Mathématiques
  "Mathématiques": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/6193a4d30_Modeldefichepourmath_.pdf",
    label: "Modèle de fiche — Mathématiques",
  },
  "Maths": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/6193a4d30_Modeldefichepourmath_.pdf",
    label: "Modèle de fiche — Mathématiques",
  },

  // SVT + Physique-Chimie (même modèle)
  "SVT": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/2c53e0c6c_Modeldeficheprsvt_spc_.pdf",
    label: "Modèle de fiche — SVT / Physique-Chimie",
  },
  "Physique-Chimie": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/2c53e0c6c_Modeldeficheprsvt_spc_.pdf",
    label: "Modèle de fiche — SVT / Physique-Chimie",
  },
  "Sciences": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/2c53e0c6c_Modeldeficheprsvt_spc_.pdf",
    label: "Modèle de fiche — Sciences",
  },

  // Histoire-Géographie + EMC
  "Histoire": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/1c4e86055_modeldefichehg1.pdf",
    label: "Modèle de fiche — Histoire-Géographie",
  },
  "Géographie": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/1c4e86055_modeldefichehg1.pdf",
    label: "Modèle de fiche — Histoire-Géographie",
  },
  "Histoire-Géographie": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/1c4e86055_modeldefichehg1.pdf",
    label: "Modèle de fiche — Histoire-Géographie",
  },
  "EMC": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/1c4e86055_modeldefichehg1.pdf",
    label: "Modèle de fiche — EMC",
  },

  // Français — séquences
  "Français": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/f69822603_Methodofr.pdf",
    label: "Modèle de fiche — Français",
  },

  // Grammaire française
  "Grammaire": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/d76d14726_Modeldefichegrammaire.pdf",
    label: "Modèle de fiche — Grammaire",
  },

  // Technologie
  "Technologie": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/37a9d2521_Modeldefichetechno.pdf",
    label: "Modèle de fiche — Technologie",
  },
  "Techno": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/37a9d2521_Modeldefichetechno.pdf",
    label: "Modèle de fiche — Technologie",
  },

  // Langues vivantes (même modèle pour toutes)
  "Anglais": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/7acdd575c_Methodoang_arabe_esp_allemand.pdf",
    label: "Modèle de fiche — Langues",
  },
  "Espagnol": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/7acdd575c_Methodoang_arabe_esp_allemand.pdf",
    label: "Modèle de fiche — Langues",
  },
  "Allemand": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/7acdd575c_Methodoang_arabe_esp_allemand.pdf",
    label: "Modèle de fiche — Langues",
  },
  "Arabe": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/7acdd575c_Methodoang_arabe_esp_allemand.pdf",
    label: "Modèle de fiche — Langues",
  },
  "Langues": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/7acdd575c_Methodoang_arabe_esp_allemand.pdf",
    label: "Modèle de fiche — Langues",
  },

  // Philosophie
  "Philosophie": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/3748aab79_Modeldefichephilo.pdf",
    label: "Modèle de fiche — Philosophie",
  },
  "Philo": {
    url: "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/3748aab79_Modeldefichephilo.pdf",
    label: "Modèle de fiche — Philosophie",
  },
};

/**
 * Returns the modèle PDF info for a given subject, or null if none exists.
 */
export function getSubjectModel(subject) {
  if (!subject) return null;
  // Exact match first
  if (SUBJECT_MODELS[subject]) return SUBJECT_MODELS[subject];
  // Partial match (e.g. "Histoire-Géo" → "Histoire")
  for (const [key, val] of Object.entries(SUBJECT_MODELS)) {
    if (subject.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(subject.toLowerCase())) {
      return val;
    }
  }
  return null;
}