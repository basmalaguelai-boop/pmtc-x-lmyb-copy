import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

// Versionnage du référentiel : chaque modification d'un chapitre peut être
// archivée, comparée et restaurée. Une version validée n'est jamais écrasée :
// la restauration crée une nouvelle version au lieu de supprimer l'historique.

const SNAPSHOT_FIELDS = [
  "title",
  "description",
  "objectives",
  "topics",
  "skills",
  "methods",
  "prerequisites",
  "sources",
  "publication_status",
  "validation_status",
  "notes",
];

function snapshotOf(chapter) {
  const snap = {};
  SNAPSHOT_FIELDS.forEach((k) => {
    if (chapter[k] !== undefined) snap[k] = chapter[k];
  });
  return snap;
}

function hashOf(snap) {
  const raw = JSON.stringify(snap);
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) {
    h = (h * 31 + raw.charCodeAt(i)) % 2147483647;
  }
  return String(h);
}

async function nextVersion(base44, chapterId) {
  const existing = await base44.asServiceRole.entities.CurriculumChapterVersion.filter(
    { chapter_id: chapterId },
    { limit: 200 }
  );
  return (existing.items || []).reduce((max, v) => Math.max(max, Number(v.version) || 0), 0) + 1;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = body?.action || "list";
    const Chapter = base44.asServiceRole.entities.CurriculumChapter;
    const Version = base44.asServiceRole.entities.CurriculumChapterVersion;

    if (action === "list") {
      if (!body?.chapter_id) return Response.json({ error: "chapter_id requis" }, { status: 400 });
      const page = await Version.filter({ chapter_id: body.chapter_id }, { sort: "-created_date", limit: 100 });
      return Response.json({
        versions: (page.items || []).map((v) => ({
          id: v.id,
          version: v.version,
          action: v.action,
          author: v.author_email,
          reason: v.reason,
          created_date: v.created_date,
          notions: v.notions_count,
          skills: v.skills_count,
          status: v.snapshot?.publication_status || null,
        })),
      });
    }

    if (action === "save") {
      if (!body?.chapter_id) return Response.json({ error: "chapter_id requis" }, { status: 400 });
      const chapter = await Chapter.get(body.chapter_id);
      const snapshot = snapshotOf(chapter);
      const hash = hashOf(snapshot);
      const page = await Version.filter({ chapter_id: chapter.id }, { sort: "-created_date", limit: 1 });
      const last = (page.items || [])[0];
      if (last && last.content_hash === hash) {
        return Response.json({ ok: true, skipped: true, reason: "contenu identique" });
      }
      const created = await Version.create({
        chapter_id: chapter.id,
        chapter_code: chapter.code,
        version: await nextVersion(base44, chapter.id),
        action: body.action_type || "edition",
        author_email: user.email,
        reason: body.reason || null,
        snapshot,
        notions_count: (chapter.topics || []).length,
        skills_count: (chapter.skills || []).length,
        content_hash: hash,
      });
      return Response.json({ ok: true, version: created.version, id: created.id });
    }

    if (action === "compare") {
      if (!body?.version_a || !body?.version_b) {
        return Response.json({ error: "deux versions requises" }, { status: 400 });
      }
      const [a, b] = await Promise.all([Version.get(body.version_a), Version.get(body.version_b)]);
      const keys = ["title", "description", "publication_status", "validation_status", "objectives"];
      const fields = keys
        .map((k) => ({ field: k, from: a.snapshot?.[k] ?? null, to: b.snapshot?.[k] ?? null }))
        .filter((d) => JSON.stringify(d.from) !== JSON.stringify(d.to));
      const labelSet = (v, key) => new Set((v.snapshot?.[key] || []).map((x) => x.label || x));
      const aTopics = labelSet(a, "topics");
      const bTopics = labelSet(b, "topics");
      const aSkills = labelSet(a, "skills");
      const bSkills = labelSet(b, "skills");
      return Response.json({
        fields,
        notions: {
          added: [...bTopics].filter((x) => !aTopics.has(x)),
          removed: [...aTopics].filter((x) => !bTopics.has(x)),
        },
        skills: {
          added: [...bSkills].filter((x) => !aSkills.has(x)),
          removed: [...aSkills].filter((x) => !bSkills.has(x)),
        },
      });
    }

    if (action === "restore") {
      if (!body?.version_id) return Response.json({ error: "version_id requis" }, { status: 400 });
      const target = await Version.get(body.version_id);
      const chapter = await Chapter.get(target.chapter_id);
      // On archive l'état courant avant d'appliquer l'ancien : rien n'est perdu.
      await Version.create({
        chapter_id: chapter.id,
        chapter_code: chapter.code,
        version: await nextVersion(base44, chapter.id),
        action: "restauration",
        author_email: user.email,
        reason: `Avant restauration de la version ${target.version}`,
        snapshot: snapshotOf(chapter),
        notions_count: (chapter.topics || []).length,
        skills_count: (chapter.skills || []).length,
        content_hash: hashOf(snapshotOf(chapter)),
      });
      const restored = await Chapter.update(chapter.id, {
        ...target.snapshot,
        // Restaurer ne vaut jamais validation officielle.
        publication_status: ["valide_admin", "publie"].includes(target.snapshot?.publication_status)
          ? "en_verification"
          : target.snapshot?.publication_status,
      });
      return Response.json({ ok: true, code: restored.code, restored_from: target.version });
    }

    return Response.json({ error: "action inconnue" }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}