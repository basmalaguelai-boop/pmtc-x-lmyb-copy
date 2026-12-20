// DailyInfoCard — "L'Info du Jour" : une anecdote percutante de culture générale.
// Theme-aware: uses bg-card, text-foreground, text-primary tokens — NO hardcoded gradients.

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, BookOpen, X, Calendar, PlayCircle, ChevronRight, ExternalLink, Globe, Lightbulb } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CACHE_KEY = "daily_info_v5";

const FALLBACK = {
  title: "Le miel éternel",
  fact: "Le miel est l'un des rares aliments qui ne se périme jamais, grâce à sa très faible teneur en eau et son acidité naturelle.",
  points: [
    "Le miel a une teneur en eau inférieure à 18 %, ce qui empêche les bactéries de proliférer.",
    "Son pH acide (3,2 à 4,5) crée un environnement hostile aux micro-organismes.",
    "Des pots scellés retrouvés dans des tombeaux égyptiens vieux de 3000 ans étaient encore comestibles.",
    "Le miel a longtemps été utilisé comme remède pour soigner les plaies grâce à ses propriétés antibactériennes.",
  ],
  category: "Sciences",
};

function todayKey() { return new Date().toISOString().slice(0, 10); }

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.date !== todayKey()) return null;
    return parsed.info;
  } catch { return null; }
}

function saveCache(info) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ date: todayKey(), info })); } catch {}
}

