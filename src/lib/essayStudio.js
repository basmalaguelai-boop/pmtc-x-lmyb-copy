// Essay Studio — configuration des deux disciplines (Histoire-Géo, Anglais — Literature)
// et prompts de génération : dissertation, correction de la copie, tutorat.

export const DISCIPLINES = [
  {
    id: "hisgeo",
    label: "HisGeo",
    title: "Historical & Geopolitical Essay Studio",
    subtitle: "Repères chronologiques, jeux d'échelles et acteurs nommés.",
    accent: "#2563EB",
    language: "fr",
    // HisGeo se travaille en français ou en anglais selon la section de l'élève.
    languages: ["fr", "en"],
    essayLabel: "Composition",
    essayLabelEn: "Essay",
    placeholder:
      "Dans quelle mesure l'occupation nazie de l'Europe (1939-1945) avait-elle pour but d'approvisionner l'Allemagne ?",
    placeholderEn:
      "To what extent was the Nazi occupation of Europe (1939-1945) aimed at supplying Germany with resources?",
    dossier: {
      label: "HisGeo Dossier",
      text: "Repères chronologiques, jeux d'échelles et acteurs géopolitiques.",
    },
    samples: [
      "Dans quelle mesure l'occupation nazie de l'Europe (1939-1945) avait-elle pour but d'approvisionner l'Allemagne en ressources ?",
      "La mondialisation réduit-elle les inégalités de développement ?",
      "1945, un tournant dans l'histoire du monde ?",
    ],
    samplesEn: [
      "To what extent was the Nazi occupation of Europe (1939-1945) aimed at supplying Germany with resources?",
      "Does globalisation reduce development inequalities?",
      "1945: a turning point in world history?",
    ],
  },
  {
    id: "english",
    label: "English Literature",
    title: "English Literature Essay Studio",
    subtitle: "Close reading, clear thesis, textual evidence.",
    accent: "#0EA5E9",
    language: "en",
    essayLabel: "Essay",
    placeholder: "How far does « The Great Gatsby » criticise the American Dream?",
    dossier: {
      label: "English Dossier",
      text: "Thesis, quotations, literary devices and structure.",
    },
    samples: [
      "How far does « The Great Gatsby » criticise the American Dream?",
      "Discuss the role of the supernatural in « Macbeth ».",
      "In what ways does « Frankenstein » question the limits of knowledge?",
    ],
  },
];

export function getDiscipline(id) {
  return DISCIPLINES.find((d) => d.id === id) || DISCIPLINES[0];
}

export const ESSAY_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    problematique: { type: "string" },
    paragraphs: { type: "array", items: { type: "string" } },
    parts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          arguments: {
            type: "array",
            items: {
              type: "object",
              properties: {
                claim: { type: "string" },
                evidence: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
};

const FRENCH_PROMPT = (subject, strict) => `Tu es professeur agrégé d'histoire-géographie en lycée. Un élève te donne ce sujet de composition :

« ${subject} »

Rédige une composition complète et rigoureuse de 700 à 900 mots.

FORMAT IMPÉRATIF : le tableau "paragraphs" contient entre 5 et 7 paragraphes DISTINCTS, chacun de 90 à 150 mots (introduction, 2 ou 3 parties de 1 à 2 paragraphes, conclusion). N'écris jamais toute la réponse dans un seul paragraphe, n'utilise ni markdown, ni titres, ni listes, ni emoji.

Contenu attendu : une introduction qui pose le contexte, formule la problématique et annonce le plan ; des parties appuyées sur des repères datés précis, des acteurs nommés et des exemples concrets ; une conclusion qui répond nettement à la problématique.

Fournis aussi : un titre court, la problématique en une seule question, et le plan détaillé (2 ou 3 parties, chacune avec 2 ou 3 arguments, chaque argument accompagné de sa preuve ou de son exemple daté).${strict ? "\n\nATTENTION : la réponse précédente était trop courte. Développe réellement chaque paragraphe." : ""}`;

const ENGLISH_PROMPT = (subject, strict) => `You are an experienced English literature teacher preparing a student for the French baccalauréat (LLCER / English).

Essay question: "${subject}"

Write a complete, well-argued literary essay of 700 to 900 words.

MANDATORY FORMAT: the "paragraphs" array holds 5 to 7 DISTINCT paragraphs, each 90 to 150 words (introduction, two or three body parts of one or two paragraphs, conclusion). Never write the whole answer as a single paragraph. No markdown, no headings, no bullet lists, no emoji.

Expected content: an introduction that sets the context, states the thesis and announces the plan; body parts supported by short precise quotations, named literary devices and their effect on the reader; a conclusion that answers the question and opens on the wider meaning of the work.

Also provide: a short title, the thesis in one sentence, and the detailed plan (2 or 3 parts, each with 2 or 3 arguments, each argument followed by its quotation or evidence).${strict ? "\n\nWARNING: the previous answer was too short. Actually develop every paragraph." : ""}`;

const HISGEO_EN_PROMPT = (subject, strict) => `You are a history-geography teacher in the international section of a French lycée. A student gives you this essay question:

"${subject}"

Write a complete, rigorous essay of 700 to 900 words, in English.

MANDATORY FORMAT: the "paragraphs" array holds 5 to 7 DISTINCT paragraphs, each 90 to 150 words (introduction, two or three body parts of one or two paragraphs, conclusion). Never write the whole answer as a single paragraph. No markdown, no headings, no bullet lists, no emoji.

Expected content: an introduction that sets the context, states the question and announces the plan; body parts supported by precise dated landmarks, named actors and concrete examples; a conclusion that clearly answers the question.

Also provide: a short title, the question in one sentence, and the detailed plan (2 or 3 parts, each with 2 or 3 arguments, each argument followed by its evidence or dated example).${strict ? "\n\nWARNING: the previous answer was too short. Actually develop every paragraph." : ""}`;

// Langue de la copie : celle de la discipline, sauf choix explicite (HisGeo FR/EN).
export function essayLanguage(discipline, language) {
  return language || discipline.language;
}

export function buildEssayPrompt(discipline, subject, strict = false, language) {
  const lang = essayLanguage(discipline, language);
  if (lang === "fr") return FRENCH_PROMPT(subject, strict);
  return discipline.id === "hisgeo" ? HISGEO_EN_PROMPT(subject, strict) : ENGLISH_PROMPT(subject, strict);
}

export function essayWordCount(essay) {
  return (essay?.paragraphs || []).join(" ").split(/\s+/).filter(Boolean).length;
}

// Une copie d'un seul paragraphe ou trop courte n'est pas exploitable : on la régénère une fois.
export function isEssayTooShort(essay) {
  const paragraphs = essay?.paragraphs || [];
  return paragraphs.length < 3 || essayWordCount(essay) < 250;
}

export function essayToText(essay) {
  return (essay?.paragraphs || []).join("\n\n").slice(0, 6000);
}

export const GRADE_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number" },
    verdict: { type: "string" },
    criteria: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          score: { type: "number" },
          comment: { type: "string" },
        },
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
  },
};

