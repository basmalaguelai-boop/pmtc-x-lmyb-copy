import { base44 } from "@/api/base44Client";

// Contenu d'une partie : la source choisie (chapitre ou cours déposé) est
// mémorisée le temps de la session, puis transformée en défis par le serveur.

const KEY = "pmtc_game_session_";

export function stashGameSession(payload) {
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    sessionStorage.setItem(KEY + id, JSON.stringify(payload));
  } catch {
    /* stockage local indisponible : la partie repartira du hub */
  }
  return id;
}

export function readGameSession(id) {
  try {
    return JSON.parse(sessionStorage.getItem(KEY + id) || "null");
  } catch {
    return null;
  }
}

export async function requestChallenges(source) {
  const res = await base44.functions.invoke("gameGenerateChallenges", {
    subject: source?.subject || "",
    level: source?.level || "",
    chapter: source?.chapter || "",
    text: source?.text || "",
    file_uri: source?.file_uri || "",
    count: 10,
  });
  return res.data;
}