// Profil d'apprentissage de l'élève.
// Deux niveaux volontairement séparés :
//   • ce que le tuteur peut PROUVER — acquis par compétence, types d'erreurs,
//     niveau d'aide réellement utilisé, réussites autonomes ;
//   • ce qu'il ne fait que SUPPOSER — hypothèses déduites de ces preuves, que
//     l'élève peut confirmer ou corriger.
// Aucune caractéristique personnelle sensible n'est déduite : seules les
// réponses produites et l'aide utilisée entrent dans le calcul.

export const ERROR_LABELS = {
  calcul: "calcul (signe, opération, unité)",
  notion: "confusion entre deux notions",
  incomplet: "réponse incomplète",
  methode: "méthode (étape ou condition manquante)",
  consigne: "lecture de la consigne",
  aucune: "démarche absente",
};

export const HELP_LABELS = {
  0: "sans aide",
  1: "autre explication",
  2: "exemple guidé",
  3: "indice ciblé",
};

const str = (v) => (typeof v === "string" ? v.trim() : "");
const list = (v) => (Array.isArray(v) ? v : []);

const STATE_SUGGESTED_HELP = {
  a_travailler: 2,
  en_cours: 1,
  reussi_seul: 0,
  confirme: 0,
  non_evalue: 0,
};

export function activePreferences(observations = []) {
  return list(observations)
    .filter((o) => str(o?.kind) === "preference" && str(o?.status) !== "corrected" && str(o?.statement))
    .map((o) => ({ id: str(o.id), statement: str(o.statement) }));
}

/**
 * buildLearnerHistory — synthèse vérifiable du parcours de l'élève.
 * `suggested_help_level` est la valeur que la pédagogie consomme : elle dit à
 * quel niveau d'aide démarrer pour CETTE compétence, afin qu'une même question
 * ne reçoive pas la même aide selon l'historique.
 */
