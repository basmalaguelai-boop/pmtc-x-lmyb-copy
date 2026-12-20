import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, RefreshCw, ChevronLeft, ChevronRight, Maximize, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Composant Planche BD — résumé illustré de l'œuvre, style "L'œuvre en bande dessinée".
// Minimum 6 planches (12 cases), mode plein écran, bulles positionnées en bas pour ne pas masquer les visages.

const PANELS_PER_PAGE = 6;
const BD_CACHE_PREFIX = "bd_v1_";
const BD_CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 jours
const IMAGE_BATCH_SIZE = 4; // évite de saturer les rate limits — 4 images en parallèle max
const MIN_PANELS = 24; // minimum acceptable : 4 planches de 6 cases
const MAX_PANELS = 36; // au-delà, on tronque pour garder une génération raisonnable

// Schéma de réponse du scénario (partagé par la génération et la passe de complétion).
const BD_SCHEMA = {
  type: "object",
  properties: {
    character_sheets: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          visual: { type: "string" },
        }
      }
    },
    panels: {
      type: "array",
      items: {
        type: "object",
        properties: {
          panel_number: { type: "number" },
          caption: { type: "string" },
          dialogue: { type: ["string", "null"] },
          speaker: { type: ["string", "null"] },
          characters: { type: "array", items: { type: "string" } },
          scene_prompt: { type: "string" },
        }
      }
    }
  }
};

// Normalise les cases renvoyées par l'IA : cases inutilisables écartées
// (sans texte ni scène à illustrer), numérotation reprise de 1 à N.
function normalizePanels(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p) => p && String(p.scene_prompt || "").trim() && String(p.caption || "").trim())
    .slice(0, MAX_PANELS)
    .map((p, i) => ({ ...p, panel_number: i + 1 }));
}

function loadBdCache(bookId) {
  try {
    const raw = localStorage.getItem(BD_CACHE_PREFIX + bookId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > BD_CACHE_TTL) return null;
    return parsed.data;
  } catch { return null; }
}

function saveBdCache(bookId, data) {
  try { localStorage.setItem(BD_CACHE_PREFIX + bookId, JSON.stringify({ ts: Date.now(), data })); } catch {}
}

// Traite un tableau de promises par lots pour éviter de saturer l'API
async function batchPromises(items, batchSize, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const slice = items.slice(i, i + batchSize);
    results.push(...await Promise.all(slice.map(fn)));
  }
  return results;
}

