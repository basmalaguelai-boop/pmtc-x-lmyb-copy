import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { MATHS_TERMINALE, MATHS_EXPERTES } from "../../shared/curriculumProgramsMaths.ts";
import { PC_TERMINALE } from "../../shared/curriculumProgramsPC.ts";
import { SVT_TERMINALE, ES_TERMINALE, PHILO_TERMINALE } from "../../shared/curriculumProgramsAutres.ts";
import { PHILO_TERMINALE_2, HG_TERMINALE, LANGUES_TERMINALE, GRAND_ORAL } from "../../shared/curriculumProgramsTerminaleA.ts";
import {
  MATHS_COMPLEMENTAIRES,
  NSI_TERMINALE,
  SES_TERMINALE,
  SVT_TERMINALE_2,
  ES_TERMINALE_2,
  PC_TERMINALE_2,
} from "../../shared/curriculumProgramsTerminaleB.ts";
import {
  FRANCAIS_PREMIERE,
  HG_PREMIERE,
  MATHS_PREMIERE,
  PC_PREMIERE,
  SVT_PREMIERE,
  NSI_PREMIERE,
  SES_PREMIERE,
  EMC_PREMIERE,
  LANGUES_PREMIERE,
} from "../../shared/curriculumProgramsPremiere.ts";
import {
  MATHS_SECONDE,
  PC_SECONDE,
  SVT_SECONDE,
  FRANCAIS_SECONDE,
  HG_SECONDE,
  SES_SECONDE,
  SNT_SECONDE,
  EMC_SECONDE,
  LANGUES_SECONDE,
} from "../../shared/curriculumProgramsSeconde.ts";
import {
  COLLEGE_MATHS,
  COLLEGE_FRANCAIS,
  COLLEGE_HG,
  COLLEGE_SVT,
  COLLEGE_PC,
  COLLEGE_TECHNO,
  COLLEGE_EMC,
  COLLEGE_LANGUES,
} from "../../shared/curriculumProgramsCollege.ts";

// Matières du référentiel absentes de la base (SNT est une matière réelle de
// Seconde, distincte de la spécialité NSI).
const SUBJECTS_TO_ENSURE = [
  {
    code: "FR_SNT",
    system: "FR",
    label: "Sciences numériques et technologie",
    category: "tronc_commun",
    grades: ["FR_2NDE"],
    verification_status: "structure_validee",
    active: true,
  },
];

// Recoupements hérités : le chapitre source est archivé (jamais supprimé) et son
// code devient un alias du chapitre cible. La correspondance est journalisée.
const MERGE_BY_TITLE = [
  {
    subject: "FR_MATHS_EXPERTES",
    grade: "FR_TERM",
    title: "Divisibilité et congruences",
    into: "Arithmétique",
    reason: "Recoupement : divisibilité et congruences sont des sous-domaines de l'arithmétique.",
  },
  {
    subject: "FR_PC",
    grade: "FR_TERM",
    title: "Transferts thermiques",
    into: "Énergie interne et transferts thermiques",
    reason: "Doublon : les transferts thermiques sont déjà couverts par ce chapitre.",
  },
  {
    subject: "FR_PC",
    grade: "FR_TERM",
    title: "Cinématique du point",
    into: "Mouvement dans un champ uniforme",
    reason: "Recoupement : vecteurs position, vitesse et accélération sont traités dans ce chapitre.",
  },
];

