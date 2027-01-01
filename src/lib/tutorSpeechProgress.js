// Position de la voix du tuteur dans l'explication en cours (0 → 1), partagée
// avec les animations qui doivent suivre la parole au lieu de tourner seules.
// La page de séance l'écrit ; chaque animation la lit à son propre rythme, sans
// provoquer de rendu du canevas à chaque image.

export const speechProgress = { value: 0, turn: 0, text: "", pos: 0 };

// Nouveau tour de parole : le texte réellement prononcé est conservé pour que
// les animations puissent se caler sur ses phrases, pas sur une durée estimée.
export function beginSpeechTurn(text = "") {
  speechProgress.turn += 1;
  speechProgress.value = 0;
  speechProgress.pos = 0;
  speechProgress.text = typeof text === "string" ? text : "";
  return speechProgress.turn;
}

export function setSpeechProgress(p) {
  speechProgress.value = typeof p === "number" && Number.isFinite(p) ? p : 0;
}

// Position réelle dans le texte prononcé, en caractères.
export function setSpeechPosition(pos) {
  speechProgress.pos = typeof pos === "number" && Number.isFinite(pos) && pos >= 0 ? pos : 0;
}

export function currentSpeechTurn() {
  return speechProgress.turn;
}