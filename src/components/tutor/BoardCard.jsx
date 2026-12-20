import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Maximize2, Lightbulb } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import RichMathText from "@/components/tutor/RichMathText";
import SelectionMinibar from "@/components/tutor/SelectionMinibar";
import SciBlock from "@/components/tutor/blocks/SciBlock";
import BoardStepList from "@/components/tutor/BoardStepList";
import BoardSection from "@/components/tutor/BoardSection";
import { deriveSteps } from "@/lib/boardSteps";
import { Link } from "react-router-dom";
import { FORMULAS } from "@/lib/formulasData";

// ── Surligneurs feutre pastel (baby) — jaune, vert, rose ──
const HIGHLIGHTERS = [
  "bg-yellow-200/60",
  "bg-green-200/60",
  "bg-pink-200/60",
];

function hashIndex(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % HIGHLIGHTERS.length;
}

// Détecte une puce "Exemple" → bloc callout vert
function isExample(text) {
  return /^\s*(💡|ex[:\s]|exemple[:\s]|par exemple[:\s])/i.test(String(text));
}

// Détecte une puce contenant une formule (demi-équation, équation)
function isFormulaBullet(text) {
  return /[⇌=]|e⁻|e-|\bOx\b|\bRed\b/i.test(String(text));
}

// Détecte une équation chimique (rendu coloré spécifique) vs maths (KaTeX)
function isChemistry(expr) {
  return /\bOx\b|\bRed\b|e⁻|e-|⇌/.test(String(expr || ""));
}

// Colore les termes chimiques d'une équation en rose (Ox, n, e⁻, Red)
function colorizeEquation(expr) {
  if (!expr) return null;
  const parts = String(expr).split(/(\bOx\b|\bRed\b|\bn\b|e⁻|e-|→|⇌|\+)/g);
  return parts.map((p, i) => {
    if (p === "Ox")
      return <span key={i} className="font-bold" style={{ color: "#DB2777" }}>{p}</span>;
    if (p === "Red" || p === "n" || p === "e⁻" || p === "e-")
      return <span key={i} className="font-bold" style={{ color: "#E11D48" }}>{p}</span>;
    if (p === "→" || p === "⇌")
      return <span key={i} className="font-bold mx-1.5" style={{ color: "#7C3AED" }}>{p}</span>;
    if (p === "+")
      return <span key={i} className="mx-1" style={{ color: "#6B7280" }}>+</span>;
    return <span key={i}>{p}</span>;
  });
}

// Convertit un texte de fallback en pseudo-bullets synthétiques
function contentToBullets(content) {
  if (!content) return [];
  const lines = content.split(/\n+/).map(l => l.trim()).filter(Boolean);
  const bullets = [];
  for (const line of lines) {
    const clean = line.replace(/^[-*•]\s*/, "").replace(/^#+\s*/, "");
    if (clean.length > 150) {
      const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
      sentences.forEach(s => bullets.push(s.trim()));
    } else {
      bullets.push(clean);
    }
  }
  return bullets.map(b => ({ text: b }));
}

// Détecte et parse un tableau Markdown (| col1 | col2 | + séparateur |---|---|).
// Retourne { headers, rows } si la syntaxe est valide, sinon null.
function parseMarkdownTable(text) {
  const lines = String(text).split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  if (!lines.every((l) => l.includes("|"))) return null;
  // La 2ème ligne doit être le séparateur (|---|:---:|)
  const sep = lines[1];
  if (!/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(sep)) return null;
  const splitRow = (row) => {
    let r = row.trim();
    if (r.startsWith("|")) r = r.slice(1);
    if (r.endsWith("|")) r = r.slice(0, -1);
    return r.split("|").map((c) => c.trim());
  };
  const headers = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow).filter((r) => r.some((c) => c));
  if (!headers.length || !rows.length) return null;
  return { headers, rows };
}

// Trouve le premier ":" qui n'est PAS à l'intérieur d'une expression KaTeX ($...$ ou $$...$$).
// Évite de couper une formule mathématique qui contient un deux-points (ex: $f: A \to B$).
function findColonOutsideMath(text) {
  let inMath = false;
  let delim = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (!inMath) {
      if (ch === "$" && text[i + 1] === "$") { inMath = true; delim = "$$"; i++; continue; }
      if (ch === "$") { inMath = true; delim = "$"; continue; }
      if (ch === ":") return i;
    } else {
      if (delim === "$$" && ch === "$" && text[i + 1] === "$") { inMath = false; delim = ""; i++; continue; }
      if (delim === "$" && ch === "$") { inMath = false; delim = ""; continue; }
    }
  }
  return -1;
}

