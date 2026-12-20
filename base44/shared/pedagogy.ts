// Échelle d'aide adaptative du Tuteur visuel.
// L'agent propose une évaluation de la réponse ; ce module décide, côté serveur,
// de l'état de l'élève et du niveau d'aide suivant. L'adaptation ne dépend donc
// pas du hasard du modèle : la décision est reproductible et vérifiable.

const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

// Signaux d'abandon : l'élève ne cherche plus, il faut changer de niveau.
const GIVE_UP = [
  /je (ne )?sais pas/,
  /aucune idee/,
  /j'en sais rien/,
  /je comprends (rien|pas)/,
  /j'ai rien compris/,
  /je bloque/,
  /je suis perdu/,
  /c'est trop dur/,
  /je n'y arrive pas/,
  /^[?.!…]*$/,
];

// Signaux d'hésitation : l'élève cherche mais n'est pas sûr.
const HESITATE = [
  /je crois/,
  /je pense/,
  /peut-etre/,
  /pas (sur|sure)/,
  /je dirais/,
  /il me semble/,
  /je sais plus/,
  /^euh/,
  /\?$/,
];

export const HELP_STEPS = {
  0: {
    action: "question_directe",
    label: "Question directe",
    instruction:
      "L'élève a compris : valide en une phrase, puis passe à UNE seule idée nouvelle et pose UNE question sans aide.",
  },
  1: {
    action: "autre_explication",
    label: "Autre explication",
    instruction:
      "Donne une AUTRE explication de la même notion (autre angle, mots plus simples, image concrète), jamais la précédente répétée à l'identique, puis repose une seule question de même difficulté.",
  },
  2: {
    action: "exemple_guide",
    label: "Exemple guidé",
    instruction:
      "Montre un exemple ANALOGUE entièrement résolu, raisonnement visible étape par étape, puis demande à l'élève de reproduire UNE seule étape.",
  },
  3: {
    action: "indice",
    label: "Indice ciblé",
    instruction:
      "Donne UN SEUL indice sur le point exact qui bloque, sans donner la réponse finale, puis repose la même question.",
  },
};

export const SIMPLER_STEP = {
  action: "exercice_plus_simple",
  label: "Exercice plus simple",
  instruction:
    "L'aide n'a pas suffi : découpe la tâche, réduis les données, ne garde qu'une micro-étape à faire, puis reconstruis progressivement.",
};

// ── Diagnostic d'erreur ──
// Une erreur n'est utile que si l'élève sait QUEL raisonnement corriger et
// POURQUOI il ne tient pas. Chaque type porte la nature de l'erreur, le point
// fautif à nommer et la nouvelle tentative à proposer — jamais la solution.
type ErrorTypeDef = { label: string; focus: string; why: string; retry: string };

export const ERROR_TYPES: Record<string, ErrorTypeDef> = {
  calcul: {
    label: "Erreur de calcul",
    focus: "l'opération fautive, pas la démarche",
    why: "la méthode est la bonne, seule une opération, un signe ou une unité est faux",
    retry: "faire refaire UNIQUEMENT ce calcul, sans reprendre tout l'exercice",
  },
  notion: {
    label: "Confusion de notion",
    focus: "les deux notions confondues et ce qui les distingue",
    why: "deux objets du cours ont été pris l'un pour l'autre : la règle appliquée n'est pas celle de la notion demandée",
    retry: "poser une question qui force la distinction entre les deux notions, puis revenir à l'exercice",
  },
  incomplet: {
    label: "Réponse incomplète",
    focus: "l'élément manquant : justification, conclusion, cas ou unité",
    why: "ce qui est écrit est juste mais insuffisant : sans cet élément, la réponse ne prouve pas la maîtrise",
    retry: "ne demander QUE l'élément manquant, en gardant ce qui est déjà juste",
  },
  methode: {
    label: "Erreur de méthode",
    focus: "l'étape où le raisonnement casse : condition, théorème, enchaînement",
    why: "l'enchaînement ne tient pas : une condition d'application manque ou une étape a été sautée",
    retry: "faire refaire cette seule étape, la règle ou la condition rappelée",
  },
  consigne: {
    label: "Lecture de la consigne",
    focus: "ce qui était réellement demandé",
    why: "la réponse traite autre chose que la question : la donnée utile ou le verbe de la consigne a été mal lu",
    retry: "faire reformuler la consigne avec ses mots, puis reposer la question",
  },
  aucune: {
    label: "Aucune démarche exploitable",
    focus: "le point de départ à rétablir",
    why: "il n'y a pas de raisonnement à corriger, il faut repartir d'une micro-étape faisable",
    retry: "proposer une seule micro-étape très simple, puis reconstruire",
  },
};

export const ERROR_TYPE_KEYS = Object.keys(ERROR_TYPES);