export function buildGradePrompt(discipline, subject, essay, language) {
  const lang = essayLanguage(discipline, language);
  if (lang === "en" && discipline.id === "hisgeo") {
    return `You are a history-geography examiner in the international section of a French lycée. Question: "${subject}".

Essay to mark:
${essayToText(essay)}

Mark it out of 20. Assess five criteria (4 points each): thesis and introduction, structure and progression, precision of dates and examples, argumentation, expression. For each criterion give a mark out of 20 and one precise comment. Then give the overall mark out of 20, a one-sentence verdict, two strengths and two concrete improvements. Be specific and quote the essay. Answer in English.`;
  }
  return lang === "en"
    ? `You are an examiner marking a student's literature essay. Question: "${subject}".

Essay to mark:
${essayToText(essay)}

Mark it out of 20. Assess five criteria (4 points each): thesis and introduction, structure and progression, textual evidence and quotations, literary analysis, expression and accuracy. For each criterion give a mark out of 20 and one precise comment. Then give the overall mark out of 20, a one-sentence verdict, two strengths and two concrete improvements. Be specific and quote the essay. Answer in English.`
    : `Tu es correcteur d'histoire-géographie. Sujet : « ${subject} ».

Copie à corriger :
${essayToText(essay)}

Note la copie sur 20. Évalue cinq critères (4 points chacun) : problématique et introduction, structure et progression du plan, précision des repères et exemples, argumentation, expression. Pour chaque critère, donne une note sur 20 et un commentaire précis. Donne ensuite la note globale sur 20, un verdict en une phrase, deux points forts et deux axes d'amélioration concrets. Sois précis et appuie-toi sur la copie. Réponds en français.`;
}

export function buildTutorPrompt(discipline, subject, essay, question, language) {
  const isEnglish = essayLanguage(discipline, language) === "en";
  return isEnglish
    ? `You are the essay tutor of the studio. The student works on: "${subject}".
Here is their essay:
${essayToText(essay)}

Student's question: ${question}

Answer in 3 to 5 short sentences, in English, using the essay as evidence. If the essay misses something, say precisely what to add and where. No markdown.`
    : `Tu es le tuteur de l'Essay Studio. L'élève travaille sur : « ${subject} ».
Voici sa copie :
${essayToText(essay)}

Question de l'élève : ${question}

Réponds en 3 à 5 phrases courtes, en français, en t'appuyant sur la copie. Si la copie manque de quelque chose, dis précisément quoi ajouter et où. Pas de markdown.`;
}

// Repère les dates (1939-1945, 1942, XIXe siècle) et les noms propres /
// notions composées (Vichy France, Generalplan Ost) pour les surligner.
export function highlightSegments(text = "") {
  const pattern = new RegExp(
    [
      String.raw`\b(?:1[0-9]{3}|20[0-9]{2})(?:\s*[-–]\s*(?:1[0-9]{3}|20[0-9]{2}))?\b`,
      String.raw`\b(?:[IVX]{1,5})\s*(?:e|ème|e\.)?\s*siècle\b`,
      String.raw`\b[A-ZÀ-Ý][a-zà-ÿ'’-]+(?:\s+[A-ZÀ-Ý][a-zà-ÿ'’-]+)+\b`,
    ].join("|"),
    "g",
  );

  const segments = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index) });
    const value = match[0];
    segments.push({
      text: value,
      kind: /^[0-9]/.test(value) || /siècle/.test(value) ? "date" : "term",
    });
    last = match.index + value.length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments;
}