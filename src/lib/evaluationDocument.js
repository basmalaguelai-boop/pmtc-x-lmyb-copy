// Document d'évaluation type — vraie feuille d'examen composée en HTML et
// imprimée en PDF par le navigateur : notation mathématique rendue par KaTeX,
// en-tête d'examen (nom, classe, note), espace de rédaction et corrigé sur une
// page séparée. Le même document sert de sujet papier, de corrigé et de
// référence pour la correction de copie.

import katex from "katex";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g;
const MATH_FULL = new RegExp(`^(?:${MATH_SPLIT.source})$`);

function mathToHtml(segment) {
  let body = segment;
  let display = false;
  if (segment.startsWith("$$")) {
    display = true;
    body = segment.slice(2, -2);
  } else if (segment.startsWith("\\[")) {
    display = true;
    body = segment.slice(2, -2);
  } else if (segment.startsWith("\\(")) {
    body = segment.slice(2, -2);
  } else {
    body = segment.slice(1, -1);
  }
  try {
    const html = katex.renderToString(body.trim(), {
      displayMode: display,
      throwOnError: false,
      strict: false,
    });
    // KaTeX signale une formule invalide en rouge : on préfère le texte brut.
    if (html.includes("#cc0000")) return esc(segment.replace(/^\$+|\$+$/g, ""));
    return html;
  } catch {
    return esc(body);
  }
}

// Un modèle renvoie parfois « \n » déjà échappé dans le JSON : sans ce
// nettoyage, « \n1. » s'affiche littéralement (et rouge dans KaTeX).
const literalBreaks = (text) => String(text ?? "").replace(/\\n(?![A-Za-z])/g, "\n");

// Du LaTeX arrive parfois SANS les $ (u_{k+1}, 3^n, \frac{a}{b}) : affiché tel
// quel, il donne l'impression d'une écriture fausse. On encadre ces fragments
// avant de les rendre, mais seulement quand ils portent vraiment une commande,
// un exposant ou un indice.
const BARE_CMD = String.raw`\\[A-Za-z]+(?:\s*\{[^{}]*\})*`;
const BARE_TERM = String.raw`[A-Za-z0-9)\]}]+(?:\s*[\^_]\s*(?:\{[^{}]*\}|[A-Za-z0-9]+))+`;
const BARE_STRONG = String.raw`(?:${BARE_CMD}|${BARE_TERM})`;
const BARE_OP = String.raw`(?:\\leqslant|\\geqslant|\\times|\\cdot|\\infty|\\Rightarrow|→|⟶|[=<>≤≥+\-−×·÷*/])`;
const BARE_WEAK = String.raw`(?:\d+(?:[.,]\d+)?|(?<![A-Za-z0-9'’])[A-Za-z](?![A-Za-z0-9'’])|\(|\)|\[|\]|\{|\})`;
const BARE_RUN = new RegExp(`${BARE_STRONG}(?:\\s*(?:${BARE_STRONG}|${BARE_OP}|${BARE_WEAK}))*`, "g");

// Texte → HTML : math LaTeX rendue, **gras** conservé, paragraphes respectés.
function inline(text) {
  return literalBreaks(text)
    .split(MATH_SPLIT)
    .map((part) => {
      if (!part) return "";
      if (MATH_FULL.test(part)) return mathToHtml(part);
      return part
        // On n'encadre que les fragments que KaTeX sait réellement rendre :
        // sinon on garde le texte tel quel plutôt qu'un rouge d'erreur.
        .replace(BARE_RUN, (m) => (katex.renderToString(m, { throwOnError: false, strict: false }).includes("#cc0000") ? m : `$${m}$`))
        .split(MATH_SPLIT)
        .map((seg) => {
          if (!seg) return "";
          if (MATH_FULL.test(seg)) return mathToHtml(seg);
          return esc(seg)
            .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br/>");
        })
        .join("");
    })
    .join("");
}