// Une case BD — illustration + cartouche narratif + bulle de dialogue (en bas, hors du visage).
function BDPanel({ panel, accent, large = false }) {
  const aspectClass = large ? "aspect-video" : "aspect-[4/3]";
  return (
    <div
      className="flex flex-col rounded-sm overflow-hidden relative"
      style={{ border: "2px solid #1A1A1A", background: `${accent}08` }}
    >
      {/* Zone illustration — conteneur au ratio fixe, overflow-hidden + object-cover object-center */}
      <div className={`relative w-full ${aspectClass} overflow-hidden`}>
        {/* Numéro de case — top-left, discret */}
        <div
          className="absolute top-1 left-1 z-20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: "#1A1A1A", color: "#FFFFF8" }}
        >
          {panel.panel_number}
        </div>

        {panel.image_url ? (
          <img
            src={panel.image_url}
            alt={`Case ${panel.panel_number}`}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl" style={{ background: `${accent}15` }}>
            🎨
          </div>
        )}

        {/* Bulle de dialogue — positionnée en BAS à gauche pour ne jamais masquer le visage (haut/centre) */}
        {panel.dialogue && (
          <div className="absolute bottom-2 left-2 right-2 max-w-[85%] z-10">
            <div
              className="relative inline-block px-3 py-1.5 rounded-2xl text-xs font-bold leading-tight shadow-md"
              style={{ background: "white", border: "1.5px solid #1A1A1A", color: "#1A1A1A" }}
            >
              {panel.speaker && (
                <span className="block text-[10px] font-bold mb-0.5" style={{ color: accent }}>
                  {panel.speaker} :
                </span>
              )}
              {panel.dialogue}
              {/* Queue de bulle pointant vers le HAUT (vers le personnage au-dessus) */}
              <span
                className="absolute top-[-7px] left-4 w-0 h-0"
                style={{
                  borderLeft: "6px solid transparent",
                  borderRight: "6px solid transparent",
                  borderBottom: "7px solid #1A1A1A",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Cartouche narratif — sous l'illustration, hors du conteneur image */}
      <div
        className="px-3 py-2 text-xs font-body italic leading-snug flex-shrink-0"
        style={{ background: "#F5E6C8", borderTop: "1.5px solid #1A1A1A", color: "#2A1F10" }}
      >
        {panel.caption}
      </div>
    </div>
  );
}

export default function BDSummary({ book, accent, style, timeline = [] }) {
  const [panels, setPanels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  // Charger la BD PRÉ-GÉNÉRÉE depuis la base au montage (fixe pour tous)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const page = await base44.entities.BandeDessinee.filter(
          { book_id: book?.id },
          { limit: 1 }
        );
        if (active && page?.items?.length > 0) {
          const stored = page.items[0];
          // Une BD enregistrée avec moins de MIN_PANELS cases est incomplète :
          // on ne l'affiche pas comme une BD terminée (l'élève peut la régénérer).
          if (Array.isArray(stored.panels) && stored.panels.length >= MIN_PANELS) {
            setPanels(stored.panels);
            return;
          }
        }
      } catch { /* fallback sur cache local */ }
      if (!active) return;
      const cached = loadBdCache(book?.id);
      if (cached && Array.isArray(cached) && cached.length >= MIN_PANELS) {
        setPanels(cached);
      }
    })();
    return () => { active = false; };
  }, [book?.id]);

  const totalPages = Math.ceil(panels.length / PANELS_PER_PAGE);
  const visiblePanels = panels.slice(currentPage * PANELS_PER_PAGE, (currentPage + 1) * PANELS_PER_PAGE);

  async function generate() {
    setLoading(true);
    setError(null);
    setPanels([]);
    try {
      const timelineContext = timeline.length > 0
        ? `\n\nVoici les événements majeurs de la frise chronologique de l'œuvre — structure tes cases autour de ces moments clés (un ou plusieurs panels par événement selon la richesse nécessaire) :\n${timeline.map((ev, i) => `${i + 1}. ${ev.label || ev.title || ""} — ${ev.description || ev.action || ""}`).join("\n")}`
        : "";

      // Étape 1 : scénario — 24 cases minimum (4 planches), jusqu'à 36 selon la richesse
      const scenario = await base44.integrations.Core.InvokeLLM({
        response_json_schema: BD_SCHEMA,
        prompt: `Tu es un scénariste de bande dessinée scolaire. Crée un résumé illustré COMPLET et DÉTAILLÉ de "${book.title}" de ${book.author} dans le style "L'œuvre en bande dessinée" (cf. éditions scolaires Hatier/Nathan).${timelineContext}

INTERDICTION : ne sabre pas le récit en 2 pages ! Découpe l'histoire avec précision en AU MOINS 24 cases (soit 4 planches de 6 cases en grille 2x3), idéalement entre 24 et 36 cases selon la richesse de l'œuvre. Ajoute toutes les étapes intermédiaires cruciales, les détails narratifs importants, les rebondissements, pour que l'élève retrouve toute l'intrigue. Chaque planche contient exactement 6 cases (grille 2 colonnes × 3 lignes).

ÉTAPE 1 — COHÉRENCE DES PERSONNAGES (OBLIGATOIRE) :
Définis d'abord un "character_sheets" : pour CHAQUE personnage clé de l'œuvre, donne un descripteur visuel FIXE et précis (sexe, âge approximatif, corpulence, cheveux, vêtements d'époque). Ce descripteur sera réinjecté TEL QUEL dans chaque case où le personnage apparaît, pour garantir son identité visuelle (même visage, même sexe, mêmes vêtements tout au long de la planche).
Exemple : "Jean Valjean" → "French man, mid-40s, strong rugged build, short dark messy hair, wearing 19th century French peasant clothes".

ÉTAPE 2 — DÉCOUPAGE EN CASES :
Pour chaque case, donne :
- "panel_number" : numéro de case (commence à 1)
- "caption" : texte narratif court du cartouche (max 20 mots, style conte — "Il était une fois…", "Les jours passèrent…")
- "dialogue" : bulle de dialogue (max 15 mots) OU null si pas de dialogue
- "speaker" : nom du personnage qui parle (doit correspondre à un nom de character_sheets) OU null
- "characters" : liste des noms des personnages présents dans la case (noms EXACTS de character_sheets)
- "scene_prompt" : description précise de la scène pour générer une illustration (50 mots max, style BD franco-belge, couleurs orange/ocre/gris, trait simple, laisse l'espace en haut pour les visages)`,
      });

      // ── Validation du scénario ──
      // Un scénario trop court n'est JAMAIS traité comme une réussite : on
      // demande une fois les cases manquantes, puis on échoue explicitement.
      let sheets = scenario?.character_sheets || [];
      let panels = normalizePanels(scenario?.panels);

      if (panels.length < MIN_PANELS) {
        console.warn(`[BD] scénario incomplet : ${panels.length} case(s) sur ${MIN_PANELS} — passe de complétion`);
        try {
          const already = panels.map((p) => `${p.panel_number}. ${p.caption}`).join("\n");
          const extra = await base44.integrations.Core.InvokeLLM({
            response_json_schema: BD_SCHEMA,
            prompt: `Tu poursuis le découpage en cases d'un résumé illustré de "${book.title}" de ${book.author}, dans le style "L'œuvre en bande dessinée".

Le découpage actuel ne contient que ${panels.length} cases, alors qu'il en faut AU MOINS ${MIN_PANELS} (4 planches de 6 cases), idéalement entre ${MIN_PANELS} et ${MAX_PANELS}.

Cases déjà écrites — ne les répète PAS :
${already}

Écris maintenant les cases SUIVANTES qui manquent pour couvrir toute la fin de l'intrigue et les étapes intermédiaires encore absentes, en continuant le récit à partir de la dernière case ci-dessus. Numérote "panel_number" à partir de ${panels.length + 1}. Il en faut au moins ${MIN_PANELS - panels.length} de plus.

Pour chaque case : "caption" (max 20 mots), "dialogue" (max 15 mots ou null), "speaker" (nom exact de character_sheets ou null), "characters" (noms exacts des personnages présents), "scene_prompt" (50 mots max, style BD franco-belge, couleurs orange/ocre/gris, laisse l'espace en haut pour les visages).
Redonne dans "character_sheets" le descripteur visuel FIXE de chaque personnage utilisé.`,
          });
          panels = normalizePanels([...panels, ...(extra?.panels || [])]);
          const known = new Set(sheets.map((s) => s?.name).filter(Boolean));
          sheets = [
            ...sheets,
            ...(Array.isArray(extra?.character_sheets) ? extra.character_sheets : []).filter((s) => s?.name && !known.has(s.name)),
          ];
        } catch (err) {
          console.error("[BD] passe de complétion échouée", err);
        }
      }

      if (panels.length < MIN_PANELS) {
        setError(`Le scénario n'a produit que ${panels.length} case(s) sur les ${MIN_PANELS} minimum (4 planches de 6 cases). Relance la génération pour obtenir l'histoire complète.`);
        setLoading(false);
        return;
      }

      const sheetMap = new Map(sheets.map((s) => [s.name, s.visual]));

      // Étape 2 : illustrations par lots de IMAGE_BATCH_SIZE — évite de saturer les rate limits
      const illustrated = await batchPromises(panels, IMAGE_BATCH_SIZE, async (p) => {
        try {
          const present = Array.isArray(p.characters) ? p.characters : [];
          const charBlock = present
            .map((name) => `${name}: ${sheetMap.get(name) || ""}`)
            .filter((line) => !line.endsWith(": "))
            .map((line) => `- ${line}`)
            .join("\n");
          const charSection = charBlock
            ? `\nCHARACTERS (keep EXACT appearance consistent across ALL panels — same face, same sex, same hair, same clothes):\n${charBlock}\n`
            : "";
          const res = await base44.integrations.Core.GenerateImage({
            prompt: `Single comic book panel, single shot, no split screen, no collage, no grid, ONE single scene only. Style BD franco-belge éducatif, couleurs orange/ocre/beige/gris, trait épuré, arrière-plan simple, les visages des personnages sont en haut du cadre.${charSection}Scene : ${p.scene_prompt}. Illustration scolaire, UNE SEULE vignette centrée remplissant tout le cadre, sans texte dans l'image. INTERDICTION ABSOLUE : multi-panel, split-screen, grid, comic page, 2 panels, collage, bordures de case, plusieurs scènes.`
          });
          return { ...p, image_url: res?.url || null };
        } catch {
          return { ...p, image_url: null };
        }
      });
      setPanels(illustrated);
      setCurrentPage(0);
      saveBdCache(book?.id, illustrated);
    } catch (e) {
      console.error("BD generation failed", e);
      setError("La génération de la BD a échoué. Réessaie dans un moment.");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      {/* En-tête — titre + boutons régénérer / plein écran */}
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="min-w-0">
          <h2 className="font-heading font-bold text-lg flex items-center gap-2" style={{ color: style.text }}>
            🎨 L'œuvre en bande dessinée
          </h2>
          <p className="text-xs mt-0.5 font-body" style={{ color: style.subtext }}>
            Résumé illustré de « {book.title} » — {panels.length || MIN_PANELS} cases sur {totalPages || MIN_PANELS / PANELS_PER_PAGE} planches
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {panels.length > 0 && (
            <button
              onClick={() => setFullscreen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs shadow transition hover:scale-105"
              style={{ background: style.accent + "22", color: style.accent }}
              title="Plein écran"
            >
              <Maximize className="w-3.5 h-3.5" /> Plein écran
            </button>
          )}
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs shadow transition hover:scale-105 disabled:opacity-60"
            style={{ background: accent, color: "#fff" }}
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {panels.length ? "Regénérer" : "Générer la BD"}
          </button>
        </div>
      </div>

      {/* Chargement */}
      {loading && (
        <div className="flex flex-col items-center py-12 gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-12 h-12 rounded-full border-4 border-t-transparent"
            style={{ borderColor: `${accent}44`, borderTopColor: accent }}
          />
          <p className="text-sm font-body" style={{ color: style.subtext }}>
            Génération de la planche BD… (scénario + illustrations)
          </p>
          <p className="text-xs font-body" style={{ color: style.subtext }}>
            24 à 36 cases à illustrer — cela peut prendre plusieurs minutes ⏳
          </p>
        </div>
      )}

      {/* Planche BD — grille 2x3 (6 cases par page) */}
      {!loading && panels.length > 0 && (
        <>
          <div
            className="rounded-xl overflow-hidden border-2 p-2"
            style={{ borderColor: accent, background: "#FFFFF8" }}
          >
            <div
              className="text-center py-2 px-4 mb-1 rounded-xl"
              style={{ background: accent, color: "#fff" }}
            >
              <span className="font-chalk text-xl tracking-wide">📖 {book.title}</span>
              <span className="text-xs ml-2 opacity-80">— {book.author}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 my-2 px-2 pb-2">
              <AnimatePresence mode="popLayout">
                {visiblePanels.map((panel, idx) => (
                  <motion.div
                    key={`${currentPage}-${idx}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <BDPanel panel={panel} accent={accent} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Pagination — placée en-dessous du conteneur des cases */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4 pb-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105 disabled:opacity-30"
                style={{ background: `${accent}22`, color: accent }}
              >
                <ChevronLeft className="w-4 h-4" /> Précédent
              </button>
              <span className="text-sm font-bold" style={{ color: style.text }}>
                Planche {currentPage + 1} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105 disabled:opacity-30"
                style={{ background: `${accent}22`, color: accent }}
              >
                Suivant <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <p className="text-[10px] text-center font-body pb-2" style={{ color: style.subtext }}>
            🎨 Illustrations générées par IA — format "L'œuvre en bande dessinée" (style franco-belge éducatif)
          </p>
        </>
      )}

      {/* État erreur */}
      {!loading && error && panels.length === 0 && (
        <div className="rounded-2xl p-6 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <button
            onClick={generate}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 transition hover:scale-105 mx-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Réessayer
          </button>
        </div>
      )}

      {/* État vide — pas encore généré */}
      {!loading && !error && panels.length === 0 && (
        <div
          className="rounded-2xl p-8 text-center border-4 border-dashed"
          style={{ borderColor: `${accent}44`, background: `${accent}08` }}
        >
          <div className="text-5xl mb-3">🎨</div>
          <p className="font-heading font-bold text-base mb-1" style={{ color: style.text }}>
            Résumé en bande dessinée
          </p>
          <p className="text-sm font-body mb-4" style={{ color: style.subtext }}>
            Génère au moins 4 planches (24 cases) illustrées résumant les moments clés de « {book.title} »
          </p>
          <button
            onClick={generate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg mx-auto transition hover:scale-105"
            style={{ background: accent, color: "#fff" }}
          >
            🎨 Générer la BD
          </button>
        </div>
      )}

      {/* Plein écran — overlay confortable pour lire la planche agrandie */}
      <AnimatePresence>
        {fullscreen && panels.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
          >
            {/* Barre du haut */}
            <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
              <span className="font-chalk text-lg text-white truncate">📖 {book.title}</span>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-sm font-bold text-white/80">
                  Planche {currentPage + 1} / {totalPages}
                </span>
                <button
                  onClick={() => setFullscreen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                  title="Quitter le plein écran"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Cases agrandies — grille 2x3 */}
            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <div className="max-w-5xl mx-auto grid grid-cols-2 gap-2 my-2">
                {visiblePanels.map((panel, idx) => (
                  <BDPanel key={`fs-${currentPage}-${idx}`} panel={panel} accent={accent} large />
                ))}
              </div>
            </div>

            {/* Navigation bas */}
            <div className="flex items-center justify-center gap-4 py-3 flex-shrink-0">
              <button
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105 disabled:opacity-30 bg-white/10 text-white"
              >
                <ChevronLeft className="w-4 h-4" /> Précédent
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
                className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105 disabled:opacity-30 bg-white/10 text-white"
              >
                Suivant <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}