// Repli déterministe : si l'agent ne nomme pas le type, on le déduit de sa
// justification, puis de l'évaluation. Le diagnostic reste donc reproductible.
const ERROR_SIGNALS: Array<[string, RegExp]> = [
  ["calcul", /calcul|operation|arithmet|signe|unite|chiffre|resultat numerique|addition|multiplication|division|conversion/],
  ["notion", /confond|confusion|amalgam|deux notions|melange|prend .* pour/],
  ["incomplet", /incomplet|inacheve|s'arret|manque|pas termine|sans justification|sans conclusion|oublie un cas|juste mais/],
  ["consigne", /consigne|hors sujet|ne repond pas|autre question|mal lu/],
  ["methode", /methode|raisonnement|demarche|theoreme|condition|etape|enchainement/],
];

export function diagnoseError({ evaluation, error_type = "", justification = "" }) {
  const declared = String(error_type || "").trim().toLowerCase();
  const detail = String(justification || "").trim().slice(0, 200);
  let type = ERROR_TYPES[declared] ? declared : "";
  if (!type) {
    const hay = norm(detail);
    const found = ERROR_SIGNALS.find(([, re]) => re.test(hay));
    type = found
      ? found[0]
      : evaluation === "partielle"
        ? "incomplet"
        : evaluation === "inexploitable"
          ? "aucune"
          : "methode";
  }
  const def = ERROR_TYPES[type];
  const focus = detail || def.focus;
  return {
    error_type: type,
    label: def.label,
    focus,
    why: def.why,
    retry: def.retry,
    reveal_solution: false,
    instruction: `Retour d'erreur utile : nomme l'étape fautive (« ${focus} »), explique en une phrase POURQUOI elle ne tient pas (${def.why}), puis propose une nouvelle tentative — ${def.retry}. Ne donne jamais la solution complète.`,
  };
}

// État de l'élève déduit de ce qu'il PRODUIT (réponse + historique), jamais de
// ce qu'il déclare : « tu as compris ? » ne prouve rien.
export function detectStudentState({ evaluation, answer, previous = [] }) {
  const text = norm(answer);
  const givesUp = GIVE_UP.some((re) => re.test(text));
  const hesitates = HESITATE.some((re) => re.test(text));
  const lastEval = String(previous?.[0]?.evaluation || "");
  const failed = evaluation === "erronee" || evaluation === "inexploitable";
  const repeatedError = failed && (lastEval === "erronee" || lastEval === "inexploitable");

  if (evaluation === "inexploitable" || givesUp || repeatedError) {
    return { state: "bloque", repeated_error: repeatedError };
  }
  if (evaluation === "exacte" && !hesitates) {
    return { state: "comprend", repeated_error: false };
  }
  return { state: "hesite", repeated_error: false };
}

// Niveau suivant de l'échelle : 0 aucune aide, 1 autre explication,
// 2 exemple guidé, 3 indice, puis exercice plus simple.
export function nextHelpStep({ state, currentLevel = 0, repeatedError = false }) {
  const current = Math.max(0, Math.min(3, Number(currentLevel) || 0));

  if (state === "comprend") {
    return { level: 0, ...HELP_STEPS[0] };
  }
  if (state === "bloque") {
    if (current >= 3 || repeatedError) return { level: 1, ...SIMPLER_STEP };
    const level = Math.max(2, current + 1); // blocage : on va droit à l'exemple guidé
    return { level, ...HELP_STEPS[level] };
  }
  // hésitation : une marche à la fois
  if (current >= 3) return { level: 1, ...SIMPLER_STEP };
  const level = current + 1;
  return { level, ...HELP_STEPS[level] };
}

// Décision complète renvoyée à l'agent après chaque réponse d'élève.
export function buildPedagogy({ evaluation, answer, previous = [], currentLevel = 0, error_type = "", justification = "", history = null, skill = "" }) {
  const lastHelp = Math.max(0, Math.min(3, Number(previous?.[0]?.help_used) || 0));
  const level = Math.max(0, Math.min(3, Number(currentLevel) || 0), lastHelp);
  const { state, repeated_error } = detectStudentState({ evaluation, answer, previous });
  let next = nextHelpStep({ state, currentLevel: level, repeatedError: repeated_error });

  // Profil long : une même question ne reçoit pas la même aide selon le parcours.
  // Une compétence déjà fragile démarre directement à l'appui qui lui a servi ;
  // une compétence réussie seule repart sans aide.
  const known = history && Array.isArray(history.skills)
    ? history.skills.find((s) => String(s?.skill || "") === String(skill || ""))
    : null;
  const suggested = known ? Math.max(0, Math.min(3, Number(known.suggested_help_level) || 0)) : 0;
  const startLevel = Math.min(3, suggested);
  const history_note =
    state !== "comprend" && startLevel > next.level
      ? `Cette compétence a déjà demandé un appui (${HELP_STEPS[startLevel].label.toLowerCase()}) : commence directement à ce niveau, sans reprendre l'explication de départ.`
      : "";
  if (history_note) next = { level: startLevel, ...HELP_STEPS[startLevel] };

  // Réponse exacte : aucun diagnostic. Sinon : le raisonnement à corriger passe
  // AVANT l'aide, pour que l'élève sache d'abord ce qui ne tient pas.
  const diagnosis = evaluation === "exacte" ? null : diagnoseError({ evaluation, error_type, justification });

  return {
    student_state: state,
    repeated_error,
    help_level_used: level,
    next_help_level: next.level,
    next_action: next.action,
    next_action_label: next.label,
    error_diagnosis: diagnosis,
    history_note,
    instruction: [diagnosis ? diagnosis.instruction : "", next.instruction, history_note].filter(Boolean).join(" "),
  };
}