export default function DailyInfoCard() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [resources, setResources] = useState(null);
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const [resourcesFetched, setResourcesFetched] = useState(false);
  const [imgUrl, setImgUrl] = useState(null);

  async function fetchFact() {
    setLoading(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es une encyclopédie vivante. Donne UN fait ou UNE anecdote percutante et enrichissante de culture générale (histoire, sciences, littérature, art, ou fait insolite).

⚠️ LANGUE OBLIGATOIRE : tu DOIS répondre EXCLUSIVEMENT EN FRANÇAIS. INTERDICTION ABSOLUE d'écrire en anglais — JAMAIS de formules anglaises comme "once in a billion years", "once in a lifetime", "out of this world", etc. Le titre, le fait, les points ET la catégorie : TOUT en français. Si le fait concerne un concept d'expression anglaise, traduis-le intégralement en français.

Réponds en français via le schéma JSON demandé :
- "title" : un titre court et accrocheur EN FRANÇAIS (max 5 mots)
- "fact" : le fait en 1-2 phrases (~25-40 mots), surprenant et mémorable, en français
- "points" : un tableau de 3 à 5 points clés (chaque point = 1 phrase concise et informative en français qui développe le fait)
- "category" : le domaine parmi Histoire, Sciences, Littérature, Art, Insolite (en français)
Pas de mention d'IA, pas de guillemets.`,
        model: "gemini_3_flash",
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            fact: { type: "string" },
            points: { type: "array", items: { type: "string" } },
            category: { type: "string" },
          },
        },
      });
      const data = res && typeof res === "object" ? res : null;
      const payload = {
        title: String(data?.title || "Le saviez-vous ?").trim(),
        fact: String(data?.fact || "").trim(),
        points: Array.isArray(data?.points) ? data.points.map(p => String(p).trim()).filter(Boolean) : [],
        category: String(data?.category || "Culture générale").trim(),
      };
      if (!payload.fact) throw new Error("vide");
      if (payload.points.length === 0) payload.points = [payload.fact];
      setInfo(payload);
      saveCache(payload);
      fetchImage(payload.title, payload.category);
    } catch {
      setInfo(FALLBACK);
      saveCache(FALLBACK);
    } finally {
      setLoading(false);
    }
  }

  async function fetchImage(title, category) {
    try {
      const res = await base44.integrations.Core.GenerateImage({
        prompt: `Illustration éducative, style aquarelle pastel doux, sans texte, représentant exactement : "${title}" (domaine : ${category}). Image encyclopédique claire, colorée, minimaliste, adapted for students.`,
      });
      if (res?.url) setImgUrl(res.url);
    } catch { /* keep null — modal header will use fallback */ }
  }

  async function fetchResources() {
    if (!info) return;
    setResourcesLoading(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Donne des suggestions de recherche pour approfondir le sujet : "${info.title}" (catégorie: ${info.category}).
Retourne :
1. 2 termes de recherche YouTube pertinents (ex: "Napoléon explications", "Révolution française Lumni")
2. 2 sites web éducatifs fiables (Wikipédia, Larousse, Kartable, etc.) avec titre et URL complète (https://...).`,
        add_context_from_internet: true,
        model: "gemini_3_flash",
        response_json_schema: {
          type: "object",
          properties: {
            search_terms: { type: "array", items: { type: "string" } },
            links: {
              type: "array",
              items: {
                type: "object",
                properties: { title: { type: "string" }, url: { type: "string" } },
              },
            },
          },
        },
      });
      const searchTerms = (Array.isArray(res?.search_terms) ? res.search_terms : []).filter(Boolean).slice(0, 2);
      const vids = searchTerms.map(term => ({
        title: `Recherche YouTube : ${term}`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`,
      }));
      const links = (Array.isArray(res?.links) ? res.links : [])
        .filter(l => l.url && String(l.url).startsWith("http"))
        .slice(0, 2)
        .map(l => ({ title: String(l.title || "Ressource").trim(), url: String(l.url).trim() }));
      setResources({ videos: vids, links });
    } catch {
      setResources(null);
    } finally {
      setResourcesLoading(false);
      setResourcesFetched(true);
    }
  }

  useEffect(() => {
    const cached = loadCache();
    if (cached) {
      setInfo(cached);
      setLoading(false);
      fetchImage(cached.title, cached.category);
    } else {
      fetchFact();
    }
  }, []);

  useEffect(() => {
    if (showModal && info && !resourcesFetched) {
      fetchResources();
    }
  }, [showModal, info, resourcesFetched]);

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      {/* CARD — theme-aware, same style as other dashboard cards */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        onClick={() => !loading && info && setShowModal(true)}
        className="relative rounded-3xl overflow-hidden cursor-pointer group bg-card border border-border shadow-sm h-full flex flex-col"
      >
        {/* Subtle accent glow */}
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-15 group-hover:opacity-25 transition-opacity duration-500 pointer-events-none" style={{ background: "radial-gradient(circle, hsl(var(--primary)), transparent 70%)" }} />

        {/* Header */}
        <div className="relative flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center"
            >
              <Lightbulb className="w-5 h-5 text-primary" />
            </motion.div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-foreground">L'Info du Jour</p>
              <p className="text-[10px] text-muted-foreground capitalize font-body">{today}</p>
            </div>
          </div>
          {!loading && info && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
              ✨ À découvrir
            </span>
          )}
        </div>

        {/* Body */}
        <div className="relative px-5 pb-4 flex-1">
          {loading ? (
            <div className="flex items-center gap-2 py-4">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-xs font-body text-muted-foreground">Chargement du fait du jour…</span>
            </div>
          ) : (
            <>
              <h3 className="font-heading font-bold text-lg text-foreground mb-1.5 leading-tight">{info.title}</h3>
              <p className="text-sm font-body leading-relaxed text-muted-foreground">{info.fact}</p>
            </>
          )}
        </div>

        {/* Footer */}
        {!loading && info && (
          <div className="relative w-full flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-primary bg-primary/10 group-hover:bg-primary/15 transition">
            <BookOpen className="w-3.5 h-3.5 group-hover:scale-110 transition" />
            En savoir plus
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        )}
      </motion.div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && info && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}>
            <motion.div
              initial={{ scale: 0.9, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              onClick={e => e.stopPropagation()}
              className="bg-card rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden max-h-[90vh] overflow-y-auto border border-border">

              {/* Illustration image */}
              <div className="relative h-48 overflow-hidden">
                {imgUrl
                  ? <img src={imgUrl} alt={info.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-primary/20" />
                }
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.7) 100%)" }} />
                <div className="absolute top-3 right-3">
                  <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/30 backdrop-blur-sm text-white mb-2">
                    {info.category}
                  </span>
                  <h3 className="font-heading font-bold text-xl text-white leading-tight">{info.title}</h3>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-body mb-3">
                  <Calendar className="w-3 h-3" /> {today}
                </div>

                <p className="text-sm font-body leading-relaxed text-foreground mb-4 font-medium">{info.fact}</p>

                {/* Bullet points */}
                <div className="space-y-2 mb-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-heading mb-2">Points clés</p>
                  {info.points.map((point, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="mt-1.5 w-2 h-2 rounded-full shrink-0 bg-primary" />
                      <p className="text-sm font-body leading-relaxed text-muted-foreground">{point}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="h-px bg-border my-4" />

                {/* Resources & Links */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-heading mb-3 flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5" /> Ressources & Liens pour aller plus loin
                  </p>
                  {resourcesLoading ? (
                    <div className="flex items-center gap-2 py-4">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      <span className="text-xs font-body text-muted-foreground">Recherche de ressources…</span>
                    </div>
                  ) : resources && (resources.videos.length > 0 || resources.links.length > 0) ? (
                    <div className="space-y-2">
                      {resources.videos.map((video, i) => (
                        <a key={`v${i}`} href={video.url} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition group">
                          <PlayCircle className="w-4 h-4 text-primary shrink-0" />
                          <span className="text-sm font-body text-foreground group-hover:text-primary transition truncate flex-1">{video.title}</span>
                          <ExternalLink className="w-3 h-3 text-muted-foreground shrink-0" />
                        </a>
                      ))}
                      {resources.links.map((link, i) => (
                        <a key={`l${i}`} href={link.url} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:border-accent/40 hover:bg-accent/5 transition group">
                          <Globe className="w-4 h-4 text-accent shrink-0" />
                          <span className="text-sm font-body text-foreground group-hover:text-accent transition truncate flex-1">{link.title}</span>
                          <ExternalLink className="w-3 h-3 text-muted-foreground shrink-0" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-body text-muted-foreground py-2">Aucune ressource trouvée pour ce sujet.</p>
                  )}
                </div>
              </div>

              {/* Close button */}
              <div className="px-5 pb-5">
                <button onClick={() => setShowModal(false)}
                  className="w-full py-2.5 rounded-2xl font-bold text-sm text-primary-foreground shadow-md transition hover:scale-[1.02] bg-primary">
                  Compris, merci !
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}