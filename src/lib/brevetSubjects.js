// ─────────────────────────────────────────────────────────────────────────────
// Annales officielles du DNB SOURCÉES PAR CHAPITRE — fiches d'exercices CIBLÉES.
// On n'affiche JAMAIS un sujet complet de 10 pages : chaque entrée est une fiche
// d'exercices portant EXCLUSIVEMENT sur le chapitre sélectionné.
//
// Sources : sites académiques (ac-*.fr), math93, mathezca, wordpress, ac-normandie…
// Priorité runtime : Bibliothèque (entité Document, chapter = nom du chapitre)
//   > base curée ci-dessous > état "en cours de constitution" (pas de fallback sujet complet).
//
// ⚙️ ADMIN : ajoute tes propres fiches ciblées via la Bibliothèque (subject + chapter)
//    ou édite BREVET_BY_CHAPTER ci-dessous.
// ─────────────────────────────────────────────────────────────────────────────

export const BREVET_BY_CHAPTER = {
  "maths:1": [
    // Nombres & Calculs
    {
      id: "brevet-nbc-1",
      source_label: "Exercices Brevet — Puissances de 10",
      exercise_ref: "Fiche ciblée — Puissances (type Brevet)",
      file_url: "https://le-castillon-le-pieux.college.ac-normandie.fr/IMG/pdf/Puissances_de_10_-_Exercices_de_Brevet.pdf",
      correction_url: null,
    },
  ],
  "maths:2": [
    // Géométrie
    {
      id: "brevet-geo-1",
      source_label: "Exercices type Brevet — Pythagore & Thalès (3e)",
      exercise_ref: "Fiche ciblée — Pythagore & Thalès",
      file_url: "https://pop-ischool.com/wp-content/uploads/2024/10/3eme-Devoir-type-brevet-Pythagore-Thales.pdf",
      correction_url: null,
    },
    {
      id: "brevet-geo-2",
      source_label: "Révisions Brevet — Thalès (sans réciproque)",
      exercise_ref: "Fiche ciblée — Théorème de Thalès",
      file_url: "https://etab.ac-poitiers.fr/coll-renaudot/sites/coll-renaudot/IMG/pdf/3e_revisions_thales_sans_recip_.pdf",
      correction_url: null,
    },
  ],
  "maths:3": [
    // Calcul Littéral
    {
      id: "brevet-cl-1",
      source_label: "Soutien — Calcul littéral type Brevet",
      exercise_ref: "Fiche ciblée — Identités remarquables & développement",
      file_url: "https://www.collegeannedebretagnerennes.ac-rennes.fr/sites/collegeannedebretagnerennes.ac-rennes.fr/IMG/pdf/soutien_no_12_-_calcul_litteral_type_brevet.pdf",
      correction_url: null,
    },
  ],
  "maths:4": [
    // Fonctions
    {
      id: "brevet-fct-1",
      source_label: "Exercices Brevet — Fonctions affines",
      exercise_ref: "Fiche ciblée — Fonctions affines (extrait du Brevet)",
      file_url: "https://mathezca.org/wp-content/uploads/2021/03/exercices_brevet_fonction_affine.pdf",
      correction_url: "https://www.site.ac-aix-marseille.fr/clg-viala/spip/sites/www.site/clg-viala/spip/IMG/pdf/revisions3_fonctions_affines_correction.pdf",
    },
  ],
  "maths:5": [
    // Proba & Stats
    {
      id: "brevet-ps-1",
      source_label: "Exercices Brevet — Probabilités",
      exercise_ref: "Fiche ciblée — Probabilités (extrait du Brevet)",
      file_url: "https://mathezca.org/wp-content/uploads/2015/09/exercices_brevet_probabilite.pdf",
      correction_url: null,
    },
    {
      id: "brevet-ps-2",
      source_label: "Statistiques & Probabilités — type Brevet",
      exercise_ref: "Fiche ciblée — Stats & Proba (Brevet 2012)",
      file_url: "https://giacomaths.files.wordpress.com/2014/06/16statistiquesprobabilitc3a9s.pdf",
      correction_url: null,
    },
  ],
  "maths:6": [
    // Arithmétique
    {
      id: "brevet-ari-1",
      source_label: "TD — PGCD type Brevet",
      exercise_ref: "Fiche ciblée — PGCD & nombres premiers",
      file_url: "https://www.math93.com/gestclasse/classes/troisieme/td/td-pgcd.pdf",
      correction_url: null,
    },
    {
      id: "brevet-ari-2",
      source_label: "Révisions — Arithmétique (corrigé)",
      exercise_ref: "Fiche ciblée — Arithmétique (avec corrigé)",
      file_url: "https://sitetab3.ac-reims.fr/clg-nassau/-wp-/wp-content/uploads/revisions3_arithmetique-correction.pdf",
      correction_url: null,
    },
  ],
  "spc:1": [], // La Matière
  "spc:2": [], // Énergie & Forces
  "spc:3": [
    // Électricité
    {
      id: "brevet-elec-1",
      source_label: "Exercices — Loi d'Ohm (collège)",
      exercise_ref: "Fiche ciblée — Loi d'Ohm & résistance",
      file_url: "https://clg-as-felix.eta.ac-guyane.fr/IMG/pdf/exercices_sur_la_loi_d.pdf",
      correction_url: null,
    },
    {
      id: "brevet-elec-2",
      source_label: "DNB Sciences — Polynésie (partie électricité)",
      exercise_ref: "Extrait ciblé — Électricité (sujet Polynésie)",
      file_url: "https://www.education.pf/wp-content/uploads/2019/09/19PROSCPO1-Sciences.pdf",
      correction_url: null,
    },
  ],
  "spc:4": [], // Chimie & Réactions
  "spc:5": [], // SVT — Le Vivant
  "spc:6": [], // Mécanique & Gravité
};

export function getBrevetByChapter(subject, levelId) {
  return BREVET_BY_CHAPTER[`${subject}:${levelId}`] || [];
}