// Détecte si la question posée par le tuteur demande un vrai calcul
// (matière scientifique + opération/formule), pour proposer la calculatrice
// au bon moment — sans l'imposer sur une simple question de cours.

const SCIENTIFIC_SUBJECT = /math|physique|chimie|svt|scient|techno/i;

const CALC_SIGNAL =
  /(calcul\w*|combien|dériv\w*|primitive|intégral\w*|logarithme|\bln\b|\blog\b|exponentielle|racine|puissance|pourcent\w*|moyenne|écart[- ]type|résou\w*|équation|converti\w*|arrondi\w*|détermin\w*|\blimite\b|probabilit\w*|\baire\b|volume|masse|concentration|molaire|vitesse|\bforce\b|intensité|tension|résistance|densité|pression|énergie|fréquence|période|sinus|cosinus|tangente|développ\w*|factoris\w*|coefficient|matrice|dérivée)/i;

const OPERATION = /[0-9²³⁴]\s*[+\-*/^×÷]\s*[0-9x(]/i;
const NUMBERISH = /[0-9²³⁴√π]/;

export const isScientificSubject = (subject) => SCIENTIFIC_SUBJECT.test(String(subject || ""));

export function needsCalculator(text, subject) {
  if (!text || !isScientificSubject(subject)) return false;
  const t = String(text);
  if (OPERATION.test(t)) return true;
  return CALC_SIGNAL.test(t) && NUMBERISH.test(t);
}

export default needsCalculator;