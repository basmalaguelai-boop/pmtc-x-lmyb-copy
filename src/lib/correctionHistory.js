import { base44 } from "@/api/base44Client";

// Historique des évaluations corrigées : la correction complète est conservée
// avec les pages de la copie (stockées privément). On ne garde aucun lien
// signé — il est redemandé au moment d'ouvrir une correction passée.

export async function saveCorrection({
  title,
  kind = "copie",
  evalType = "formative",
  difficulty = "moyen",
  subject = "",
  level = "",
  chapter = "",
  pageUris = [],
  sujetPages = 0,
  result,
}) {
  const questions = result?.questions || [];
  return base44.entities.EvalCorrection.create({
    title: title || `Correction — ${subject || "copie"}`,
    kind,
    eval_type: evalType === "sommative" ? "sommative" : "formative",
    difficulty: ["facile", "moyen", "difficile"].includes(difficulty) ? difficulty : "moyen",
    subject,
    level,
    chapter,
    pages: pageUris,
    sujet_pages: sujetPages,
    questions_count: questions.length,
    to_fix: questions.filter((q) => q.statut !== "juste").length,
    result,
    corrected_at: new Date().toISOString(),
  });
}

export async function listCorrections(limit = 20) {
  const page = await base44.entities.EvalCorrection.list({ sort: "-corrected_at", limit });
  return Array.isArray(page) ? page : page?.items || [];
}

export async function signCorrectionPages(uris = []) {
  const signed = await Promise.all(
    (uris || []).map(async (file_uri) => {
      const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 3600 }).catch(() => null);
      return s?.signed_url || s?.data?.signed_url || "";
    }),
  );
  return signed.filter(Boolean).map((url, i) => ({ url, page: i + 1 }));
}