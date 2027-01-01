// Position de la voix du tuteur dans l'explication en cours (0 → 1), partagée
// avec les animations qui doivent suivre la parole au lieu de tourner seules.
// La page de séance l'écrit ; chaque animation la lit à son propre rythme, sans
// provoquer de rendu du canevas à chaque image.

export const speechProgress = { value: 0, turn: 0 };

// Nouveau tour de parole : les animations déjà affichées ne suivent plus la
// nouvelle explication, seules celles créées pendant ce tour la suivent.
export function beginSpeechTurn() {
  speechProgress.turn += 1;
  speechProgress.value = 0;
  return speechProgress.turn;
}

export function setSpeechProgress(p) {
  speechProgress.value = typeof p === "number" && Number.isFinite(p) ? p : 0;
}

export function currentSpeechTurn() {
  return speechProgress.turn;
}