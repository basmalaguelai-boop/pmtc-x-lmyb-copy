// GeoMapStickerGame — jeu de cartographie interactive (Histoire-Géographie).
// VRAI fond de carte mondial vectoriel avec pays individuels (côtes réelles précises).
// Figurés ponctuels & flux : glisser-déposer. Figurés de surface (monde) : clic-pour-colorier.
// Figurés de surface (monde & France) : clic-pour-colorier. Multi-dépôt pour figurés globaux.
// Validation finale uniquement. Sémiologie graphique officielle.

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RefreshCw, Download, Loader2, MapPin, ArrowRight, Square, Repeat, Paintbrush } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { jsPDF } from "jspdf";
import QuizMascotFeedback from "@/components/gaming/QuizMascotFeedback";
import MnemonicCard from "@/components/gaming/MnemonicCard";
import WorldMap from "@/components/gaming/WorldMap";
import FranceMap from "@/components/gaming/FranceMap";
import worldData from "@/data/worldCountries.json";
import franceData from "@/data/franceRegions.json";

const HEX_PATH = "M50,6 L86,26 L86,74 L50,94 L14,74 L14,26 Z";
const LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "Terminale" };
const COUNTRY_NAMES = Object.keys(worldData.countries);
const REGION_NAMES = Object.keys(franceData.regions);
const FRANCE_SCALE_Y = franceData.scaleY;
const FRANCE_VB_H = franceData.viewBoxH;

function detectScope(chapterTitle) {
  const t = (chapterTitle || "").toLowerCase();
  const FR = ["france", "français", "française", "l'hexagone", "hexagone", "territoire français", "métropoles françaises", "aménagement en france", "réseaux français", "régions françaises", "outre-mer"];
  if (FR.some(k => t.includes(k))) return "FRANCE";
  const MONDE = ["monde", "mondial", "mondialisation", "océan", "mers", "pôles", "puissance", "union européenne", "europe", "asie", "afrique", "amérique", "global", "planétaire", "méditerranée", "moyen-orient", "climat", "dével", "guerre", "révolution", "empire", "colonial", "nazi", "axe", "allié"];
  if (MONDE.some(k => t.includes(k))) return "MONDE";
  return "FRANCE";
}

function FigureSymbol({ fig }) {
  const c = fig.couleur || "#A685E2";
  if (fig.type === "surface") return <span className="inline-block w-4 h-4 rounded border border-black/20" style={{ background: c }} />;
  if (fig.type === "flux") return (<svg width="26" height="10" viewBox="0 0 26 10"><line x1="1" y1="5" x2="20" y2="5" stroke={c} strokeWidth="2.5" /><polygon points="20,1 26,5 20,9" fill={c} /></svg>);
  const shape = fig.forme || "rond";
  if (shape === "rond_vide") return <span className="inline-block w-4 h-4 rounded-full border-2" style={{ borderColor: c, background: "transparent" }} />;
  if (shape === "diamant") return <span className="inline-block w-3.5 h-3.5 rotate-45 border border-black/20" style={{ background: c }} />;
  if (shape === "triangle") return <span className="inline-block w-0 h-0" style={{ borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderBottom: `10px solid ${c}` }} />;
  return <span className="inline-block w-4 h-4 rounded-full border-2 border-black/30" style={{ background: c }} />;
}

function GhostIcon({ figuré }) {
  if (figuré._type === "ponctuel") return <span className="text-lg">{figuré.emoji || "📍"}</span>;
  if (figuré._type === "flux") return <ArrowRight className="w-4 h-4" style={{ color: figuré.couleur || "#A685E2" }} />;
  return null;
}

