// Point d'entrée unique du référentiel pédagogique canonique PMTC.
// (Le fichier historique src/lib/curriculum.js reste une source de contenus :
// il est consommé via gameCatalog, jamais dupliqué ici.)
export * from "./grades";
export * from "./subjects";
export * from "./tracks";
export * from "./activities";

/** Code de chapitre stable et unique : MATIÈRE.NIVEAU.slug */
export function chapterCode(subjectCode, gradeCode, slug) {
  const s = String(slug || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return [subjectCode || "NA", gradeCode || "NA", s || "chapitre"].join(".");
}