// Programme de travail provisoire : le contenu est structuré à partir des
// programmes, mais n'est jamais déclaré conforme. publication_status reste
// « en_verification » tant qu'un administrateur n'a pas validé le chapitre.
const SOURCES = {
  FR_MATHS: {
    title: "Programme de spécialité de mathématiques de terminale générale",
    url: "https://www.education.gouv.fr/bo/19/Special8/MENE1921246A.htm",
    publisher: "Ministère de l'Éducation nationale (BO spécial n°8 du 25 juillet 2019)",
    published_at: "2019-07-25",
    in_force_from: "2020",
    document_consulted: true,
    consulted_scope: "Avis du BO (NOR MENE1921246A, arrêté du 19-7-2019) : entrée en vigueur fixée à la rentrée scolaire 2020. Annexe PDF non lue.",
  },
  FR_MATHS_EXPERTES: {
    title: "Programme de mathématiques expertes de terminale générale",
    url: "https://www.education.gouv.fr/bo/19/Special8/MENE1921246A.htm",
    publisher: "Ministère de l'Éducation nationale (BO spécial n°8 du 25 juillet 2019)",
    published_at: "2019-07-25",
    in_force_from: "2020",
    document_consulted: false,
  },
  FR_PC: {
    title: "Programme de spécialité de physique-chimie de terminale générale",
    url: "https://www.education.gouv.fr/bo/19/Special8/MENE1921252A.htm",
    publisher: "Ministère de l'Éducation nationale (BO spécial n°8)",
  },
  FR_SVT: {
    title: "Programme de spécialité de sciences de la vie et de la Terre de terminale générale",
    url: "https://eduscol.education.fr/591/les-programmes-de-svt",
    publisher: "Éduscol",
  },
  FR_ENS_SCI: {
    title: "Programme d'enseignement scientifique de terminale générale",
    url: "https://eduscol.education.fr/582/les-programmes-de-l-enseignement-scientifique",
    publisher: "Éduscol",
  },
  FR_PHILO: {
    title: "Programme de philosophie de terminale générale",
    url: "https://eduscol.education.fr/578/les-programmes-de-philosophie",
    publisher: "Éduscol",
  },
};

const CAPABILITY_BY_ACTIVITY = {
  campaign: "chapter_context",
  lab3d: "lab",
  speed: "mental_calc",
  vocab: "vocabulary",
  fillblanks: "vocabulary",
  match: "definitions",
  history: "verified_dates",
  geo: "geo_scope",
  arguments: "arguments",
  annales: "exam_subject",
};

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function buildPayload(ch) {
  const code = `${ch.subject}.${ch.grade}.${ch.slug}`;
  const capabilities = {};
  Object.entries(CAPABILITY_BY_ACTIVITY).forEach(([activity, flag]) => {
    if ((ch.activities || []).includes(activity)) capabilities[flag] = true;
  });
  const source = SOURCES[ch.subject];
  return {
    code,
    subject_code: ch.subject,
    grade_codes: [ch.grade],
    track: ch.track || (ch.subject === "FR_MATHS_EXPERTES" ? "specialite" : "specialite"),
    domain: ch.domain || null,
    title: ch.title,
    description: ch.description,
    objectives: ch.objectives || [],
    topics: (ch.notions || []).map(([slug, label]) => ({ code: `${code}#${slug}`, slug, label })),
    skills: (ch.skills || []).map(([slug, label, notion, difficulty, evaluation]) => ({
      code: `${code}#${slug}`,
      slug,
      label,
      notion: notion ? `${code}#${notion}` : null,
      difficulty: difficulty || "moyen",
      evaluation: evaluation || null,
      prerequisites: [],
    })),
    prerequisites: ch.prerequisites || [],
    methods: ch.methods || [],
    sources: source
      ? [
          {
            ...source,
            source_status: "url_identifiee",
            program_status: "non_mappe",
            school_year: "2026-2027",
            checked_at: new Date().toISOString(),
            warning:
              "URL identifiée ≠ programme vérifié. Vérifier qu'aucun texte postérieur ne remplace ce programme pour 2026-2027.",
          },
        ]
      : [],
    school_year: "2026-2027",
    validation_status: "a_verifier",
    publication_status: "en_verification",
    origin: "manuel",
    activity_keys: ch.activities || [],
    capabilities,
    // Seules les simulations réellement existantes (préfixes svt_, chim_, phys_)
    // sont acceptées : aucune valeur libre ne peut devenir un laboratoire.
    labo_component_id: /^(svt|chim|phys)_[a-z0-9_]+$/.test(ch.lab || "") ? ch.lab : null,
    ref_version: 1,
    notes: "Référentiel de travail PMTC : contenu pédagogique structuré, conformité officielle non vérifiée.",
  };
}

