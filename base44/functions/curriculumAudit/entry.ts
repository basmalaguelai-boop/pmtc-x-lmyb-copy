import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Contrôle automatique de la banque de quiz + quarantaine réversible.
// - lecture de TOUTE la banque (pagination complète)
// - détection : énoncé dégénéré, réponses identiques, index invalide,
//   langue incohérente (exercice dans une autre langue que la matière)
// - apply=true : statut "rejected" + motif + horodatage, aucun contenu supprimé

const ARABIC = /[\u0600-\u06FF]/;
const LABELS = new Set([
  "arabe", "espagnol", "anglais", "allemand", "francais", "mathematiques", "maths", "svt",
  "physique", "physique chimie", "philosophie", "ses", "histoire", "geographie",
  "histoire geographie", "python", "technologie", "science", "sciences", "math", "english",
  "spanish", "french", "social studies", "grand oral", "maths expertes",
  "maths complementaires", "enseignement scientifique", "theatre classique", "roman",
  "poesie", "argumentation", "grammaire", "vocabulaire", "algorithme", "algorithmique",
  "donnees", "programmation", "reseaux", "architecture", "economie", "sociologie",
  "science politique",
]);

const DETECTORS = {
  de: /\b(der|die|das|und|ist|nicht|werden|wird|eine|einen|mit|von|im|welche|was)\b/g,
  es: /\b(el|la|los|las|que|una|del|por|para|como|con|mas|es)\b/g,
  en: /\b(the|and|is|are|what|which|of|to|in|with|that|why)\b/g,
  fr: /\b(le|la|les|des|une|est|que|qui|pour|dans|avec|sur|par|quel)\b/g,
};

const EXPECTED_LANG = {
  Anglais: "en", English: "en", Espagnol: "es", Spanish: "es",
  Allemand: "de", Français: "fr", French: "fr", Arabe: "ar",
};

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0600-\u06FF ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function flagsFor(quiz, duplicates) {
  const flags = new Set();
  const expected = EXPECTED_LANG[quiz.subject] || null;

  for (const item of quiz.questions || []) {
    const text = normalize(item.question);
    const options = (item.options || []).map(normalize).filter(Boolean);

    if (!text || text.length < 12 || LABELS.has(text)) flags.add("enonce_degenere");
    if (options.length >= 2 && new Set(options).size === 1) flags.add("reponses_identiques");
    if (typeof item.correct_index !== "number" || item.correct_index < 0 || item.correct_index >= (item.options || []).length) {
      flags.add("index_invalide");
    }
    if (expected === "ar" && !ARABIC.test(item.question || "")) flags.add("langue_incoherente");
    if (expected && expected !== "ar") {
      const scores = Object.entries(DETECTORS)
        .map(([lang, re]) => [lang, (String(item.question || "").toLowerCase().match(re) || []).length])
        .sort((a, b) => b[1] - a[1]);
      if (scores[0][1] >= 3 && scores[0][0] !== expected) flags.add("langue_incoherente");
    }
    if ((duplicates.get(text) || 0) > 1) flags.add("doublon_question");
  }
  return [...flags];
}

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const apply = Boolean(body?.apply);

  const all = [];
  let cursor = null;
  for (let i = 0; i < 20; i++) {
    const page = await base44.asServiceRole.entities.Quiz.filter(
      {},
      { limit: 200, ...(cursor ? { cursor } : {}) }
    );
    all.push(...(page?.items || []));
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }

  const duplicates = new Map();
  for (const quiz of all) {
    for (const item of quiz.questions || []) {
      const key = normalize(item.question);
      if (key.length > 10) duplicates.set(key, (duplicates.get(key) || 0) + 1);
    }
  }

  const findings = [];
  const byFlag = {};
  let questionCount = 0;

  for (const quiz of all) {
    questionCount += (quiz.questions || []).length;
    const flags = flagsFor(quiz, duplicates);
    if (!flags.length) continue;
    flags.forEach((f) => (byFlag[f] = (byFlag[f] || 0) + 1));
    findings.push({
      id: quiz.id,
      title: quiz.title,
      subject: quiz.subject,
      level: quiz.level,
      chapter: quiz.chapter,
      flags,
    });
  }

  // Quarantaine : uniquement les défauts durs, jamais un simple doublon.
  const hard = findings.filter((f) => f.flags.some((flag) => flag !== "doublon_question"));

  if (apply && hard.length) {
    const now = new Date().toISOString();
    await base44.asServiceRole.entities.Quiz.bulkUpdate(
      hard.map((f) => ({
        id: f.id,
        status: "rejected",
        audit_flags: f.flags,
        quarantine_reason: `Contrôle automatique : ${f.flags.join(", ")}`,
        quarantined_at: now,
      }))
    );
  }

  const counts = {
    total: all.length,
    questions: questionCount,
    flagged: findings.length,
    hardFlags: hard.length,
    softDuplicates: findings.length - hard.length,
    byFlag,
  };

  await base44.asServiceRole.entities.ContentAudit.create({
    kind: "quiz",
    scope: "banque complète",
    counts,
    findings: findings.slice(0, 60),
    applied: apply,
    notes: apply ? "Quarantaine appliquée (contenus conservés, statut rejected)." : "Contrôle en lecture seule.",
  });

  return Response.json({
    ok: true,
    applied: apply,
    total: all.length,
    flaggedCount: findings.length,
    quarantinedCount: hard.length,
    counts,
    quarantined: apply ? hard.map((f) => f.id) : [],
  });
});