function block(text) {
  return literalBreaks(text)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inline(p)}</p>`)
    .join("");
}

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

// Rendu réutilisable dans l'application (aperçu, mode interactif) : mêmes
// notations que le PDF, sans dupliquer la logique LaTeX.
export const typesetInline = (text) => inline(text);
export const typesetBlock = (text) => block(text);

const DEFAULT_CONSIGNES = [
  "Toutes les réponses doivent être justifiées : un résultat sans justification n'est pas compté.",
  "Soigne la rédaction, les notations et les unités.",
];

function answerLines(points) {
  const count = Math.min(14, Math.max(3, Math.round((Number(points) || 3) * 1.6)));
  return `<div class="lines">${Array.from({ length: count }).map(() => "<span></span>").join("")}</div>`;
}

const CSS = `
@page { size: A4; margin: 15mm 16mm 17mm; }
html, body { margin: 0; padding: 0; background: #ffffff; }
.evaldoc { color: #1B1725; font-family: Georgia, "Times New Roman", serif; font-size: 10.6pt; line-height: 1.55;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.evaldoc p { margin: 0 0 5pt; }
.evaldoc strong { font-weight: 700; }
.evaldoc h1 { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 17pt; line-height: 1.2; margin: 0; letter-spacing: -0.01em; }

.evaldoc .head { border-bottom: 1.4pt solid #2A1F45; padding-bottom: 7pt; margin-bottom: 10pt; }
.evaldoc .kicker { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 8.2pt; letter-spacing: 0.15em;
  text-transform: uppercase; color: #6B5B95; margin: 0 0 3pt; }
.evaldoc .meta { font-size: 9.2pt; color: #5B5566; margin: 4pt 0 0; }
.evaldoc .facts { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 9pt; font-weight: 700;
  color: #2A1F45; margin: 2pt 0 0; }

.evaldoc .idbar { display: flex; align-items: flex-end; gap: 16pt; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 9pt; color: #2A1F45; border: 0.8pt solid #D9D2E6; background: #FBF9FE; padding: 8pt 10pt; margin-bottom: 10pt; }
.evaldoc .idbar .field { display: flex; align-items: flex-end; gap: 4pt; flex: 1; }
.evaldoc .idbar .field.note { flex: 0 0 auto; }
.evaldoc .idbar .fill { flex: 1; border-bottom: 0.8pt solid #9C93AC; height: 11pt; min-width: 40pt; }

.evaldoc .consignes { font-size: 9.2pt; background: #F5F2FB; border-left: 2.2pt solid #A685E2; padding: 6pt 9pt; margin-bottom: 12pt; }
.evaldoc .consignes p { margin: 0 0 3pt; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 8.4pt;
  letter-spacing: 0.1em; text-transform: uppercase; color: #4A2C6D; font-weight: 700; }
.evaldoc .consignes ul { margin: 0; padding-left: 13pt; }
.evaldoc .consignes li { margin-bottom: 1.5pt; }

.evaldoc .ex, .evaldoc .co { break-inside: avoid; page-break-inside: avoid; padding: 9pt 0 8pt; border-top: 0.7pt solid #D9D2E6; }
.evaldoc .ex:first-of-type, .evaldoc .co:first-of-type { border-top: 0; }
.evaldoc .ex-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10pt; margin-bottom: 4pt; }
.evaldoc .ex-title { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700; font-size: 11pt; }
.evaldoc .ex-pts { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 8.6pt; color: #5B5566; white-space: nowrap; }
.evaldoc .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 3pt 16pt; margin: 5pt 0 2pt 12pt; }
.evaldoc .opt { display: flex; gap: 5pt; font-size: 10pt; }
.evaldoc .opt .lbl { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700; color: #4A2C6D; }
.evaldoc .lines span { display: block; border-bottom: 0.5pt dotted #B9B0C9; height: 16pt; }
.evaldoc .doc { border: 0.8pt solid #C9C0DB; background: #FBFAFE; padding: 7pt 9pt; margin: 5pt 0 3pt; break-inside: avoid; page-break-inside: avoid; }
.evaldoc .doc-kicker { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 7.8pt; letter-spacing: 0.12em;
  text-transform: uppercase; color: #6B5B95; margin: 0 0 3pt; }
.evaldoc .doc table { width: 100%; border-collapse: collapse; font-size: 9.4pt; }
.evaldoc .doc th, .evaldoc .doc td { border: 0.6pt solid #BFB6CF; padding: 2.5pt 5pt; text-align: left; vertical-align: top; }
.evaldoc .doc th { background: #F1EDF9; font-weight: 700; }
.evaldoc .doc-schema { display: flex; flex-wrap: wrap; gap: 8pt; margin: 5pt 0 2pt; }
.evaldoc .doc-box { width: 46pt; height: 30pt; border: 0.9pt dashed #9C93AC; display: flex; align-items: center;
  justify-content: center; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 8.6pt; color: #8A8299; }
.evaldoc .doc-legend { font-size: 9.2pt; margin: 3pt 0 0; }
.evaldoc .rappel { font-size: 9pt; color: #6B6478; font-style: italic; margin-bottom: 4pt; }
.evaldoc .res { font-weight: 700; margin-top: 4pt; }
.evaldoc .retenir { font-size: 9.2pt; background: #F2FAF5; border-left: 2.2pt solid #6BBF9A; padding: 5pt 8pt; margin-top: 5pt; }
.evaldoc .end { text-align: center; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 8.2pt;
  letter-spacing: 0.13em; text-transform: uppercase; color: #8A8299; margin-top: 14pt; }
.evaldoc .pagebreak { break-before: page; page-break-before: always; }
.evaldoc .katex-display { margin: 5pt 0; }
.evaldoc .katex { font-size: 1.04em; }
`;

// Le document de l'exercice, imprimé sous l'énoncé : tableau réel, texte à
// lire, ou schéma à compléter avec ses étiquettes à placer.
function documentBlock(doc) {
  if (!doc || !doc.type) return "";
  const titre = doc.titre
    ? inline(doc.titre)
    : doc.type === "schema"
      ? "Schéma à compléter"
      : "Document";
  const head = `<p class="doc-kicker">${titre}</p>`;

  if (doc.type === "tableau") {
    const entetes = Array.isArray(doc.entetes) ? doc.entetes : [];
    const lignes = Array.isArray(doc.lignes) ? doc.lignes : [];
    if (!entetes.length || !lignes.length) return "";
    return `<div class="doc">${head}<table><thead><tr>${entetes
      .map((h) => `<th>${inline(h)}</th>`)
      .join("")}</tr></thead><tbody>${lignes
      .map((r) => `<tr>${entetes.map((_, i) => `<td>${inline(r?.[i] || "")}</td>`).join("")}</tr>`)
      .join("")}</tbody></table></div>`;
  }

  if (doc.type === "schema") {
    const legende = Array.isArray(doc.legende) ? doc.legende.filter(Boolean) : [];
    if (!legende.length) return "";
    return `<div class="doc">${head}${doc.contenu ? `<p>${inline(doc.contenu)}</p>` : ""}
      <div class="doc-schema">${legende.map((_, i) => `<span class="doc-box">${i + 1}</span>`).join("")}</div>
      <p class="doc-legend"><strong>Étiquettes à placer :</strong> ${legende
        .map((l, i) => `${String.fromCharCode(97 + i)}) ${esc(l)}`)
        .join(" · ")}</p></div>`;
  }

  if (!doc.contenu) return "";
  return `<div class="doc">${head}${block(doc.contenu)}</div>`;
}

function exerciseBlock(q) {
  const pts = Number(q?.points) || 0;
  const options = Array.isArray(q?.choix) ? q.choix.filter(Boolean) : [];
  const opts = options.length
    ? `<div class="opts">${options
        .map((c, i) => `<div class="opt"><span class="lbl">${String.fromCharCode(97 + i)})</span><span>${inline(c)}</span></div>`)
        .join("")}</div>`
    : answerLines(pts);
  return `<section class="ex">
    <div class="ex-head">
      <span class="ex-title">Exercice ${q?.numero ?? ""}</span>
      <span class="ex-pts">${pts} point${pts > 1 ? "s" : ""}</span>
    </div>
    <div class="ex-body">${block(q?.enonce)}</div>
    ${documentBlock(q?.document)}
    ${opts}
  </section>`;
}

function corrigeBlock(q) {
  const pts = Number(q?.points) || 0;
  return `<section class="co">
    <div class="ex-head">
      <span class="ex-title">Exercice ${q?.numero ?? ""}</span>
      <span class="ex-pts">${pts} point${pts > 1 ? "s" : ""}</span>
    </div>
    <p class="rappel">${inline(q?.enonce)}</p>
    <div>${block(q?.corrige)}</div>
    ${q?.reponse ? `<p class="res">Résultat : ${inline(q.reponse)}</p>` : ""}
    ${q?.methode ? `<div class="retenir"><strong>À retenir.</strong> ${inline(q.methode)}</div>` : ""}
  </section>`;
}

export const buildEvaluationCss = () => CSS;

export function buildEvaluationHtml({ evaluation, includeSujet = true, includeCorrige = true }) {
  const questions = evaluation?.questions || [];
  const level = String(evaluation?.level || "").trim();
  // Le bandeau porte déjà « Évaluation d'entraînement » et la classe : on
  // nettoie le titre généré pour éviter les répétitions dans l'en-tête.
  const rawTitle = String(evaluation?.titre || "").replace(/\*\*/g, "").trim();
  const stripped = rawTitle
    .replace(/^[ÉE]valuation(?:\s+d[’']entra[îi]nement)?\s*(?:[-–—:]\s*)?/i, "")
    .replace(level ? new RegExp(`\\s*\\(\\s*${level.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\)\\s*$`, "i") : /$^/, "")
    .trim();
  const title = stripped || String(evaluation?.chapter || "").trim() || rawTitle || "Évaluation d'entraînement";
  const context = [evaluation?.level, evaluation?.subject, evaluation?.chapter].filter(Boolean).join(" · ");
  const facts = [
    plural(questions.length, "exercice", "exercices"),
    `barème ${evaluation?.bareme_total || 20} points`,
    `${evaluation?.duree_minutes || 30} min conseillées`,
  ].join(" · ");
  const consignes = (Array.isArray(evaluation?.consignes) ? evaluation.consignes : [])
    .map((c) => String(c || "").trim())
    .filter(Boolean)
    .slice(0, 4);
  const rules = consignes.length ? consignes : DEFAULT_CONSIGNES;

  const sujet = includeSujet
    ? `<header class="head">
        <p class="kicker">Évaluation d'entraînement</p>
        <h1>${esc(title)}</h1>
        ${context ? `<p class="meta">${esc(context)}</p>` : ""}
        <p class="facts">${esc(facts)}</p>
      </header>
      <div class="idbar">
        <div class="field"><span>Nom, prénom</span><span class="fill"></span></div>
        <div class="field"><span>Classe</span><span class="fill"></span></div>
        <div class="field note"><span>Note</span><span class="fill"></span><span>/ 20</span></div>
      </div>
      <div class="consignes">
        <p>Consignes</p>
        <ul>${rules.map((r) => `<li>${inline(r)}</li>`).join("")}</ul>
      </div>
      ${questions.map(exerciseBlock).join("")}
      <p class="end">Fin du sujet</p>`
    : "";

  const corrige = includeCorrige
    ? `<header class="head ${includeSujet ? "pagebreak" : ""}">
        <p class="kicker">Corrigé</p>
        <h1>${esc(title)}</h1>
        ${context ? `<p class="meta">${esc(context)}</p>` : ""}
        <p class="facts">${esc(facts)}</p>
      </header>
      ${questions.map(corrigeBlock).join("")}
      <p class="end">Fin du corrigé</p>`
    : "";

  return `<main class="evaldoc">${sujet}${corrige}</main>`;
}

const safeName = (s) =>
  String(s || "")
    .replace(/[^a-zA-Z0-9-_ ]/g, "")
    .trim()
    .replace(/\s+/g, "-") || "evaluation";

const STATUT_LABEL = {
  juste: "juste",
  faux: "faux",
  incomplet: "incomplet",
  absent: "non fait",
  illisible: "illisible",
  a_verifier: "à vérifier",
};

const ERREUR_LABEL = {
  notion: "erreur de notion",
  methode: "erreur de méthode",
  calcul: "erreur de calcul",
  justification: "justification absente",
  consigne: "consigne non respectée",
  orthographe: "orthographe",
};

function correctionBlock(q) {
  const statut = STATUT_LABEL[q?.statut] || "corrigé";
  const type = q?.type_erreur && q.type_erreur !== "aucune" ? ` · ${ERREUR_LABEL[q.type_erreur] || q.type_erreur}` : "";
  const details = (Array.isArray(q?.points) ? q.points : []).filter((p) => p?.ecrit || p?.juste);
  return `<section class="ex">
    <div class="ex-head">
      <span class="ex-title">Exercice ${q?.numero ?? ""} — ${esc(statut)}</span>
      <span class="ex-pts">${esc(type.replace(/^ · /, ""))}</span>
    </div>
    ${q?.enonce ? `<p class="rappel">${inline(q.enonce)}</p>` : ""}
    <div class="ex-body">
      ${q?.ce_qui_est_ecrit ? `<p><strong>Ce que j'ai écrit.</strong> ${inline(q.ce_qui_est_ecrit)}</p>` : `<p>Rien n'est écrit pour cet exercice.</p>`}
      ${q?.correction ? `<p class="res">Réponse attendue : ${inline(q.correction)}</p>` : ""}
      ${q?.explication ? `<div>${block(q.explication)}</div>` : ""}
      ${details
        .map(
          (p) =>
            `<p><strong>${inline(p.ecrit || "réponse vide")}</strong>${p.pourquoi ? ` — ${inline(p.pourquoi)}` : ""}${
              p.juste ? ` <em>Attendu : ${inline(p.juste)}</em>` : ""
            }</p>`,
        )
        .join("")}
    </div>
    ${q?.regle ? `<div class="retenir"><strong>À retenir.</strong> ${inline(q.regle)}</div>` : ""}
  </section>`;
}

/**
 * buildCorrectionHtml — la correction d'une copie, exercice par exercice, avec
 * ce que l'élève a écrit, la réponse attendue, l'analyse et la règle à retenir.
 */
export function buildCorrectionHtml({ result, subject = "", level = "", title = "" }) {
  const questions = result?.questions || [];
  const justes = questions.filter((q) => q.statut === "juste").length;
  const context = [subject === title ? "" : subject, level].filter(Boolean).join(" · ");
  const date = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const facts = [
    `${questions.length} exercice${questions.length > 1 ? "s" : ""}`,
    justes === 0
      ? "aucun exercice juste"
      : `${justes} exercice${justes > 1 ? "s" : ""} juste${justes > 1 ? "s" : ""}`,
    `${questions.length - justes} à revoir`,
    date,
  ].join(" · ");
  const bilan = result?.bilan || {};
  const limites = (result?.limites || []).filter(Boolean);

  return `<main class="evaldoc">
    <header class="head">
      <p class="kicker">Correction de ma copie</p>
      <h1>${esc(title || subject || "Ma copie")}</h1>
      ${context ? `<p class="meta">${esc(context)}</p>` : ""}
      <p class="facts">${esc(facts)}</p>
    </header>
    ${questions.map(correctionBlock).join("")}
    ${bilan.erreurs_recurrentes?.length ? `<div class="retenir"><strong>Erreurs récurrentes.</strong> ${inline(bilan.erreurs_recurrentes.join(" · "))}</div>` : ""}
    ${bilan.notions_a_revoir?.length ? `<div class="retenir"><strong>Notions à revoir.</strong> ${inline(bilan.notions_a_revoir.join(" · "))}</div>` : ""}
    ${limites.length ? `<div class="retenir"><strong>À revérifier.</strong> ${inline(limites.join(" · "))}</div>` : ""}
    <p class="end">Fin de la correction</p>
  </main>`;
}

/**
 * printHtmlDocument — imprime un document déjà composé : le navigateur produit
 * un vrai PDF (choisir « Enregistrer au format PDF »).
 */
export function printHtmlDocument(html, name = "document") {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
    document.body.appendChild(frame);

    const doc = frame.contentDocument;
    doc.open();
    doc.write(
      `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(name)}</title></head><body>${html}</body></html>`,
    );
    doc.close();

    // Les feuilles de style de l'application sont recopiées : KaTeX et ses
    // polices s'affichent exactement comme dans l'app.
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      doc.head.appendChild(node.cloneNode(true));
    });

    // Mise en page de la feuille (A4, marges, blocs insécables) ajoutée en
    // dernier pour primer sur les styles de l'application.
    const sheet = doc.createElement("style");
    sheet.textContent = CSS;
    doc.head.appendChild(sheet);

    const launch = () => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } finally {
        setTimeout(() => {
          frame.remove();
          resolve();
        }, 900);
      }
    };

    const fonts = doc.fonts?.ready;
    if (fonts?.then) fonts.then(() => setTimeout(launch, 150));
    else setTimeout(launch, 450);
  });
}

/** printEvaluation — le sujet et/ou son corrigé, composés puis imprimés. */
export function printEvaluation({ evaluation, includeSujet = true, includeCorrige = true, fileName = "" }) {
  const name = safeName(fileName || evaluation?.titre || "evaluation");
  return printHtmlDocument(buildEvaluationHtml({ evaluation, includeSujet, includeCorrige }), name);
}

/** printCorrection — la correction d'une copie, composée puis imprimée. */
export function printCorrection({ result, subject = "", level = "", title = "", fileName = "" }) {
  const name = safeName(fileName || `correction-${subject || "copie"}`);
  return printHtmlDocument(buildCorrectionHtml({ result, subject, level, title }), name);
}