export function buildLearnerHistory({ skills = [], attempts = [], observations = [], today = new Date().toISOString().slice(0, 10) } = {}) {
  const errorCounts = {};
  const perSkillErrors = new Map();
  const recent = [];
  const attemptList = list(attempts);
  let helpSum = 0;
  let helpCount = 0;
  let autonomousCount = 0;
  let failureCount = 0;

  attemptList.forEach((a) => {
    const evaluation = str(a?.evaluation);
    const type = str(a?.error_type);
    const help = Number(a?.help_used);
    if (Number.isFinite(help)) {
      helpSum += Math.max(0, Math.min(3, help));
      helpCount += 1;
    }
    if (a?.autonomous === true) autonomousCount += 1;
    if (evaluation === "erronee" || evaluation === "inexploitable") failureCount += 1;
    if (type && type !== "aucune") {
      errorCounts[type] = (errorCounts[type] || 0) + 1;
      const key = str(a?.skill);
      if (key) {
        const cur = perSkillErrors.get(key) || {};
        cur[type] = (cur[type] || 0) + 1;
        perSkillErrors.set(key, cur);
      }
    }
    if (evaluation && recent.length < 6) {
      recent.push({
        skill: str(a?.skill),
        evaluation,
        error_type: type,
        help_used: Number.isFinite(help) ? Math.max(0, Math.min(3, help)) : 0,
        date: str(a?.created_date).slice(0, 10),
      });
    }
  });

  const dominant = Object.entries(errorCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const averageHelp = helpCount ? Math.round((helpSum / helpCount) * 10) / 10 : 0;

  const entries = list(skills)
    .map((s) => {
      const name = str(s?.skill);
      if (!name) return null;
      const state = str(s?.state) || "non_evalue";
      const autonomous = Number(s?.autonomous_success_count) || 0;
      const errs = perSkillErrors.get(name) || {};
      const top = Object.entries(errs).sort((a, b) => b[1] - a[1])[0] || null;
      // Une notion déjà réussie seule repart sans aide ; une notion fragile
      // démarre directement avec un appui, sans repasser par l'essai à vide.
      let suggested = STATE_SUGGESTED_HELP[state] ?? 0;
      if ((state === "reussi_seul" || state === "confirme") && autonomous >= 1) suggested = 0;
      if (state === "a_travailler" && top && top[1] >= 2) suggested = 3;
      return {
        skill: name,
        subject: str(s?.subject),
        state,
        autonomous_success_count: autonomous,
        recurring_error: str(s?.recurring_error),
        next_review: str(s?.next_review) || null,
        due: Boolean(s?.next_review && String(s.next_review) <= today),
        evidence_count: list(s?.evidence).length,
        dominant_error: top ? top[0] : "",
        dominant_error_count: top ? top[1] : 0,
        suggested_help_level: Math.max(0, Math.min(3, suggested)),
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (!a.next_review && !b.next_review) return 0;
      if (!a.next_review) return 1;
      if (!b.next_review) return -1;
      return a.next_review < b.next_review ? -1 : 1;
    });

  return {
    tracked_skills: entries.length,
    skills: entries,
    error_profile: {
      counts: errorCounts,
      dominant_error: dominant ? dominant[0] : "",
      dominant_error_count: dominant ? dominant[1] : 0,
    },
    help_profile: {
      attempts: attemptList.length,
      average_help_level: averageHelp,
      autonomous_successes: autonomousCount,
      failures: failureCount,
    },
    recent_attempts: recent,
    preferences: activePreferences(observations),
  };
}

/**
 * deriveAssumptions — ce que le tuteur suppose, à partir de preuves réelles.
 * Chaque supposition porte sa base : elle reste discutable par l'élève.
 */
export function deriveAssumptions(history) {
  const out = [];
  const errorProfile = history?.error_profile || {};
  const helpProfile = history?.help_profile || {};
  const skills = list(history?.skills);

  if (Number(errorProfile.dominant_error_count) >= 2 && ERROR_LABELS[errorProfile.dominant_error]) {
    out.push({
      key: `erreur:${errorProfile.dominant_error}`,
      statement: `Quand une réponse est fausse, c'est le plus souvent une erreur de ${ERROR_LABELS[errorProfile.dominant_error]}.`,
      basis: `${errorProfile.dominant_error_count} erreurs de ce type sur ${Number(helpProfile.attempts) || 0} réponses évaluées.`,
    });
  }

  if (Number(helpProfile.average_help_level) >= 2) {
    out.push({
      key: "aide:exemple_guide",
      statement: "Un exemple entièrement résolu t'aide davantage qu'une explication supplémentaire.",
      basis: `Niveau d'aide moyen ${helpProfile.average_help_level} sur ${Number(helpProfile.attempts) || 0} réponses.`,
    });
  } else if (Number(helpProfile.autonomous_successes) >= 2) {
    out.push({
      key: "aide:autonomie",
      statement: "Tu réussis le plus souvent seul quand la consigne est claire.",
      basis: `${helpProfile.autonomous_successes} réussites sans aide.`,
    });
  }

  const fragile = skills.filter((s) => s.state === "a_travailler")[0];
  if (fragile) {
    out.push({
      key: `fragile:${fragile.skill}`,
      statement: `« ${fragile.skill} » a encore besoin d'un travail guidé avant d'être considérée comme acquise.`,
      basis: fragile.recurring_error
        ? `Dernière difficulté observée : ${fragile.recurring_error.slice(0, 140)}.`
        : `${fragile.evidence_count} tentative(s) enregistrée(s) sur cette compétence.`,
    });
  }

  const solid = skills.find((s) => s.autonomous_success_count >= 2);
  if (solid) {
    out.push({
      key: `solide:${solid.skill}`,
      statement: `Tu réussis « ${solid.skill} » sans aide : on peut avancer plus vite dessus.`,
      basis: `${solid.autonomous_success_count} réussites autonomes enregistrées.`,
    });
  }

  return out.slice(0, 4);
}

/**
 * mergeAssumptions — une supposition corrigée par l'élève garde SA correction :
 * elle n'est jamais réécrite par le calcul, seulement affichée avec son statut.
 */
export function mergeAssumptions(derived = [], stored = []) {
  const byKey = new Map();
  list(stored)
    .filter((o) => str(o?.kind) === "assumption" && str(o?.key))
    .forEach((o) => byKey.set(str(o.key), o));
  const merged = list(derived).map((a) => {
    const saved = byKey.get(a.key);
    if (!saved) return { ...a, status: "active", student_note: "" };
    return {
      ...a,
      status: str(saved.status) || "active",
      student_note: str(saved.student_note),
    };
  });
  // Les suppositions enregistrées (confirmées ou corrigées) qui ne sont plus
  // recalculées restent attachées à l'élève : elles ne disparaissent pas d'une
  // séance à l'autre quand une compétence sort de la fenêtre observée.
  const known = new Set(merged.map((a) => str(a?.key)));
  byKey.forEach((saved, key) => {
    if (known.has(key)) return;
    merged.push({
      key,
      statement: str(saved?.statement),
      basis: str(saved?.basis),
      status: str(saved?.status) || "active",
      student_note: str(saved?.student_note),
    });
  });
  return merged;
}