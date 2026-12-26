// Essay Studio — configuration des deux disciplines (Histoire-Géo, Anglais — Literature)
// et construction des prompts de génération (dissertation + plan + problématique).

export const DISCIPLINES = [
  {
    id: "hisgeo",
    label: "HisGeo",
    title: "Historical & Geopolitical Essay Studio",
    subtitle: "Repères chronologiques, jeux d'échelles et acteurs nommés.",
    accent: "#2563EB",
    language: "fr",
    essayLabel: "Composition",
    placeholder:
      "Dans quelle mesure l'occupation nazie de l'Europe (1939-1945) avait-elle pour but d'approvisionner l'Allemagne ?",
    dossier: {
      label: "HisGeo Dossier",
      text: "Repères chronologiques, jeux d'échelles et acteurs géopolitiques.",
    },
    samples: [
      "Dans quelle mesure l'occupation nazie de l'Europe (1939-1945) avait-elle pour but d'approvisionner l'Allemagne en ressources ?",
      "La mondialisation réduit-elle les inégalités de développement ?",
      "1945, un tournant dans l'histoire du monde ?",
    ],
  },
  {
    id: "english",
    label: "English ACL",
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

const FRENCH_PROMPT = (subject) => `Tu es professeur agrégé d'histoire-géographie en lycée. Un élève te donne ce sujet de composition :

« ${subject} »

Rédige une composition complète et rigoureuse (700 à 900 mots) :
- une introduction qui pose le contexte, formule la problématique et annonce le plan ;
- deux ou trois parties développées, chacune appuyée sur des repères datés précis, des acteurs nommés et des exemples concrets ;
- une conclusion qui répond nettement à la problématique.

Contraintes de forme : en français, sans markdown, sans titres, sans listes, sans emoji. Chaque paragraphe est une chaîne séparée (un paragraphe = une entrée du tableau).

Fournis aussi : un titre court, la problématique en une seule question, et le plan détaillé (2 ou 3 parties, chacune avec 2 ou 3 arguments, chaque argument accompagné de sa preuve ou de son exemple daté).`;

const ENGLISH_PROMPT = (subject) => `You are an experienced English literature teacher preparing a student for the French baccalauréat (LLCER / English).

Essay question: "${subject}"

Write a complete, well-argued literary essay (700 to 900 words):
- an introduction that sets the context, states the thesis and announces the plan;
- two or three developed body parts, each supported by short precise quotations, named literary devices and their effect on the reader;
- a conclusion that answers the question and opens on the wider meaning of the work.

Form: in English, no markdown, no headings, no bullet lists, no emoji. Each paragraph is a separate string in the array.

Also provide: a short title, the thesis / problematique in one sentence, and the detailed plan (2 or 3 parts, each with 2 or 3 arguments, each argument followed by its quotation or evidence).`;

export function buildEssayPrompt(discipline, subject) {
  return discipline.language === "en" ? ENGLISH_PROMPT(subject) : FRENCH_PROMPT(subject);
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