function exportCroquisPdf(model, score) {
  const doc = new jsPDF();
  doc.setFontSize(15); doc.setFont(undefined, "bold");
  doc.text(model?.titre_croquis || "Croquis de synthèse", 20, 20);
  doc.setFontSize(9); doc.setTextColor(120); doc.text("Croquis cartographique · PMTC", 20, 27); doc.setTextColor(0);
  let y = 40;
  (model?.axes || []).forEach((axis) => {
    doc.setFontSize(12); doc.setFont(undefined, "bold"); doc.setTextColor(40, 20, 80);
    doc.text(`${axis.numero}. ${axis.titre}`, 20, y); y += 7;
    doc.setFontSize(10); doc.setFont(undefined, "normal"); doc.setTextColor(50);
    (axis.figures || []).forEach((f) => { doc.text(`  • ${f.label}`, 22, y); y += 6; if (y > 280) { doc.addPage(); y = 20; } });
    y += 3;
  });
  if (score != null) { doc.setFontSize(11); doc.setFont(undefined, "bold"); doc.setTextColor(20, 120, 80); doc.text(`Score : ${score}`, 20, y); }
  doc.save("croquis_" + (model?.titre_croquis || "carte").replace(/\s+/g, "_") + ".pdf");
}

export default function GeoMapStickerGame({ chapter, level, onBack }) {
  const scope = detectScope(chapter?.title);
  const fullLevel = LEVEL_MAP[level] || level || "3ème";
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placed, setPlaced] = useState({});
  const [coloredCountries, setColoredCountries] = useState({});
  const [activeSurface, setActiveSurface] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [overDrop, setOverDrop] = useState(false);
  const [ghost, setGhost] = useState({ x: 0, y: 0 });
  const [showResult, setShowResult] = useState(false);
  const svgRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function gen() {
      try {
        const isMonde = scope === "MONDE";
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Tu es un professeur d'Histoire-Géographie expérimenté, auteur de croquis de synthèse conformes aux exigences du Brevet et du Bac.

NIVEAU SCOLAIRE : ${fullLevel}. ${["6ème", "5ème", "4ème", "3ème"].includes(fullLevel) ? "Niveau collège : 7-8 figurés au total." : "Niveau lycée : 10-12 figurés au total."}

FOND DE CARTE : ${isMonde
  ? "PLANISPHÈRE MONDIAL (projection équirectangulaire, coordonnées x/y 0-100). Amérique à l'ouest (x 8-30), Europe/Afrique au centre (x 44-58), Asie à l'est (x 56-86). Place les repères à l'échelle du MONDE."
  : "TERRITOIRE FRANÇAIS (régions métropolitaines, projection équirectangulaire). Coordonnées x/y 0-100. Paris ~ 51,27 ; Marseille ~ 69,76 ; Lille ~ 55,11 ; Lyon ~ 65,54 ; Bordeaux ~ 34,62 ; Strasbourg ~ 82,29 ; Nantes ~ 28,41 ; Toulouse ~ 45,73 ; Nice ~ 80,72 ; Brest ~ 11,31."}

Pour le chapitre "${chapter?.title}" (niveau ${fullLevel}), construis un CROQUIS DE SYNTHÈSE structuré en 2 ou 3 axes thématiques numérotés.

RÈGLES ABSOLUES :
- Vocabulaire GÉOGRAPHIQUE et HISTORIQUE professionnel et académique uniquement.
- Tous les textes en FRANÇAIS correct, caractères standards.
- Respecte la sémiologie graphique officielle.
- Détermine le STRICT NÉCESSAIRE de figurés.

${isMonde ? `
FIGURÉS DE SURFACE — MODE CLIC-POUR-COLORIER (FOND MONDIAL) :
Sur le fond mondial, les figurés de surface ne sont PAS des rectangles à glisser. L'élève clique sur les pays pour les colorier.
Fournis "expected_countries" : un tableau de noms de pays EXACTS parmi la liste officielle ci-dessous.
PAYS DISPONIBLES (utilise ces noms EXACTS) : ${COUNTRY_NAMES.join(", ")}

Exemple zone monde : { "id":"z1", "label":"Domination de l'Axe", "couleur":"#FCA5A5", "axe":1, "expected_countries":["Germany","Italy","Japan","Austria","Hungary","Poland"] }
` : `
FIGURÉS DE SURFACE — MODE CLIC-POUR-COLORIER (FOND FRANÇAIS) :
Sur le fond français, les figurés de surface ne sont PAS des rectangles à glisser. L'élève clique sur les RÉGIONS pour les colorier.
Fournis "expected_regions" : un tableau de noms de régions EXACTS parmi la liste officielle ci-dessous.
RÉGIONS DISPONIBLES (utilise ces noms EXACTS) : ${REGION_NAMES.join(", ")}

Exemple zone France : { "id":"z1", "label":"Diagonale du vide", "couleur":"#FCA5A5", "axe":1, "expected_regions":["Bourgogne-Franche-Comté","Centre-Val de Loire","Auvergne-Rhône-Alpes"] }
`}

FIGURÉS GLOBAUX (MULTI-DÉPÔT) :
Pour les phénomènes mondiaux nécessitant plusieurs placements (flux commerciaux mondiaux, routes maritimes), marque le figuré avec "multi": true et fournis "expected_positions" (tableau de 2 à 4 positions).
N'utilise "multi": true QUE pour les figurés mondiaux/globaux (ponctuels et flux), JAMAIS pour les figurés de surface.

Réponds UNIQUEMENT en JSON :
{
  "titre_croquis": "titre académique",
  "axes": [ { "numero": 1, "titre": "...", "figures": [ { "type": "surface"|"flux"|"ponctuel", "label": "...", "forme": "...", "couleur": "#hex pastel" } ] } ],
  "zones": [ { "id":"z1", "label":"...", "couleur":"#FFB6C1", "axe":1, ${isMonde ? `"expected_countries":["Germany","France"]` : `"expected_regions":["Bretagne","Normandie"]`} } ],
  "flux": [ { "id":"f1", "label":"...", "x1":50,"y1":30,"x2":50,"y2":65, "couleur":"#FF0000", "axe":1, "multi": false, "expected_positions": [] } ],
  "symboles": [ { "id":"s1", "label":"Paris", "emoji":"📍", "x":50,"y":30, "axe":1, "figure":"métropole", "mnemonic":"...", "multi": false, "expected_positions": [] } ]
}`,
          response_json_schema: {
            type: "object", additionalProperties: true,
            properties: {
              titre_croquis: { type: "string" },
              axes: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                numero: { type: "number" }, titre: { type: "string" },
                figures: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                  type: { type: "string" }, label: { type: "string" }, forme: { type: "string" }, couleur: { type: "string" },
                } } },
              } } },
              zones: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                id: { type: "string" }, label: { type: "string" }, couleur: { type: "string" }, axe: { type: "number" },
                x: { type: "number" }, y: { type: "number" }, w: { type: "number" }, h: { type: "number" },
                expected_countries: { type: "array", items: { type: "string" } },
                expected_regions: { type: "array", items: { type: "string" } },
              } } },
              flux: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                id: { type: "string" }, label: { type: "string" }, x1: { type: "number" }, y1: { type: "number" },
                x2: { type: "number" }, y2: { type: "number" }, couleur: { type: "string" }, axe: { type: "number" },
                multi: { type: "boolean" }, expected_positions: { type: "array", items: { type: "object", additionalProperties: true } },
              } } },
              symboles: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                id: { type: "string" }, label: { type: "string" }, emoji: { type: "string" },
                x: { type: "number" }, y: { type: "number" }, axe: { type: "number" }, figure: { type: "string" }, mnemonic: { type: "string" },
                multi: { type: "boolean" }, expected_positions: { type: "array", items: { type: "object", additionalProperties: true } },
              } } },
            },
          },
        });
        if (!cancelled) { setModel(res); setLoading(false); }
      } catch { if (!cancelled) { setModel(null); setLoading(false); } }
    }
    gen();
    return () => { cancelled = true; };
  }, [chapter?.title, fullLevel, scope]);

  const isMonde = scope === "MONDE";

  const allFigurés = [
    ...(model?.symboles || []).map(s => {
      if (s.multi && s.expected_positions?.length)
        return { ...s, _type: "ponctuel", _multi: true, _expectedPositions: s.expected_positions.map(p => ({ x: p.x, y: p.y })) };
      return { ...s, _type: "ponctuel", _expectedX: s.x, _expectedY: s.y };
    }),
    ...(model?.flux || []).map(f => {
      if (f.multi && f.expected_positions?.length)
        return { ...f, _type: "flux", _multi: true, _expectedPositions: f.expected_positions.map(p => ({ x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2, x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2 })) };
      return { ...f, _type: "flux", _expectedX: (f.x1 + f.x2) / 2, _expectedY: (f.y1 + f.y2) / 2 };
    }),
    ...(model?.zones || []).map(z => {
      const expected = isMonde ? z.expected_countries : z.expected_regions;
      if (expected?.length)
        return { ...z, _type: "zone", _isClickToColor: true, _expectedCountries: expected };
      if (z.multi && z.expected_positions?.length)
        return { ...z, _type: "zone", _multi: true, _expectedPositions: z.expected_positions.map(p => ({ x: p.x + p.w / 2, y: p.y + p.h / 2, w: p.w, h: p.h })) };
      return { ...z, _type: "zone", _expectedX: z.x + z.w / 2, _expectedY: z.y + z.h / 2 };
    }),
  ];

  function getPlacedPositions(figuré) {
    const p = placed[figuré.id];
    if (!p) return [];
    return Array.isArray(p) ? p : [p];
  }
  function getNearestExpected(figuré, pos) {
    if (!figuré._multi) return null;
    let nearest = figuré._expectedPositions[0], minDist = Infinity;
    for (const exp of figuré._expectedPositions) {
      const d = (pos.x - exp.x) ** 2 + (pos.y - exp.y) ** 2;
      if (d < minDist) { minDist = d; nearest = exp; }
    }
    return nearest;
  }
  function isFiguréPlaced(f) {
    if (f._isClickToColor) return Object.values(coloredCountries).includes(f.id);
    return getPlacedPositions(f).length > 0;
  }

  function onFiguréPointerDown(e, figuré, instanceIdx = null) {
    if (showResult) return;
    e.preventDefault();
    setDragging({ figuré, instanceIdx });
    setGhost({ x: e.clientX, y: e.clientY });
  }

  useEffect(() => {
    if (!dragging) return;
    function move(e) {
      setGhost({ x: e.clientX, y: e.clientY });
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setOverDrop(x >= 0 && x <= 100 && y >= 0 && y <= 100);
      }
    }
    function up(e) {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
          const pos = { x: Math.max(3, Math.min(97, x)), y: Math.max(3, Math.min(97, y)) };
          const { figuré, instanceIdx } = dragging;
          if (figuré._multi) {
            if (instanceIdx !== null) setPlaced(prev => { const arr = [...(prev[figuré.id] || [])]; arr[instanceIdx] = pos; return { ...prev, [figuré.id]: arr }; });
            else setPlaced(prev => ({ ...prev, [figuré.id]: [...(prev[figuré.id] || []), pos] }));
          } else {
            setPlaced(prev => ({ ...prev, [figuré.id]: pos }));
          }
        }
      }
      setDragging(null); setOverDrop(false);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [dragging]);

  function handleCountryClick(countryName) {
    if (showResult || !activeSurface) return;
    const figuréId = activeSurface.id;
    setColoredCountries(prev => {
      if (prev[countryName] === figuréId) { const next = { ...prev }; delete next[countryName]; return next; }
      return { ...prev, [countryName]: figuréId };
    });
  }

  function scoreFor(figuré) {
    if (figuré._isClickToColor) {
      const expected = figuré._expectedCountries || [];
      const colored = Object.entries(coloredCountries).filter(([, id]) => id === figuré.id);
      const matched = colored.filter(([name]) => expected.includes(name)).length;
      return { correct: expected.length > 0 && matched >= Math.ceil(expected.length * 0.5), matched, total: expected.length };
    }
    const positions = getPlacedPositions(figuré);
    if (positions.length === 0) return null;
    if (figuré._multi) {
      const expected = figuré._expectedPositions || [];
      let matched = 0;
      for (const exp of expected) { for (const pos of positions) { if (Math.sqrt((pos.x - exp.x) ** 2 + (pos.y - exp.y) ** 2) < 16) { matched++; break; } } }
      return { correct: matched >= 1, matched, total: expected.length };
    }
    const p = positions[0];
    const dist = Math.sqrt((p.x - figuré._expectedX) ** 2 + (p.y - figuré._expectedY) ** 2);
    return { correct: dist < 14, dist };
  }

  const correctCount = allFigurés.filter(f => scoreFor(f)?.correct).length;
  const placedCount = allFigurés.filter(f => isFiguréPlaced(f)).length;
  const figuréColors = {};
  allFigurés.filter(f => f._type === "zone").forEach(f => { figuréColors[f.id] = f.couleur; });
  const allExpectedCountries = {};
  allFigurés.filter(f => f._isClickToColor).forEach(f => { (f._expectedCountries || []).forEach(name => { allExpectedCountries[name] = f.id; }); });

  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!model || allFigurés.length === 0) return (<div className="text-center py-8"><span className="text-4xl block mb-2">🗺️</span><p className="text-sm text-muted-foreground font-body">Croquis indisponible pour ce chapitre. Réessaie plus tard.</p></div>);

  const ponctuels = allFigurés.filter(f => f._type === "ponctuel");
  const fluxList = allFigurés.filter(f => f._type === "flux");
  const zonesList = allFigurés.filter(f => f._type === "zone");
  const hasMulti = allFigurés.some(f => f._multi);
  const clickToColorZones = zonesList.filter(f => f._isClickToColor);
  const dragZones = zonesList.filter(f => !f._isClickToColor);

  function renderFlux() {
    return fluxList.flatMap(f => getPlacedPositions(f).map((p, idx) => {
      if (dragging?.figuré?.id === f.id && dragging?.instanceIdx === idx) return null;
      const exp = f._multi ? getNearestExpected(f, p) : f;
      const x1e = exp?.x1 ?? f.x1, y1e = exp?.y1 ?? f.y1, x2e = exp?.x2 ?? f.x2, y2e = exp?.y2 ?? f.y2;
      const dx = x2e - x1e, dy = y2e - y1e, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx), halfLen = len / 2;
      const x1 = p.x - halfLen * Math.cos(ang), y1 = p.y - halfLen * Math.sin(ang);
      const x2 = p.x + halfLen * Math.cos(ang), y2 = p.y + halfLen * Math.sin(ang);
      const ah = 3.4;
      const p2x = x2 - ah * Math.cos(ang - 0.45), p2y = y2 - ah * Math.sin(ang - 0.45);
      const p3x = x2 - ah * Math.cos(ang + 0.45), p3y = y2 - ah * Math.sin(ang + 0.45);
      const sc = showResult ? scoreFor(f) : null;
      const color = showResult ? (sc?.correct ? "#10B981" : "#EF4444") : f.couleur;
      return (<g key={`${f.id}-${idx}`} onPointerDown={(e) => onFiguréPointerDown(e, f, idx)} style={{ cursor: showResult ? "default" : "grab" }} opacity="0.9">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.1" />
        <polygon points={`${x2},${y2} ${p2x},${p2y} ${p3x},${p3y}`} fill={color} />
        {showResult && <text x={p.x} y={p.y - 3} fontSize="2.4" textAnchor="middle" fill="#2A1F45" fontWeight="bold">{f.label}</text>}
      </g>);
    }));
  }

  function renderPonctuels() {
    return ponctuels.flatMap(f => getPlacedPositions(f).map((p, idx) => {
      if (dragging?.figuré?.id === f.id && dragging?.instanceIdx === idx) return null;
      const sc = showResult ? scoreFor(f) : null;
      const fill = showResult ? (sc?.correct ? "#10B981" : "#EF4444") : "#A685E2";
      return (<g key={`${f.id}-${idx}`} onPointerDown={(e) => onFiguréPointerDown(e, f, idx)} style={{ cursor: showResult ? "default" : "grab" }}>
        <circle cx={p.x} cy={p.y} r="3.2" fill="#fff" stroke={fill} strokeWidth="1.1" />
        <text x={p.x} y={p.y + 1.1} fontSize="3" textAnchor="middle" dominantBaseline="middle">{f.emoji}</text>
        {showResult && <text x={p.x} y={p.y + 6} fontSize="2.4" textAnchor="middle" fill="#2A1F45" fontWeight="bold">{f.label}</text>}
      </g>);
    }));
  }

  function renderExpected() {
    return showResult && allFigurés.flatMap(f => {
      if (f._isClickToColor) return [];
      if (f._multi) {
        return (f._expectedPositions || []).map((exp, i) => {
          if (f._type === "ponctuel") return <circle key={`exp-${f.id}-${i}`} cx={exp.x} cy={exp.y} r="3.2" fill="none" stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />;
          if (f._type === "flux") {
            const ah = 3.4, ang = Math.atan2(exp.y2 - exp.y1, exp.x2 - exp.x1);
            return (<g key={`exp-${f.id}-${i}`} opacity="0.6">
              <line x1={exp.x1} y1={exp.y1} x2={exp.x2} y2={exp.y2} stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />
            </g>);
          }
          if (f._type === "zone") return <rect key={`exp-${f.id}-${i}`} x={exp.x - exp.w / 2} y={exp.y - exp.h / 2} width={exp.w} height={exp.h} rx="2" fill="none" stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />;
          return null;
        });
      }
      if (f._type === "ponctuel") return [<circle key={`exp-${f.id}`} cx={f._expectedX} cy={f._expectedY} r="3.2" fill="none" stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />];
      if (f._type === "flux") {
        const ah = 3.4, ang = Math.atan2(f.y2 - f.y1, f.x2 - f.x1);
        const p2x = f.x2 - ah * Math.cos(ang - 0.45), p2y = f.y2 - ah * Math.sin(ang - 0.45);
        const p3x = f.x2 - ah * Math.cos(ang + 0.45), p3y = f.y2 - ah * Math.sin(ang + 0.45);
        return [<g key={`exp-${f.id}`} opacity="0.6">
          <line x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />
          <polygon points={`${f.x2},${f.y2} ${p2x},${p2y} ${p3x},${p3y}`} fill="none" stroke="#10B981" strokeWidth="0.5" strokeDasharray="1,1" />
        </g>];
      }
      if (f._type === "zone") return [<rect key={`exp-${f.id}`} x={f.x} y={f.y} width={f.w} height={f.h} rx="2" fill="none" stroke="#10B981" strokeWidth="0.8" strokeDasharray="1,1" />];
      return [null];
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-heading font-bold text-base text-foreground">{model.titre_croquis || chapter.title}</h3>
          <p className="text-xs text-muted-foreground font-body">Croquis de synthèse — fond {isMonde ? "planisphère mondial (pays réels)" : "France (régions réelles)"} · niveau {fullLevel}{clickToColorZones.length > 0 ? ` · figurés de surface : clique sur les ${isMonde ? "pays" : "régions"} pour colorier` : ""}</p>
        </div>
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/70 text-foreground font-bold transition">← Modes</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <div className={`relative rounded-3xl border-2 overflow-hidden shadow-lg transition-all bg-[#E0F2FE] ${dragging ? (overDrop ? "ring-4 ring-primary border-primary" : "ring-2 ring-primary/40") : "border-border"} ${activeSurface && !showResult ? "ring-2 ring-primary/60" : ""}`} style={{ touchAction: "none" }}>
            {activeSurface && !showResult && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full text-xs font-bold bg-primary text-primary-foreground shadow-lg flex items-center gap-1.5">
                <Paintbrush className="w-3 h-3" /> Clique sur les {isMonde ? "pays" : "régions"} : {activeSurface.label}
              </div>
            )}
            <svg ref={svgRef} viewBox={isMonde ? "0 0 100 50" : `0 0 100 ${FRANCE_VB_H}`} className="w-full" style={{ height: isMonde ? 320 : 380, touchAction: "none" }}>
              <defs />

              {isMonde ? (
                <g transform="scale(1, 0.5)">
                <WorldMap
                  coloredCountries={coloredCountries}
                  figuréColors={figuréColors}
                  onCountryClick={activeSurface && !showResult ? handleCountryClick : undefined}
                  showResult={showResult}
                  expectedCountries={allExpectedCountries}
                  activeSurface={!!activeSurface && !showResult}
                />
                {renderFlux()}
                {renderPonctuels()}
                {renderExpected()}
                </g>
              ) : (
                <g transform={`scale(1, ${FRANCE_SCALE_Y})`}>
                  <FranceMap
                    coloredRegions={coloredCountries}
                    figuréColors={figuréColors}
                    onRegionClick={activeSurface && !showResult ? handleCountryClick : undefined}
                    showResult={showResult}
                    expectedRegions={allExpectedCountries}
                    activeSurface={!!activeSurface && !showResult}
                  />
                  {renderFlux()}
                  {renderPonctuels()}
                  {renderExpected()}
                </g>
              )}

              <text x="92" y={isMonde ? 6 : 8} fontSize="4" fontWeight="bold" fill="#2A1F45" textAnchor="middle">N</text>
              <line x1="92" y1={isMonde ? 3 : 4} x2="92" y2={isMonde ? 8 : 11} stroke="#2A1F45" strokeWidth="0.5" />
              <polygon points={isMonde ? "92,2 90.5,4 93.5,4" : "92,3 90.5,5 93.5,5"} fill="#2A1F45" />
            </svg>

            {dragging && (<div className="pointer-events-none fixed z-[9999]" style={{ left: ghost.x - 16, top: ghost.y - 16 }}>
              <div className="w-9 h-9 rounded-full bg-white border-2 border-primary shadow-lg flex items-center justify-center"><GhostIcon figuré={dragging.figuré} /></div>
            </div>)}
          </div>
          <p className="text-[10px] text-muted-foreground font-body mt-1 text-center">
            {clickToColorZones.length > 0
              ? `Figurés ponctuels & flux : glisse-dépose · Figurés de surface : sélectionne l'étiquette puis clique sur les ${isMonde ? "pays" : "régions"}`
              : "Glisse-dépose tous les figurés sur le territoire · repositionne-les à tout moment"}
            {hasMulti ? " · les figurés globaux (🔄) peuvent être placés plusieurs fois" : ""}
          </p>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-2xl border-2 border-border bg-card p-3 h-full">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-foreground flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" /> Légende</p>
              <button onClick={() => exportCroquisPdf(model, showResult ? `${correctCount}/${allFigurés.length}` : null)} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted hover:bg-muted/70 text-[10px] font-bold text-foreground transition"><Download className="w-3 h-3" /> PDF</button>
            </div>
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto merci-scroll pr-1">
              {(model.axes || []).map(axis => (
                <div key={axis.numero} className="rounded-xl border border-border bg-background/50 p-2">
                  <p className="text-[11px] font-heading font-bold text-primary mb-1.5">{axis.numero}. {axis.titre}</p>
                  <div className="space-y-1">{(axis.figures || []).map((f, i) => (<div key={i} className="flex items-center gap-2"><FigureSymbol fig={f} /><span className="text-[10px] text-foreground font-body leading-tight">{f.label}</span></div>))}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pool */}
      <div className="space-y-3">
        {clickToColorZones.length > 0 && (
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5"><Paintbrush className="w-3.5 h-3.5 text-primary" /> Figurés de surface — clic pour colorier ({clickToColorZones.length})</p>
            <div className="flex flex-wrap gap-2">
              {clickToColorZones.map(z => {
                const count = Object.values(coloredCountries).filter(id => id === z.id).length;
                const isActive = activeSurface?.id === z.id;
                return (
                  <motion.button key={z.id} whileTap={{ scale: 0.95 }} onClick={() => setActiveSurface(prev => prev?.id === z.id ? null : z)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 ${isActive ? "bg-primary text-primary-foreground border-primary shadow-lg" : "bg-card text-foreground border-border hover:border-primary"}`}>
                    <span className="inline-block w-4 h-4 rounded border border-black/20" style={{ background: z.couleur }} /> {z.label}
                    {count > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary">{count} {isMonde ? "pays" : "régions"}</span>}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {dragZones.length > 0 && (
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5"><Square className="w-3.5 h-3.5 text-primary" /> Figurés de surface ({dragZones.filter(f => f._multi || !placed[f.id]).length}/{dragZones.length})</p>
            <div className="flex flex-wrap gap-2">
              {dragZones.filter(f => f._multi || !placed[f.id]).length === 0 ? (
                <p className="text-xs text-muted-foreground italic font-body">Tous placés ! Ajuste-les si besoin.</p>
              ) : (
                dragZones.filter(f => f._multi || !placed[f.id]).map(z => (
                  <motion.button key={z.id} whileTap={{ scale: 0.95 }} onPointerDown={(e) => onFiguréPointerDown(e, z)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 bg-card text-foreground border-border hover:border-primary cursor-grab active:cursor-grabbing" style={{ touchAction: "none" }}>
                    <span className="inline-block w-4 h-4 rounded border border-black/20" style={{ background: z.couleur }} /> {z.label}
                    {z._multi && getPlacedPositions(z).length > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary flex items-center gap-0.5"><Repeat className="w-2.5 h-2.5" />×{getPlacedPositions(z).length}</span>}
                  </motion.button>
                ))
              )}
            </div>
          </div>
        )}

        {fluxList.length > 0 && (
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5"><ArrowRight className="w-3.5 h-3.5 text-primary" /> Figurés de flux ({fluxList.filter(f => f._multi || !placed[f.id]).length}/{fluxList.length})</p>
            <div className="flex flex-wrap gap-2">
              {fluxList.filter(f => f._multi || !placed[f.id]).length === 0 ? (
                <p className="text-xs text-muted-foreground italic font-body">Tous placés ! Ajuste-les si besoin.</p>
              ) : (
                fluxList.filter(f => f._multi || !placed[f.id]).map(f => (
                  <motion.button key={f.id} whileTap={{ scale: 0.95 }} onPointerDown={(e) => onFiguréPointerDown(e, f)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 bg-card text-foreground border-border hover:border-primary cursor-grab active:cursor-grabbing" style={{ touchAction: "none" }}>
                    <ArrowRight className="w-3.5 h-3.5" style={{ color: f.couleur }} /> {f.label}
                    {f._multi && getPlacedPositions(f).length > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary flex items-center gap-0.5"><Repeat className="w-2.5 h-2.5" />×{getPlacedPositions(f).length}</span>}
                    {f._multi && <Repeat className="w-3 h-3 text-primary/60" />}
                  </motion.button>
                ))
              )}
            </div>
          </div>
        )}

        {ponctuels.length > 0 && (
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-full border-2 border-primary" /> Figurés ponctuels ({ponctuels.filter(f => f._multi || !placed[f.id]).length}/{ponctuels.length})</p>
            <div className="flex flex-wrap gap-2">
              {ponctuels.filter(f => f._multi || !placed[f.id]).length === 0 ? (
                <p className="text-xs text-muted-foreground italic font-body">Tous placés ! Ajuste-les si besoin.</p>
              ) : (
                ponctuels.filter(f => f._multi || !placed[f.id]).map(s => (
                  <motion.button key={s.id} whileTap={{ scale: 0.95 }} onPointerDown={(e) => onFiguréPointerDown(e, s)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border-2 bg-card text-foreground border-border hover:border-primary cursor-grab active:cursor-grabbing" style={{ touchAction: "none" }}>
                    <span>{s.emoji}</span> {s.label}
                    {s._multi && getPlacedPositions(s).length > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary flex items-center gap-0.5"><Repeat className="w-2.5 h-2.5" />×{getPlacedPositions(s).length}</span>}
                    {s._multi && <Repeat className="w-3 h-3 text-primary/60" />}
                  </motion.button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showResult ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="rounded-2xl p-4" style={{ background: `${correctCount === allFigurés.length ? "#10B98110" : "#F59E0B10"}`, border: `2px solid ${correctCount === allFigurés.length ? "#10B98144" : "#F59E0B44"}` }}>
              <p className="font-heading font-bold text-sm" style={{ color: correctCount === allFigurés.length ? "#10B981" : "#F59E0B" }}>{correctCount} / {allFigurés.length} bien placés !</p>
              <p className="text-xs text-muted-foreground font-body">Les pays en vert et les contours pointillés montrent les bonnes positions. {placedCount < allFigurés.length ? `${allFigurés.length - placedCount} figuré(s) non placé(s).` : ""}</p>
            </div>
            <QuizMascotFeedback score={correctCount} total={allFigurés.length} />
            {allFigurés.some(f => f.mnemonic) && (<div className="space-y-2 max-h-60 overflow-y-auto merci-scroll pr-1">{allFigurés.filter(f => f.mnemonic).map(f => <MnemonicCard key={f.id} title={f.label} mnemonic={f.mnemonic} />)}</div>)}
            <button onClick={() => { setPlaced({}); setColoredCountries({}); setActiveSurface(null); setShowResult(false); }} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg transition hover:scale-[1.01] bg-primary text-primary-foreground"><RefreshCw className="w-4 h-4" /> Rejouer</button>
          </motion.div>
        ) : (
          <button onClick={() => setShowResult(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg transition hover:scale-[1.01] bg-primary text-primary-foreground"><Check className="w-4 h-4" /> Vérifier mes réponses</button>
        )}
      </AnimatePresence>
    </div>
  );
}