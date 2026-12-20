// Contenu pédagogique COMMUN (identique pour tous les élèves).
// Un contenu commun n'est généré qu'UNE fois : il est ensuite lu depuis la base
// et affiché instantanément au clic, sans nouvel appel IA.
// Les contenus personnels (tuteur, sessions, quiz d'une session) ne passent PAS ici.

import { base44 } from "@/api/base44Client";

const VERSION = "v1"; // incrémenter pour invalider tout le contenu préparé
const _memory = new Map(); // cache mémoire : 2e clic instantané dans la même page

export function buildSharedKey(parts) {
  return [VERSION, ...parts.map((p) => String(p ?? "").trim().toLowerCase())].join("::");
}

export async function readShared(key) {
  if (_memory.has(key)) return _memory.get(key);
  try {
    const page = await base44.entities.SharedContent.filter({ key }, { limit: 1 });
    const data = page?.items?.[0]?.data || null;
    if (data) _memory.set(key, data);
    return data;
  } catch {
    return null;
  }
}

export async function writeShared(key, kind, data, meta = {}) {
  if (!data) return;
  _memory.set(key, data);
  try {
    await base44.entities.SharedContent.create({
      key,
      kind,
      data,
      subject: meta.subject || "",
      level: meta.level || "",
      topic: meta.topic || "",
    });
  } catch {
    // Un autre élève a peut-être déjà enregistré ce contenu entre-temps.
  }
}

// Un contenu vide ne doit jamais être figé dans le stockage partagé.
function hasValue(data) {
  if (data === null || data === undefined) return false;
  if (Array.isArray(data)) return data.length > 0;
  if (typeof data === "object") return Object.values(data).some(hasValue);
  if (typeof data === "string") return data.trim().length > 1;
  return true;
}

// Lit le contenu préparé ; s'il n'existe pas encore, le génère une seule fois puis l'enregistre.
// Une génération en cours est partagée : la préparation à l'avance et l'écran qui
// l'affiche reçoivent le MÊME contenu, jamais deux versions différentes.
const _inflight = new Map();

export async function sharedOrGenerate({ key, kind, meta, generate }) {
  const prepared = await readShared(key);
  if (prepared) return prepared;
  if (_inflight.has(key)) return _inflight.get(key);
  const task = (async () => {
    const data = await generate();
    if (hasValue(data)) await writeShared(key, kind, data, meta);
    return data;
  })();
  _inflight.set(key, task);
  try {
    return await task;
  } finally {
    _inflight.delete(key);
  }
}