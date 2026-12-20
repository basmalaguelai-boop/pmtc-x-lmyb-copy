// Source de vérité du référentiel pédagogique : la BASE.
// Ce module charge les chapitres persistés (une fois), les expose aux écrans
// de façon synchrone, et notifie les composants quand un administrateur a
// modifié le référentiel. Aucune donnée pédagogique n'est dupliquée ici.
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const SUBJECT_EMOJI = {
  FR_MATHS: "🔢",
  FR_MATHS_EXPERTES: "♾️",
  FR_MATHS_COMPL: "📐",
  FR_PC: "⚗️",
  FR_SVT: "🧬",
  FR_HG: "📜",
  FR_FR: "📖",
  FR_PHILO: "💭",
  FR_ENS_SCI: "🔬",
  FR_ANGLAIS: "🇬🇧",
  FR_ESPAGNOL: "🇪🇸",
  FR_ALLEMAND: "🇩🇪",
  FR_ARABE: "🇸🇦",
  FR_NSI: "💻",
  FR_SES: "📊",
};

let snapshot = { chapters: [], loaded: false, version: 0 };
const listeners = new Set();
let started = false;
let indexCache = { version: -1, byKey: new Map() };

async function load() {
  const all = [];
  let cursor = null;
  for (let i = 0; i < 4; i++) {
    const page = await base44.entities.CurriculumChapter.filter({}, { limit: 200, ...(cursor ? { cursor } : {}) });
    all.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  snapshot = {
    chapters: all.filter((c) => c.publication_status !== "archive"),
    loaded: true,
    version: snapshot.version + 1,
  };
  listeners.forEach((l) => l());
}

export function ensureRegistry() {
  if (started) return;
  started = true;
  load().catch(() => {
    snapshot = { chapters: [], loaded: true, version: snapshot.version + 1 };
    listeners.forEach((l) => l());
  });
}

export function invalidateRegistry() {
  started = false;
  ensureRegistry();
}

export function getRegistry() {
  ensureRegistry();
  return snapshot;
}

// Abonnement : provoque le re-rendu des écrans quand le référentiel arrive ou change.
export function useCurriculumSnapshot() {
  const [, force] = useState(0);
  useEffect(() => {
    ensureRegistry();
    const listener = () => force((v) => v + 1);
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, []);
  return snapshot;
}

function buildIndex(chapters) {
  const map = new Map();
  chapters.forEach((c) => {
    (c.grade_codes || []).forEach((g) => {
      const key = `${c.subject_code}|${g}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    });
  });
  return map;
}

// Fusionne les chapitres du référentiel (base) avec les contenus existants :
// le chapitre fait foi, les contenus s'y rattachent. Un chapitre du référentiel
// sans contenu reste visible et annonce qu'il est en préparation.
export function attachRegistry(list, subjectCode, gradeCode) {
  const snap = getRegistry();
  if (!snap.loaded || !subjectCode || !gradeCode) return list;
  if (indexCache.version !== snap.version) {
    indexCache = { version: snap.version, byKey: buildIndex(snap.chapters) };
  }
  const dbList = indexCache.byKey.get(`${subjectCode}|${gradeCode}`) || [];
  if (!dbList.length) return list;

  const byCode = new Map(dbList.map((c) => [c.code, c]));
  const byTitle = new Map(dbList.map((c) => [norm(c.title), c]));
  const used = new Set();

  const enriched = list.map((ch) => {
    const db = byCode.get(ch.code) || byTitle.get(norm(ch.title));
    if (!db) return ch;
    used.add(db.code);
    return {
      ...ch,
      code: db.code,
      registry: db,
      notions: db.topics || [],
      skills: db.skills || [],
      publication_status: db.publication_status,
      validation_status: db.validation_status,
    };
  });

  const extras = dbList
    .filter((db) => !used.has(db.code))
    .map((db) => ({
      id: db.code,
      code: db.code,
      title: db.title,
      emoji: SUBJECT_EMOJI[db.subject_code] || "📘",
      subject_code: subjectCode,
      grade_code: gradeCode,
      topics: [],
      capabilities: db.capabilities || {},
      registry: db,
      registryOnly: true,
      notions: db.topics || [],
      skills: db.skills || [],
      publication_status: db.publication_status,
      validation_status: db.validation_status,
    }));

  return [...enriched, ...extras];
}