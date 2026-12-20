// Export PDF d'une évaluation d'entraînement : le sujet (avec la place pour
// écrire) et son corrigé complet, composés comme une vraie feuille d'examen
// (voir evaluationDocument.js) puis imprimés en PDF par le navigateur.

import { printEvaluation } from "@/lib/evaluationDocument";

/**
 * buildEvaluationPdf — compose et imprime le PDF de l'évaluation.
 * @param {object} p
 * @param {object} p.evaluation évaluation générée (titre, questions, barème…)
 * @param {boolean} [p.includeSujet] inclure les énoncés
 * @param {boolean} [p.includeCorrige] inclure le corrigé
 * @param {string} [p.fileName] nom du fichier (sans extension)
 */
export async function buildEvaluationPdf({ evaluation, includeSujet = true, includeCorrige = true, fileName = "" }) {
  await printEvaluation({ evaluation, includeSujet, includeCorrige, fileName });
}