async function loadAllChapters(base44) {
  const all = [];
  let cursor = null;
  for (let i = 0; i < 8; i++) {
    const page = await base44.asServiceRole.entities.CurriculumChapter.filter(
      {},
      { limit: 200, ...(cursor ? { cursor } : {}) }
    );
    all.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body?.dry_run === true;

    const programs = [
      ...MATHS_TERMINALE,
      ...MATHS_EXPERTES,
      ...PC_TERMINALE,
      ...SVT_TERMINALE,
      ...ES_TERMINALE,
      ...PHILO_TERMINALE,
      ...PHILO_TERMINALE_2,
      ...HG_TERMINALE,
      ...LANGUES_TERMINALE,
      ...GRAND_ORAL,
      ...MATHS_COMPLEMENTAIRES,
      ...NSI_TERMINALE,
      ...SES_TERMINALE,
      ...SVT_TERMINALE_2,
      ...ES_TERMINALE_2,
      ...PC_TERMINALE_2,
      ...FRANCAIS_PREMIERE,
      ...HG_PREMIERE,
      ...MATHS_PREMIERE,
      ...PC_PREMIERE,
      ...SVT_PREMIERE,
      ...NSI_PREMIERE,
      ...SES_PREMIERE,
      ...EMC_PREMIERE,
      ...LANGUES_PREMIERE,
      ...MATHS_SECONDE,
      ...PC_SECONDE,
      ...SVT_SECONDE,
      ...FRANCAIS_SECONDE,
      ...HG_SECONDE,
      ...SES_SECONDE,
      ...SNT_SECONDE,
      ...EMC_SECONDE,
      ...LANGUES_SECONDE,
      ...COLLEGE_MATHS,
      ...COLLEGE_FRANCAIS,
      ...COLLEGE_HG,
      ...COLLEGE_SVT,
      ...COLLEGE_PC,
      ...COLLEGE_TECHNO,
      ...COLLEGE_EMC,
      ...COLLEGE_LANGUES,
    ];
    const existing = await loadAllChapters(base44);
    const byCode = new Map(existing.map((c) => [c.code, c]));
    const byTitle = new Map();
    existing.forEach((c) => {
      (c.grade_codes || []).forEach((g) => byTitle.set(`${c.subject_code}|${g}|${norm(c.title)}`, c));
    });

    const report = { created: 0, updated: 0, merged_by_title: 0, unchanged: 0, errors: [], codes: [] };
    const toCreate = [];
    const toUpdate = [];

    for (const ch of programs) {
      const payload = buildPayload(ch);
      const match = byCode.get(payload.code) || byTitle.get(`${payload.subject_code}|${payload.grade_codes[0]}|${norm(payload.title)}`);
      report.codes.push(payload.code);
      if (!match) {
        toCreate.push(payload);
        continue;
      }
      if (match.code !== payload.code) report.merged_by_title += 1;
      // On ne dégrade jamais un chapitre déjà validé ou publié par un administrateur.
      const keepStatus = ["verifie", "valide_admin", "publie", "archive"].includes(match.publication_status);
      toUpdate.push({
        id: match.id,
        data: { ...payload, code: match.code, ...(keepStatus ? { publication_status: match.publication_status } : {}) },
      });
    }

    report.versions = 0;
    report.subjects_created = 0;
    report.merges = [];
    const Chapter = base44.asServiceRole.entities.CurriculumChapter;
    const Version = base44.asServiceRole.entities.CurriculumChapterVersion;

    if (!dryRun) {
      // Matières manquantes (SNT) : créées une seule fois, jamais dupliquées.
      const subjects = await base44.asServiceRole.entities.CurriculumSubject.filter({}, { limit: 200 });
      const knownSubjects = new Set((subjects.items || []).map((s) => s.code));
      for (const s of SUBJECTS_TO_ENSURE) {
        if (knownSubjects.has(s.code)) continue;
        await base44.asServiceRole.entities.CurriculumSubject.create(s);
        report.subjects_created += 1;
      }

      if (toCreate.length) {
        await Chapter.bulkCreate(toCreate);
        report.created = toCreate.length;
      }

      // Versionnage : l'état précédent est archivé avant toute modification réelle.
      const prevById = new Map(existing.map((c) => [c.id, c]));
      const hashOf = (c) =>
        JSON.stringify([
          c.title,
          c.description,
          (c.topics || []).map((t) => t.label),
          (c.skills || []).map((s) => s.label),
          c.publication_status,
        ]);
      const existingVersions = [];
      let vCursor = null;
      for (let i = 0; i < 6; i += 1) {
        const page = await Version.filter({}, { limit: 200, ...(vCursor ? { cursor: vCursor } : {}) });
        existingVersions.push(...(page.items || []));
        if (!page.has_more || !page.next_cursor) break;
        vCursor = page.next_cursor;
      }
      const maxVersion = new Map();
      existingVersions.forEach((v) => {
        maxVersion.set(v.chapter_id, Math.max(maxVersion.get(v.chapter_id) || 0, Number(v.version) || 0));
      });
      const versionRows = [];
      for (const u of toUpdate) {
        const prev = prevById.get(u.id);
        if (!prev) continue;
        const before = hashOf(prev);
        if (before === hashOf(u.data)) continue;
        versionRows.push({
          chapter_id: prev.id,
          chapter_code: prev.code,
          version: (maxVersion.get(prev.id) || 0) + 1,
          action: "seeding",
          author_email: user.email,
          reason: "Mise à jour du référentiel (partie 2C)",
          snapshot: {
            title: prev.title,
            description: prev.description,
            objectives: prev.objectives || [],
            topics: prev.topics || [],
            skills: prev.skills || [],
            methods: prev.methods || [],
            prerequisites: prev.prerequisites || [],
            sources: prev.sources || [],
            publication_status: prev.publication_status,
            validation_status: prev.validation_status,
            notes: prev.notes,
          },
          notions_count: (prev.topics || []).length,
          skills_count: (prev.skills || []).length,
          content_hash: before,
        });
      }
      if (versionRows.length) {
        await Version.bulkCreate(versionRows).catch((e) => report.errors.push(`versions: ${e.message}`));
        report.versions = versionRows.length;
      }

      for (let i = 0; i < toUpdate.length; i += 6) {
        const batch = toUpdate.slice(i, i + 6);
        await Promise.allSettled(
          batch.map((u) =>
            Chapter.update(u.id, u.data).catch((e) => {
              report.errors.push(`${u.data.code}: ${e.message}`);
            })
          )
        );
        report.updated += batch.length;
      }

      // Recoupements hérités : archivage du chapitre source + alias sur la cible.
      const fresh = await loadAllChapters(base44);
      for (const m of MERGE_BY_TITLE) {
        const source = fresh.find(
          (c) => c.subject_code === m.subject && (c.grade_codes || []).includes(m.grade) && norm(c.title) === norm(m.title)
        );
        const target = fresh.find(
          (c) => c.subject_code === m.subject && (c.grade_codes || []).includes(m.grade) && norm(c.title) === norm(m.into)
        );
        if (!source || !target || source.id === target.id) continue;
        if (source.publication_status === "archive" && (target.legacy_keys || []).includes(source.code)) continue;
        const aliases = Array.from(new Set([...(target.legacy_keys || []), source.code]));
        await Chapter.update(target.id, { legacy_keys: aliases }).catch((e) => report.errors.push(`alias ${target.code}: ${e.message}`));
        await Chapter.update(source.id, {
          publication_status: "archive",
          notes: `Archivé : ${m.reason} Contenu conservé, code ${source.code} conservé comme alias de ${target.code}.`,
        }).catch((e) => report.errors.push(`archive ${source.code}: ${e.message}`));
        const linked = await base44.asServiceRole.entities.Quiz.filter({ chapter_code: source.code }, { limit: 100 });
        for (const q of linked.items || []) {
          await base44.asServiceRole.entities.Quiz.update(q.id, { chapter_code: target.code }).catch(() => null);
        }
        report.merges.push({ from: source.code, into: target.code, reason: m.reason, quizzes_moved: (linked.items || []).length });
      }
    } else {
      report.created = toCreate.length;
      report.updated = toUpdate.length;
    }

    const notions = programs.reduce((s, c) => s + (c.notions || []).length, 0);
    const skills = programs.reduce((s, c) => s + (c.skills || []).length, 0);
    return Response.json({
      ok: true,
      dry_run: dryRun,
      programs: programs.length,
      notions,
      skills,
      created: report.created,
      updated: report.updated,
      merged_by_title: report.merged_by_title,
      versions: report.versions,
      subjects_created: report.subjects_created,
      merges: report.merges,
      errors: report.errors.slice(0, 10),
      codes_count: report.codes.length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}