// Rendu d'un vrai tableau HTML à partir d'un tableau Markdown parsé (headers + rows).
function BoardTable({ table }) {
  return (
    <div className="overflow-x-auto rounded-xl shadow-md border border-purple-100 my-1">
      <table className="w-full border-collapse text-sm font-hand">
        <thead>
          <tr className="bg-[#8B5CF6] text-white font-semibold">
            {table.headers.map((h, hIdx) => (
              <th key={hIdx} className="text-left px-4 py-2 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr key={rIdx} style={{ background: rIdx % 2 === 0 ? "#FFFFFF" : "#F5F3FF" }}>
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-4 py-2 text-[#2A1F45] select-text cursor-text" style={{ borderTop: "1px solid #EDE9FE" }}>
                  <RichMathText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Rendu d'une puce : terme avant ":" surligné pastel (sans astérisques) + reste en RichMathText (Markdown + KaTeX).
// Le ":" de césure est détecté HORS des expressions mathématiques pour ne pas casser KaTeX.
function BulletLine({ text, index }) {
  const raw = String(text);
  const colonIdx = findColonOutsideMath(raw);
  const hasColon = colonIdx > 0 && colonIdx < 40;
  const term = hasColon ? raw.slice(0, colonIdx).replace(/\*\*/g, "").trim() : null;
  const rest = hasColon ? raw.slice(colonIdx) : raw;
  const hl = isFormulaBullet(raw) ? "bg-green-200/60" : HIGHLIGHTERS[hashIndex(raw + index)];

  return (
    <div className="flex items-start gap-2.5">
      <span className="text-[#7C3AED] font-bold mt-0.5 select-none">•</span>
      <div className="text-base font-chelsea font-medium leading-relaxed flex-1 select-text text-[#2A1F45] min-w-0 break-words">
        {term && (
          <mark className={`${hl} font-bold text-purple-950 rounded px-1 mr-0.5`}>
            <RichMathText text={term} />
          </mark>
        )}
        <RichMathText text={rest} />
      </div>
    </div>
  );
}

// Texte d'une puce, que l'IA renvoie une chaîne ou un objet { text }.
function bulletText(b) {
  if (typeof b === "string") return b;
  if (b && typeof b === "object") return String(b.text ?? b.label ?? "");
  return "";
}

// ── Normalisation d'une puce : UNE puce = UNE seule ligne « terme : explication » ──
//  • puce vide → ignorée ;
//  • numérotation de l'IA (« 1. », « 2) ») et tiret markdown en tête retirés :
//    la carte affiche déjà son propre « • », d'où le « 1. » répété à chaque puce ;
//  • retours à la ligne internes → espaces, pour que la description reste sur la
//    même ligne après le « : » (un tableau Markdown est conservé tel quel) ;
//  • « : » orphelin en fin de puce retiré.
function normalizeBulletText(raw) {
  const s = String(raw ?? "").replace(/\r/g, "").trim();
  if (!s) return "";
  if (parseMarkdownTable(s)) return s;
  return s
    .replace(/\s*\n+\s*/g, " ")
    .replace(/^\s*\d{1,2}\s*[.)\-–—]\s+/, "")
    .replace(/^\s*[-*•·]\s+/, "")
    .replace(/\s*[:：]\s*$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// Une chaîne de puces est découpée ligne par ligne ; une ligne qui se termine par
// « : » annonce sa description sur la ligne suivante → on les recolle en UNE puce.
function splitBulletLines(str) {
  const lines = String(str).split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const merged = [];
  for (const line of lines) {
    const prev = merged[merged.length - 1];
    if (prev && /[:：]$/.test(prev)) merged[merged.length - 1] = `${prev} ${line}`;
    else merged.push(line);
  }
  return merged;
}

// Puce qui recopie un tableau (lignes « | a | b | » ou tableau Markdown) :
// inutile quand la carte affiche déjà ce tableau dans son bloc.
function isTabularText(text) {
  const s = String(text || "");
  return parseMarkdownTable(s) !== null || /\|.*\|/.test(s);
}

export const BoardCard = ({ title, bullets = [], formula = null, content = null, block = null, progress = 1, onWordClick, onAnswer, isActive = false, isLoading = false, isPlaceholder = false }) => {
  // Une puce = une seule ligne, sans puce vide : la liste est normalisée puis purgée.
  const displayBullets = (() => {
    const source = typeof bullets === "string"
      ? splitBulletLines(bullets).map((t) => ({ text: t }))
      : Array.isArray(bullets) ? bullets : [];
    const list = source.length > 0 ? source : contentToBullets(content);
    return list
      .map((b) => ({ ...(b && typeof b === "object" ? b : {}), text: normalizeBulletText(bulletText(b)) }))
      .filter((b) => b.text)
      // Le bloc remplace les puces qui le recopient (jamais de doublon texte + tableau).
      .filter((b) => !(block && isTabularText(b.text)));
  })();
  const total = displayBullets.length;
  // ── Rendu par défaut de sécurité ──
  // TOUTES les puces s'affichent immédiatement, SAUF si l'audio joue activement
  // (progress strictement entre 0 et 1). Le masquage progressif ne s'active
  // QUE pendant la lecture vocale — jamais quand wbProgress est à 0 ou 1.
  const isStreaming = isActive && progress > 0 && progress < 1;
  const visibleCount = isStreaming ? Math.min(total, Math.ceil(progress * total)) : total;
  // Le « _ » n'est plus retiré du titre : il appartient aux indices LaTeX (u_n).
  const cleanTitle = String(title || "").replace(/\*\*/g, "").replace(/[#`]/g, "").trim();

  // Étapes nommées par le tuteur (« Données : », « Méthode : », « Conclusion : »…).
  // null quand aucune étape n'est reconnue : la carte garde sa présentation plate.
  const stepGroups = deriveSteps(displayBullets);
  // La carte mêle plusieurs natures de contenu : chacune reçoit son repère.
  const hasExtra = Boolean(block || formula?.expression);
  // Visuel agrandi : le bloc affiché s'ouvre en grand, sans changer la séance.
  const [zoomBlock, setZoomBlock] = useState(false);

  // Rendu d'une puce — partagé par la présentation plate et par les étapes.
  const renderBullet = (b, i) => {
    const txt = b.text;
    if (isExample(txt)) {
      return (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex items-start gap-2.5 p-3 rounded-xl"
          style={{ background: "#F0FDF4", border: "1px solid #10B981" }}
        >
          <span className="text-lg shrink-0">💡</span>
          <div className="text-base font-chelsea font-medium leading-relaxed flex-1 min-w-0 break-words text-[#065F46]">
            <RichMathText text={txt.replace(/^\s*(💡|ex[:\s]|exemple[:\s]|par exemple[:\s])/i, "")} />
          </div>
        </motion.div>
      );
    }
    // Tableau Markdown détecté → vrai tableau HTML structuré (headers + rows)
    const mdTable = parseMarkdownTable(txt);
    if (mdTable) {
      return (
        <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: "easeOut" }}>
          <BoardTable table={mdTable} />
        </motion.div>
      );
    }
    return (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <BulletLine text={txt} index={i} />
      </motion.div>
    );
  };

  // Placeholder discret — l'IA n'a pas encore rempli le tableau avec du contenu structuré
  if (isPlaceholder) {
    return (
      <SelectionMinibar onWordClick={onWordClick} className="w-full mb-6 overflow-visible scroll-mt-24">
        {cleanTitle && (
          <div className="w-full break-words mb-3">
            <h3 className="font-fredoka text-xl font-semibold leading-tight text-[#2A1F45] block w-full break-words">
              <RichMathText text={cleanTitle} />
            </h3>
            <div className="w-10 h-1 bg-yellow-300 rounded-full mt-1.5" />
          </div>
        )}
        <div className="flex items-center gap-2.5 py-4 px-3 rounded-xl bg-violet-50/50 border border-dashed border-violet-200">
          <span className="text-lg shrink-0">✍️</span>
          <p className="text-sm font-hand font-medium text-violet-400/80 italic">
            Georgie n'a pas encore rempli le tableau…
          </p>
        </div>
      </SelectionMinibar>
    );
  }

  return (
    <SelectionMinibar onWordClick={onWordClick} className="w-full mb-6 min-h-[100px] opacity-100 overflow-visible scroll-mt-24">
      {/* Titre — police ronde Fredoka, accent jaune court sous le titre */}
      {cleanTitle && (
        <div className="w-full break-words mb-3">
          <h3 className="font-fredoka text-xl font-semibold leading-tight text-[#2A1F45] block w-full break-words">
            <RichMathText text={cleanTitle} />
          </h3>
          <div className="w-10 h-1 bg-yellow-300 rounded-full mt-1.5" />
        </div>
      )}

      {/* Explication rédigée — repère affiché quand la carte mêle plusieurs natures */}
      {hasExtra && displayBullets.length > 0 && <BoardSection kind="explication" className="mb-2" />}

      {/* Bullet points — apparition progressive puce par puce (fade-in 300ms).
          Quand le tuteur nomme ses étapes (Données, Méthode, Application,
          Conclusion…), elles deviennent des blocs réductibles et cochables. */}
      <div className="space-y-2.5">
        {displayBullets.length === 0 && !formula?.expression && isLoading && (
          <div className="flex items-center gap-2 py-4 px-3 rounded-xl bg-violet-50/50 border border-dashed border-violet-200">
            <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
            <span className="text-sm font-hand font-medium text-violet-500">Georgie écrit…</span>
          </div>
        )}
        {stepGroups ? (
          <>
            {stepGroups.intro.length > 0 && (
              <AnimatePresence>{stepGroups.intro.slice(0, visibleCount).map(renderBullet)}</AnimatePresence>
            )}
            <BoardStepList steps={stepGroups.steps} visibleCount={visibleCount} renderBullet={renderBullet} onAsk={onAnswer} />
          </>
        ) : (
          <AnimatePresence>{displayBullets.slice(0, visibleCount).map(renderBullet)}</AnimatePresence>
        )}
      </div>

      {/* Bloc scientifique calculé (tableau, courbe, arbre, avancement…) — résultat produit par l'application */}
      {block && (
        <div className="mt-3.5 mb-1">
          <BoardSection kind="resultat" className="mb-1.5" />
          <SciBlock block={block} onAnswer={onAnswer} />

          {/* Actions propres au visuel affiché */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setZoomBlock(true)}
              className="flex items-center gap-1 rounded-xl border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-bold text-violet-700 transition hover:bg-violet-50"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Agrandir
            </button>
            {onAnswer && (
              <button
                onClick={() => onAnswer(`Donne-moi un exemple concret et chiffré sur « ${cleanTitle || "ce point"} ».`)}
                className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-50"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Un exemple
              </button>
            )}
          </div>

          <Dialog open={zoomBlock} onOpenChange={setZoomBlock}>
            <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto merci-scroll">
              <DialogTitle className="sr-only">Visuel agrandi</DialogTitle>
              <SciBlock block={block} />
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Formule — équation chimique colorée OU expression mathématique rendue en KaTeX */}
      {formula?.expression && visibleCount >= total && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mt-4 pt-3"
          style={{ borderTop: "2px dashed rgba(124,58,237,0.4)" }}
        >
          <BoardSection kind="formule" className="mb-1.5" />
          <div className="text-xl font-bold break-words leading-relaxed" style={{ color: "#1E3A8A" }}>
            {isChemistry(formula.expression)
              ? <span className="font-mono">{colorizeEquation(formula.expression)}</span>
              : <RichMathText text={formula.expression} />}
          </div>
          {formula?.id && FORMULAS.find((f) => f.id === formula.id) && (
            <Link to={`/formulas?focus=${formula.id}`} className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-violet-50 border-2 border-violet-200 text-violet-700 hover:bg-violet-100 transition">
              📐 Voir dans le répertoire ↗
            </Link>
          )}
          {formula.note && (
            <p className="text-sm font-hand font-medium text-violet-600 mt-1.5 break-words">
              <RichMathText text={formula.note} />
            </p>
          )}
          {formula.example && (
            <div className="text-sm font-hand font-medium mt-2 break-words p-2.5 rounded-xl flex items-start gap-2"
              style={{ background: "#F0FDF4", border: "1.5px solid #10B981", color: "#065F46" }}>
              <span className="shrink-0">💡</span>
              <RichMathText text={formula.example} />
            </div>
          )}
        </motion.div>
      )}
    </SelectionMinibar>
  );
};

export default BoardCard;