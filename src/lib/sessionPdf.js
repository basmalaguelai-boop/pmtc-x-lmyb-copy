import { computeTidyLayout, edgeGeometry } from "@/lib/mindmapLayout";
import { svgToPngDataUrl } from "@/lib/svgExport";
import { base44 } from "@/api/base44Client";

// Export PDF d'une séance de tutorat : une SYNTHÈSE pédagogique, pas une
// transcription. Le document est construit à partir de l'état de la séance
// (notions réellement travaillées, visuels, tentatives de l'élève), dessiné en
// vectoriel pour rester net, avec une page paysage dédiée à la carte mentale.

const MM = { A4: { w: 210, h: 297 }, LAND: { w: 297, h: 210 } };
const MX = 16; // marge horizontale (mm)
const MY = 16;
const FONT = "helvetica";

const clean = (s) => String(s || "")
  .replace(/\*\*/g, "")
  .replace(/[`#]/g, "")
  .replace(/\s+/g, " ")
  .trim();

const isChitChat = (s) => {
  const t = clean(s);
  if (!t) return true;
  return t.length < 4 || /^(oui|non|ok|d'accord|merci|bonjour|salut|continue)$/i.test(t);
};

function listOf(res) {
  return Array.isArray(res) ? res : res?.items || [];
}

// ── Rédaction : sauts de page propres, aucun titre orphelin, aucun texte coupé ──
function addPageOf(pdf, orientation = "portrait") {
  const land = orientation === "landscape";
  const w = land ? MM.LAND.w : MM.A4.w;
  const h = land ? MM.LAND.h : MM.A4.h;
  pdf.addPage([w, h], orientation);
  // Les formats varient (portrait/paysage) : on mémorise la taille de CHAQUE
  // page pour placer les pieds de page sans se tromper.
  pdf.__pageSizes = pdf.__pageSizes || [];
  pdf.__pageSizes.push({ w, h });
  return { w, h };
}

class Writer {
  // firstPage = true : on écrit sur la page déjà créée par jsPDF (aucune page blanche).
  constructor(pdf, orientation = "portrait", firstPage = false) {
    this.pdf = pdf;
    this.land = orientation === "landscape";
    this.pageW = this.land ? MM.LAND.w : MM.A4.w;
    this.pageH = this.land ? MM.LAND.h : MM.A4.h;
    if (firstPage) {
      pdf.__pageSizes = [{ w: this.pageW, h: this.pageH }];
    } else {
      addPageOf(pdf, orientation);
    }
    this.y = MY;
  }

  newPage() {
    addPageOf(this.pdf, this.land ? "landscape" : "portrait");
    this.y = MY;
  }

  ensure(h) {
    if (this.y + h > this.pageH - MY) this.newPage();
  }

  space(h = 4) { this.y += h; }

  title(text, size = 19) {
    this.ensure(size * 0.7);
    this.pdf.setFont(FONT, "bold");
    this.pdf.setFontSize(size);
    this.pdf.setTextColor(30, 25, 45);
    const lines = this.pdf.splitTextToSize(clean(text), this.pageW - 2 * MX);
    this.pdf.text(lines, MX, this.y + size * 0.32);
    this.y += lines.length * size * 0.42 + 2;
  }

  subtitle(text) {
    this.pdf.setFont(FONT, "normal");
    this.pdf.setFontSize(10.5);
    this.pdf.setTextColor(110, 100, 125);
    const lines = this.pdf.splitTextToSize(clean(text), this.pageW - 2 * MX);
    this.pdf.text(lines, MX, this.y + 3.4);
    this.y += lines.length * 4.4;
  }

  heading(text) {
    const h = 11;
    this.ensure(h + 12);
    this.space(3);
    this.pdf.setFont(FONT, "bold");
    this.pdf.setFontSize(12.5);
    this.pdf.setTextColor(70, 50, 120);
    this.pdf.text(clean(text), MX, this.y + 4.5);
    this.pdf.setDrawColor(200, 190, 225);
    this.pdf.setLineWidth(0.3);
    this.pdf.line(MX, this.y + 6.4, this.pageW - MX, this.y + 6.4);
    this.y += 10.5;
  }

  paragraph(text, { size = 10.2, bold = false, color = [45, 40, 60], indent = 0, keepWithNext = false } = {}) {
    const body = clean(text);
    if (!body) return;
    const width = this.pageW - 2 * MX - indent;
    this.pdf.setFont(FONT, bold ? "bold" : "normal");
    this.pdf.setFontSize(size);
    const lh = size * 0.52;
    const lines = this.pdf.splitTextToSize(body, width);
    const needed = lines.length * lh + 1.6;
    if (keepWithNext) this.ensure(needed + lh * 2);
    else this.ensure(needed);
    this.pdf.setTextColor(color[0], color[1], color[2]);
    lines.forEach((line, i) => {
      this.pdf.text(line, MX + indent, this.y + lh * (i + 0.8));
    });
    this.y += needed;
  }

  bullet(label, detail, { color = [70, 50, 120] } = {}) {
    const lab = clean(label);
    const det = clean(detail);
    const size = 10;
    const lh = size * 0.52;
    const labLines = this.pdf.splitTextToSize(lab, this.pageW - 2 * MX - 6);
    this.pdf.setFont(FONT, "bold");
    this.pdf.setFontSize(size);
    const detLines = det ? (this.pdf.setFont(FONT, "normal"), this.pdf.splitTextToSize(det, this.pageW - 2 * MX - 6)) : [];
    const needed = labLines.length * lh + detLines.length * lh + 2.4;
    this.ensure(needed);
    this.pdf.setFillColor(color[0], color[1], color[2]);
    this.pdf.circle(MX + 1.6, this.y + 1.6, 0.9, "F");
    this.pdf.setFont(FONT, "bold");
    this.pdf.setFontSize(size);
    this.pdf.setTextColor(color[0], color[1], color[2]);
    labLines.forEach((line, i) => this.pdf.text(line, MX + 5, this.y + lh * (i + 0.9)));
    this.y += labLines.length * lh;
    if (detLines.length) {
      this.pdf.setFont(FONT, "normal");
      this.pdf.setFontSize(size - 0.6);
      this.pdf.setTextColor(95, 90, 110);
      detLines.forEach((line, i) => this.pdf.text(line, MX + 5, this.y + lh * (i + 0.8)));
      this.y += detLines.length * lh;
    }
    this.y += 2;
  }

  image(dataUrl, w, h, caption) {
    const maxW = this.pageW - 2 * MX;
    const maxH = this.pageH - 2 * MY - 14;
    const ratio = Math.min(maxW / w, maxH / h, 1);
    const dw = w * ratio;
    const dh = h * ratio;
    this.ensure(dh + 8);
    this.pdf.addImage(dataUrl, "PNG", MX, this.y, dw, dh);
    this.y += dh + 2;
    if (caption) this.subtitle(caption);
    this.space(2);
  }
}

// ── Transcription lisible d'un bloc visuel (pour le PDF texte) ──
function describeBlock(block) {
  const p = block?.params || {};
  switch (block?.type) {
    case "variation_table":
    case "sign_table":
    case "delta":
      return `Polynôme a x² + b x + c avec a = ${p.a}, b = ${p.b}, c = ${p.c}.`;
    case "generic_table": {
      const cols = (p.colonnes || []).map(clean).join(" | ");
      const rows = (p.lignes || []).slice(0, 8).map((r) => (r || []).map(clean).join(" | ")).join("   ·   ");
      return [cols && `Colonnes : ${cols}`, rows && `Lignes : ${rows}`].filter(Boolean).join(" — ");
    }
    case "calc_steps":
      return (p.etapes || [])
        .map((e) => (typeof e === "string" ? clean(e) : [clean(e.texte), clean(e.formule)].filter(Boolean).join(" → ")))
        .slice(0, 8)
        .join(" ; ");
    case "generic_graph": {
      const axes = [p.axes?.x, p.axes?.y].filter(Boolean).map(clean).join(" / ");
      const series = (p.series || []).map((s) => `${clean(s.nom)} (${(s.points || []).length} points)`).join(", ");
      const unites = [p.unites?.x, p.unites?.y].filter(Boolean).map(clean).join(" / ");
      return [axes && `Axes : ${axes}`, unites && `Unités : ${unites}`, series && `Séries : ${series}`].filter(Boolean).join(" — ");
    }
    case "reaction_progress":
      return `Réactifs : ${(p.reactifs || []).join(" + ")} → produits : ${(p.produits || []).join(" + ")}.`;
    case "flow_diagram":
      return (p.elements || []).map((e) => clean(typeof e === "string" ? e : e.label)).join(" → ");
    case "experiment":
      return [clean(p.titre), (p.etiquettes || []).map((e) => clean(typeof e === "string" ? e : e.label)).join(", ")]
        .filter(Boolean)
        .join(" — ");
    case "circuit":
      return [clean(p.titre), (p.elements || []).map((e) => `${clean(e.label)} ${clean(e.valeur)}`).join(", ")]
        .filter(Boolean)
        .join(" — ");
    case "forces":
      return (p.forces || []).map((f) => `${clean(f.nom)} ${clean(f.valeur)}`).join(", ");
    case "probability_tree":
      return (p.branches || []).map((lvl) => (lvl || []).map((n) => clean(n.label)).join(" / ")).join(" → ");
    default:
      return "";
  }
}

// ── Carte mentale vectorielle : boîtes + liens, sans superposition ──
function drawMindmapPage(pdf, { nodes, edges, title, onlyIds = null }) {
  const subNodes = onlyIds ? nodes.filter((n) => onlyIds.has(n.id)) : nodes;
  const subEdges = (edges || []).filter((e) => subNodes.some((n) => n.id === e.source) && subNodes.some((n) => n.id === e.target));
  if (!subNodes.length) return false;

  const pageW = MM.LAND.w;
  const pageH = MM.LAND.h;
  const areaW = pageW - 2 * MX;
  const areaH = pageH - 2 * MY - 14;
  const HEAD = 10;

  // Largeur de boîte fixe ; hauteur déduite du texte réellement écrit.
  pdf.setFont(FONT, "normal");
  const boxW = 46;
  const labelSize = 7.5;
  const detailSize = 6;
  const rects = {};
  const prepared = new Map();
  for (const n of subNodes) {
    const label = clean(n.data?.label) || "•";
    const detail = clean(n.data?.description || "");
    pdf.setFontSize(labelSize);
    const labelLines = pdf.splitTextToSize(label, boxW - 4).slice(0, 4);
    pdf.setFontSize(detailSize);
    const detailLines = detail ? pdf.splitTextToSize(detail, boxW - 4).slice(0, 3) : [];
    const h = 3 + labelLines.length * 3 + (detailLines.length ? 1.4 + detailLines.length * 2.4 : 0) + 3;
    rects[n.id] = { w: boxW, h: Math.max(12, h) };
    prepared.set(n.id, { labelLines, detailLines });
  }

  // Écarts resserrés pour la page : les boîtes du PDF sont petites, la
  // disposition reste la même (deux côtés, aucune superposition).
  const { positions, bounds } = computeTidyLayout({
    nodes: subNodes,
    edges: subEdges,
    rects,
    gaps: { col: 26, sibling: 9, branch: 16 },
  });
  if (!positions.size) return false;

  const scale = Math.min(areaW / Math.max(1, bounds.width), areaH / Math.max(1, bounds.height), 1);
  const offX = MX;
  const offY = MY + HEAD;
  const X = (x) => offX + x * scale;
  const Y = (y) => offY + y * scale;

  addPageOf(pdf, "landscape");
  pdf.setFont(FONT, "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(70, 50, 120);
  pdf.text(clean(title), MX, MY + 3);
  pdf.setFont(FONT, "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(140, 130, 150);
  pdf.text(`${subNodes.length} nœuds · ${subEdges.length} liens`, pageW - MX, MY + 3, { align: "right" });

  // Liens d'abord (sous les boîtes), du bord droit du parent au bord gauche de l'enfant.
  pdf.setDrawColor(150, 130, 190);
  pdf.setLineWidth(0.25);
  for (const e of subEdges) {
    const p = positions.get(e.source);
    const c = positions.get(e.target);
    if (!p || !c) continue;
    const geom = edgeGeometry(p, rects[e.source], c, rects[e.target], "orthogonal");
    const x1 = X(geom.ax);
    const y1 = Y(geom.ay);
    const x2 = X(geom.bx);
    const y2 = Y(geom.by);
    if (geom.dir === "V") {
      const midY = (y1 + y2) / 2;
      pdf.line(x1, y1, x1, midY);
      pdf.line(x1, midY, x2, midY);
      pdf.line(x2, midY, x2, y2);
    } else {
      const midX = (x1 + x2) / 2;
      pdf.line(x1, y1, midX, y1);
      pdf.line(midX, y1, midX, y2);
      pdf.line(midX, y2, x2, y2);
    }
  }

  // Boîtes + texte, dans l'ordre de lecture.
  for (const n of subNodes) {
    const p = positions.get(n.id);
    if (!p) continue;
    const r = rects[n.id];
    const isTopic = (n.data?.type || "concept") === "topic";
    const x = X(p.x);
    const y = Y(p.y);
    const w = r.w * scale;
    const h = r.h * scale;
    pdf.setFillColor(isTopic ? 245 : 255, isTopic ? 238 : 255, isTopic ? 206 : 255);
    pdf.setDrawColor(isTopic ? 205 : 175, isTopic ? 175 : 160, isTopic ? 110 : 210);
    pdf.setLineWidth(isTopic ? 0.5 : 0.3);
    pdf.roundedRect(x, y, w, h, 1.6, 1.6, "FD");
    const { labelLines, detailLines } = prepared.get(n.id);
    pdf.setFont(FONT, "bold");
    pdf.setFontSize(Math.max(4.6, labelSize * scale));
    pdf.setTextColor(35, 30, 50);
    let ty = y + Math.max(2.6, 3 * scale);
    labelLines.forEach((line) => {
      pdf.text(line, x + w / 2, ty, { align: "center", maxWidth: w - 2 });
      ty += Math.max(2.2, 3 * scale);
    });
    if (detailLines.length) {
      pdf.setFont(FONT, "normal");
      pdf.setFontSize(Math.max(3.8, detailSize * scale));
      pdf.setTextColor(105, 98, 115);
      ty += Math.max(0.8, 1.2 * scale);
      detailLines.forEach((line) => {
        pdf.text(line, x + w / 2, ty, { align: "center", maxWidth: w - 2 });
        ty += Math.max(1.8, 2.4 * scale);
      });
    }
  }
  return true;
}

function statusLabel(status) {
  if (status === "explained") return "expliqué";
  if (status === "in_progress") return "en cours";
  return "à revoir";
}

/**
 * exportSessionPdf — construit et enregistre le PDF de révision d'une séance.
 * @param {object} p
 * @param {object} p.session séance (TutorSession : titre, messages, flow_nodes, flow_edges)
 * @param {object} [p.meta] métadonnées de séance visuelle (matière, chapitre, résumé…)
 */
export async function exportSessionPdf({ session, meta = null }) {
  const { jsPDF } = await import("jspdf");
  const nodes = (session?.flow_nodes || []).filter((n) => n?.data?.label);
  const edges = session?.flow_edges || [];

  // Métadonnées : on complète avec la séance visuelle liée si elle existe.
  let m = meta;
  if (!m && session?.id) {
    const vt = listOf(await base44.entities.VisualTutorSession.filter({ tutor_session_id: session.id }));
    m = vt[0] || null;
  }
  let attempts = [];
  if (m?.id) {
    attempts = listOf(await base44.entities.VisualTutorAttempt.filter({ session_id: m.id }, { sort: "-created_date", limit: 50 }));
  }

  // Les polices doivent être chargées et le rendu stabilisé avant toute capture.
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const subject = clean(m?.subject || "");
  const chapter = clean(m?.chapter || "");
  const level = clean(m?.level || "");
  const w = new Writer(pdf, "portrait", true);

  // ── 1. Titre + cadrage ──
  w.title(clean(session?.title) || "Séance de révision", 21);
  const subtitle = [subject, chapter && `Chapitre : ${chapter}`, level].filter(Boolean).join("  ·  ");
  if (subtitle) w.subtitle(subtitle);
  w.subtitle(`Synthèse de séance — ${new Date(session?.created_date || Date.now()).toLocaleDateString("fr-FR")}`);
  w.space(3);
  if (m?.objective) {
    w.heading("Objectif de la séance");
    w.paragraph(m.objective);
  }
  if (m?.summary) {
    w.heading("Ce qui a été travaillé");
    w.paragraph(m.summary);
  }

  // ── 2. Notions effectivement travaillées ──
  const notionNodes = nodes.filter((n) => !isChitChat(n.data?.label) && n.data?.label);
  if (notionNodes.length) {
    w.heading("Notions travaillées");
    notionNodes.forEach((n) => {
      const detail = clean(n.data?.description) || (n.data?.type === "topic" ? "Sujet de la séance." : "");
      w.bullet(`${clean(n.data?.label)}  (${statusLabel(n.data?.status)})`, detail);
    });
  }

  // ── 3. Méthodes, formules et données ──
  const withBlock = nodes.filter((n) => n.data?.block);
  if (withBlock.length) {
    w.heading("Méthodes, formules et données");
    withBlock.forEach((n) => {
      const desc = describeBlock(n.data.block);
      w.bullet(clean(n.data?.label) || "Repère", desc || "Représentation associée à cette branche.");
    });
  }

  // ── 4. Carte mentale — vue d'ensemble en paysage, puis détail par branche ──
  // Carte dense : l'aperçu ne montre que le centre et les branches principales
  // (texte lisible), puis chaque branche reçoit sa page détaillée.
  if (nodes.length) {
    const root = nodes.find((n) => (n.data?.type || "concept") === "topic") || nodes[0];
    const main = edges.filter((e) => e.source === root.id).map((e) => e.target);
    const sparse = nodes.length <= 12 || main.length === 0;

    if (sparse) {
      drawMindmapPage(pdf, { nodes, edges, title: "Carte mentale de la séance" });
    } else {
      const overview = new Set([root.id, ...main]);
      drawMindmapPage(pdf, {
        nodes,
        edges,
        title: "Carte mentale — vue d'ensemble (branches principales)",
        onlyIds: overview,
      });
      main.forEach((id) => {
        const ids = new Set([root.id, id]);
        let grew = true;
        while (grew) {
          grew = false;
          edges.forEach((e) => {
            if (ids.has(e.source) && !ids.has(e.target)) { ids.add(e.target); grew = true; }
          });
        }
        const label = clean(nodes.find((n) => n.id === id)?.data?.label) || "Branche";
        drawMindmapPage(pdf, { nodes, edges, title: `Carte mentale — branche « ${label} »`, onlyIds: ids });
      });
    }
  }

  // ── 5. Visuels de la séance (image vectorielle rendue à l'écran) ──
  const captions = [];
  for (const n of withBlock.slice(0, 8)) {
    const host = typeof document !== "undefined"
      ? document.querySelector(`[data-mm-block-node="${n.id}"] svg`)
      : null;
    if (!host) continue;
    try {
      const img = await svgToPngDataUrl(host, 2);
      if (img) captions.push({ img, caption: `${clean(n.data?.label)} — ${clean(n.data.block?.title || "")}`.trim() });
    } catch {
      /* capture impossible : le visuel reste décrit en texte plus haut */
    }
  }
  if (captions.length) {
    const portrait = new Writer(pdf);
    portrait.heading("Schémas et graphiques");
    for (const c of captions) {
      portrait.image(c.img.dataUrl, c.img.w, c.img.h, c.caption);
    }
  }

  // ── 6. Réussites, difficultés et corrections ──
  const done = attempts.filter((a) => a.evaluation === "exacte");
  const toFix = attempts.filter((a) => a.evaluation === "erronee" || a.evaluation === "partielle");
  if (done.length || toFix.length) {
    const w2 = new Writer(pdf);
    w2.heading("Ce qui est acquis");
    if (done.length) {
      done.slice(0, 12).forEach((a) => w2.bullet(a.question_text || a.skill || "Question", a.answer ? `Ta réponse : ${a.answer}` : ""));
    } else {
      w2.paragraph("Aucune réussite autonome enregistrée pendant cette séance.");
    }

    if (toFix.length) {
      w2.heading("Difficultés rencontrées et corrections");
      toFix.slice(0, 10).forEach((a) => {
        w2.bullet(a.question_text || "Question", `Ta réponse : ${a.answer || "(vide)"} — Correction : ${a.expected || a.justification || "voir avec le tuteur"}`);
      });
    }
  }

  // ── 7. À retenir ──
  const keyPoints = Array.isArray(m?.key_points) ? m.key_points.filter((k) => !isChitChat(k)) : [];
  const w3 = new Writer(pdf);
  w3.heading("À retenir");
  if (keyPoints.length) {
    keyPoints.slice(0, 10).forEach((k) => w3.bullet(k, ""));
  } else {
    notionNodes.slice(0, 6).forEach((n) => w3.bullet(clean(n.data?.label), clean(n.data?.description)));
  }
  if (m?.next_step) w3.paragraph(`Prochaine étape : ${m.next_step}`, { bold: true });

  // ── 8. Exercice de vérification, corrigé sur une page séparée ──
  const exercise = m?.pending_question?.text ? m.pending_question : null;
  if (exercise) {
    const w4 = new Writer(pdf);
    w4.heading("Exercice de vérification");
    w4.paragraph(exercise.text);
    w4.paragraph(
      "Énoncé repris de la question en attente à la fin de la séance. Le corrigé figure sur la page suivante.",
      { size: 9, color: [120, 110, 130] }
    );
    if (exercise.expected) {
      const w5 = new Writer(pdf);
      w5.heading("Corrigé");
      w5.paragraph(exercise.expected);
      w5.paragraph("Corrigé issu de la séance, à ne consulter qu'après avoir rédigé ta réponse.", {
        size: 9,
        color: [120, 110, 130],
      });
    }
  }

  // Pied de page : numérotation, avec la taille réelle de chaque page.
  const total = pdf.getNumberOfPages();
  const sizes = pdf.__pageSizes || [];
  for (let i = 1; i <= total; i += 1) {
    pdf.setPage(i);
    const s = sizes[i - 1] || { w: MM.A4.w, h: MM.A4.h };
    pdf.setFont(FONT, "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(150, 142, 160);
    pdf.text(`${i} / ${total}`, s.w - 12, s.h - 6, { align: "right" });
  }

  const safe = (clean(session?.title) || "revision").replace(/[^a-zA-Z0-9-_ ]/g, "").trim().replace(/\s+/g, "-");
  pdf.save(`${safe || "revision"}.pdf`);
}