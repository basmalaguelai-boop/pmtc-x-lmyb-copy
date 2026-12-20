import { useState, useEffect } from "react";
import { Loader2, Download, ExternalLink, FileText, BookOpen, CheckCircle2, Search, FileCheck2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import BrainMascot from "@/components/brain/BrainMascot";

const SUBJECT_LABELS = {
  maths: "Mathématiques", physique: "Physique-Chimie", spc: "Physique-Chimie", svt: "SVT",
  histgeo: "Histoire-Géographie", francais: "Français", langues: "Langues vivantes",
};

// ── Mapping EXCLUSIF des sources par matière (routing correct) ──
function officialSources(level, subject) {
  const exam = level === "3e" ? "Brevet" : "Baccalauréat";
  const norm = subject === "spc" ? "physique" : subject;
  const subj = SUBJECT_LABELS[subject] || subject;
  switch (norm) {
    case "maths":
      return [
        { name: "APMEP", desc: `${exam} — Mathématiques (annales & corrigés)`, url: "https://www.apmep.fr/" },
        { name: "Toupty", desc: "Exercices & sujets corrigés de maths", url: "https://www.toupty.com/" },
        { name: "Éduscol", desc: "Ressources officielles — Mathématiques", url: "https://eduscol.education.fr/numerique/mathematiques" },
      ];
    case "physique":
      return [
        { name: "Labolycée", desc: "Annales corrigées — Physique-Chimie", url: "https://www.labolycee.org/" },
        { name: "Éduscol", desc: "Ressources officielles — Physique-Chimie", url: "https://eduscol.education.fr/numerique/physique-chimie" },
      ];
    case "svt":
      return [
        { name: "SVT au Lycée", desc: "Annales & sujets — SVT (Académie de Nice)", url: "https://www.pedagogie.ac-nice.fr/svt/" },
        { name: "Éduscol", desc: "Ressources officielles — SVT", url: "https://eduscol.education.fr/numerique/svt" },
        { name: "Sujets Bac SVT", desc: "Sujets de Bac SVT corrigés", url: "https://www.sujetsdebac.fr/svt" },
      ];
    case "histgeo":
      return [
        { name: "Sujetdebac", desc: "Annales — Histoire-Géographie", url: "https://www.sujetsdebac.fr/histoire-geographie" },
        { name: "Éduscol", desc: "Ressources officielles — HG-EMC", url: "https://eduscol.education.fr/numerique/histoire-geographie" },
      ];
    default:
      return [
        { name: "Sujetdebac", desc: `${exam} — ${subj}`, url: "https://www.sujetsdebac.fr/" },
        { name: "Éduscol", desc: "Ressources officielles", url: "https://eduscol.education.fr/" },
      ];
  }
}

function aiSourceHint(subject) {
  const norm = subject === "spc" ? "physique" : subject;
  switch (norm) {
    case "maths": return "apmep.fr, toupty.com, eduscol.education.fr, education.gouv.fr";
    case "physique": return "labolycee.org, eduscol.education.fr, education.gouv.fr";
    case "svt": return "svt.ac-nice.fr, sujetsdebac.fr/svt, eduscol.education.fr, education.gouv.fr (SVT uniquement, JAMAIS apmep.fr)";
    case "histgeo": return "sujetsdebac.fr, eduscol.education.fr, education.gouv.fr";
    default: return "sujetsdebac.fr, eduscol.education.fr, education.gouv.fr";
  }
}

function isDirectPdf(url) {
  if (!url) return false;
  return /\.pdf(\?|$|#)/i.test(url) || /education\.gouv\.fr\/media\/\d+\/download/i.test(url) || /eduscol\.education\.gouv\.fr\/sites\/default\/files\/document\/.*\.pdf/i.test(url);
}

// ── VRAIS sujets officiels (Éducation Nationale) — base locale PMTC ──
// PDFs complets multi-pages avec énoncés, documents d'appui et questions problématisées.
const REAL_OFFICIAL_PDFS = [
  // Baccalauréat — spécialités (lycée)
  { id: "bac_svt_2024_metro", subject: "svt", level: "lycee", titre: "Bac SVT 2024 — Métropole (Jour 1)", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/195650/download", url_correction: null, pages: 8 },
  { id: "bac_svt_2024_asie", subject: "svt", level: "lycee", titre: "Bac SVT 2024 — Asie (11 juin)", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/195475/download", url_correction: null, pages: 8 },
  { id: "bac_physique_2024", subject: "physique", level: "lycee", titre: "Bac Physique-Chimie 2024 — Jour 1", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/195364/download", url_correction: null, pages: 12 },
  { id: "bac_maths_2024", subject: "maths", level: "lycee", titre: "Bac Mathématiques 2024 — Jour 2", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/195452/download", url_correction: null, pages: 7 },
  { id: "bac_maths_2025", subject: "maths", level: "lycee", titre: "Bac Mathématiques 2025 — Métropole", annee: "2025", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/227823/download", url_correction: null, pages: 7 },
  // DNB — Brevet (3ème)
  { id: "dnb_maths_2023", subject: "maths", level: "3e", titre: "DNB 2023 — Mathématiques", annee: "2023", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/156287/download", url_correction: null, pages: 6 },
  { id: "dnb_sciences_2023", subject: "sciences", level: "3e", titre: "DNB 2023 — Sciences (Physique-Chimie + SVT)", annee: "2023", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/155789/download", url_correction: null, pages: 7 },
  { id: "dnb_sciences_2024", subject: "sciences", level: "3e", titre: "DNB 2024 — Sciences (Physique-Chimie + SVT)", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/media/195320/download", url_correction: null, pages: 8 },
  // DNB — Français (Brevet 3e)
  { id: "dnb_francais_2024", subject: "francais", level: "3e", titre: "DNB 2024 — Français (Compréhension & Grammaire)", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/sites/default/files/document/Dipl%C3%B4me%20national%20du%20brevet%202024%20-%20Fran%C3%A7ais%20:%20compr%C3%A9hension%20et%20comp%C3%A9tences%20d%E2%80%99interpr%C3%A9tation%20-%20grammaire%20et%20comp%C3%A9tences%20linguistiques-401880.pdf", url_correction: null, pages: 4 },
  // DNB — Histoire-Géographie & EMC (Brevet 3e)
  { id: "dnb_histgeo_2024", subject: "histgeo", level: "3e", titre: "DNB 2024 — Histoire-Géographie & EMC", annee: "2024", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/sites/default/files/document/Dipl%C3%B4me%20national%20du%20brevet%202024%20-%20Histoire-G%C3%A9ographie%20:%20Enseignement%20moral%20et%20civique-401868.pdf", url_correction: null, pages: 7 },
  { id: "dnb_histgeo_2024_eduscol", subject: "histgeo", level: "3e", titre: "DNB 2024 — Histoire-Géo (sujet Eduscol)", annee: "2024", source: "Eduscol", url_sujet: "https://eduscol.education.gouv.fr/sites/default/files/document/24genhgemcme1pdf-110313.pdf", url_correction: null, pages: 7 },
  { id: "dnb_histgeo_2026", subject: "histgeo", level: "3e", titre: "DNB 2026 — Histoire-Géo & EMC (série générale)", annee: "2026", source: "Éducation Nationale", url_sujet: "https://www.education.gouv.fr/sites/default/files/document/diplome-national-du-brevet-2026-histoire-geographie-enseignement-moral-et-civique-serie-generale.pdf", url_correction: null, pages: 7 },
];

// Mnémotechnique statique par matière (fallback si l'IA n'en fournit pas)
function staticMnemonic(subject, chapter) {
  const norm = subject === "spc" ? "physique" : subject;
  const c = chapter?.title || "ce chapitre";
  switch (norm) {
    case "svt": return `🧠 Astuce mémoire pour « ${c} » : « T.A.B. » — Terre, Atmosphère, Biosphère, les 3 enveloppes externes à relier dans tes schémas.`;
    case "physique": return `🧠 Astuce mémoire pour « ${c} » : « U = R × I » (loi d'Ohm) — retiens l'ordre U-R-I comme « Un Radiateur Intense ».`;
    case "maths": return `🧠 Astuce mémoire pour « ${c} » : Pythagore → « Carré de l'hypoténuse = somme des carrés des deux autres côtés ».`;
    case "histgeo": return `🧠 Astuce mémoire pour « ${c} » : « C.D.C. » — Causes, Déclencheur, Conséquences pour analyser tout événement.`;
    case "francais": return `🧠 Astuce mémoire pour « ${c} » : « Q.F.P.C. » — Qui, Fait Quoi, Pourquoi, Comment pour résumer un texte.`;
    case "langues": return `🧠 Astuce mémoire pour « ${c} » : « S.V.O. » — Sujet + Verbe + Objet pour construire tes phrases en langue vivante.`;
    default: return `🧠 Astuce mémoire pour « ${c} » : structure tes idées en 3 axes pour retenir l'essentiel.`;
  }
}

// Sélection d'un VRAI sujet officiel dans la base locale (par matière + niveau)
function catalogFallback(level, subject) {
  const norm = subject === "spc" ? "physique" : subject;
  const isLycee = ["2nde", "1re", "Ter"].includes(level);
  let pool;
  if (!isLycee) {
    if (norm === "maths") pool = REAL_OFFICIAL_PDFS.filter(e => e.id.startsWith("dnb_maths"));
    else if (norm === "physique" || norm === "svt") pool = REAL_OFFICIAL_PDFS.filter(e => e.id.startsWith("dnb_sciences"));
    else if (norm === "francais") pool = REAL_OFFICIAL_PDFS.filter(e => e.id.startsWith("dnb_francais"));
    else if (norm === "histgeo") pool = REAL_OFFICIAL_PDFS.filter(e => e.id.startsWith("dnb_histgeo"));
    else pool = []; // langues — aucun sujet officiel en base
  } else {
    pool = REAL_OFFICIAL_PDFS.filter(e => e.subject === norm && e.level === "lycee");
  }
  return pool.map(e => ({ ...e, local: true, mnemonic: staticMnemonic(subject, null) }));
}

export default function AnnalesPdfViewer({ level, subject, chapter, onBack, onComplete }) {
  const [aiResults, setAiResults] = useState(null);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("sujet");
  const [mnemonic, setMnemonic] = useState(null);
  const [searchingCorrige, setSearchingCorrige] = useState(false);
  const [corrigeMsg, setCorrigeMsg] = useState(null);
  const sources = officialSources(level, subject);

  useEffect(() => {
    let cancelled = false;
    async function search() {
      const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 1000));
      try {
        const exam = level === "3e" ? "Brevet (DNB, 3ème)" : "Baccalauréat";
        const res = await Promise.race([
          base44.integrations.Core.InvokeLLM({
            prompt: `Recherche sur Internet les VRAIS sujets d'annales officiels d'${exam} en ${SUBJECT_LABELS[subject] || subject} sur le chapitre "${chapter?.title}". Sources reconnues pour CETTE matière : ${aiSourceHint(subject)}. Exige des URLs DIRECTES vers des fichiers .pdf officiels (JAMAIS la page d'accueil d'un site, JAMAIS un listing HTML). Pour chaque sujet : titre, annee, source, url_sujet (URL .pdf directe), url_correction (URL .pdf directe ou null). Fournis aussi un "mnemonic" : un moyen mnémotechnique court et spécifique au chapitre "${chapter?.title}" pour aider l'élève à retenir la notion. Si tu n'as pas d'URL .pdf exacte et vérifiée, ne l'inclus pas. Si aucun sujet .pdf officiel n'existe pour ce chapitre précis, retourne un tableau vide. Réponds en JSON.`,
            add_context_from_internet: true,
            model: "gemini_3_flash",
            response_json_schema: {
              type: "object",
              properties: {
                sujets: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { titre: { type: "string" }, annee: { type: "string" }, source: { type: "string" }, url_sujet: { type: "string" }, url_correction: { type: "string" } },
                  },
                },
                mnemonic: { type: "string" },
              },
            },
          }), timeout]);
        if (cancelled) return;
        const list = (res?.sujets || []).filter(s => isDirectPdf(s.url_sujet) || isDirectPdf(s.url_correction));
        if (res?.mnemonic) setMnemonic(res.mnemonic);
        if (list.length) { setAiResults(list); setSelected(list[0]); }
        else { const fb = catalogFallback(level, subject); setAiResults(fb); setSelected(fb[0]); if (!mnemonic) setMnemonic(staticMnemonic(subject, chapter)); }
      } catch {
        if (!cancelled) { const fb = catalogFallback(level, subject); setAiResults(fb); setSelected(fb[0]); setMnemonic(staticMnemonic(subject, chapter)); }
      }
    }
    search();
    return () => { cancelled = true; };
  }, [level, subject, chapter?.title]);

  // Recherche du corrigé officiel (PDF direct) si non disponible
  async function handleVoirCorrige() {
    if (selected?.url_correction) { setView("correction"); return; }
    setSearchingCorrige(true); setCorrigeMsg(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Recherche le CORRIGÉ OFFICIEL (PDF direct) du sujet d'annales suivant : "${selected?.titre}" en ${SUBJECT_LABELS[subject] || subject} (${level === "3e" ? "Brevet" : "Bac"}). Chapitre : ${chapter?.title}. Sources : ${aiSourceHint(subject)}. Retourne UNIQUEMENT une URL .pdf directe vers le corrigé détaillé, ou null si introuvable. Réponds en JSON : { "url_correction": "..." }`,
        add_context_from_internet: true,
        model: "gemini_3_flash",
        response_json_schema: { type: "object", properties: { url_correction: { type: "string" } } },
      });
      const url = res?.url_correction;
      if (isDirectPdf(url)) {
        setSelected(prev => prev ? { ...prev, url_correction: url } : prev);
        setView("correction");
      } else {
        setCorrigeMsg("Aucun corrigé PDF officiel direct trouvé — consulte les sources officielles à gauche.");
      }
    } catch {
      setCorrigeMsg("Recherche du corrigé indisponible pour le moment.");
    }
    setSearchingCorrige(false);
  }

  const currentUrl = selected ? (view === "correction" ? selected.url_correction : selected.url_sujet) : null;
  const hasCorrection = !!selected?.url_correction;

  return (
    <div className="p-4 lg:p-6 min-h-full bg-[#FFF0F5]">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">📄</span>
          <div>
            <h2 className="font-heading font-bold text-lg text-[#2A1F45]">Annales {level === "3e" ? "Brevet" : "Bac"} — {SUBJECT_LABELS[subject] || subject}</h2>
            <p className="text-xs text-[#9575E8] font-body">{chapter?.title}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          {/* Left: subject-specific sources + chapter results */}
          <div className="lg:col-span-1 space-y-4">
            <div>
              <p className="text-xs font-bold text-[#9575E8] mb-2 px-1">🏛️ Sources officielles — {SUBJECT_LABELS[subject] || subject}</p>
              <div className="space-y-2">
                {sources.map(s => (
                  <a key={s.name} href={s.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 p-3 rounded-2xl border-2 border-[#DCD6F7] bg-white hover:border-[#A685E2] transition">
                    <ExternalLink className="w-4 h-4 text-[#A685E2] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2A1F45]">{s.name}</p>
                      <p className="text-[10px] text-[#9575E8] font-body truncate">{s.desc}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[#9575E8] mb-2 px-1 flex items-center gap-1">
                <Search className="w-3 h-3" /> Sujets PDF officiels
                {aiResults === null && <Loader2 className="w-3 h-3 animate-spin ml-auto" />}
              </p>
              {aiResults === null ? (
                <p className="text-[11px] text-[#9575E8] italic font-body px-1">Recherche d'un sujet officiel…</p>
              ) : aiResults.length === 0 ? (
                <p className="text-[11px] text-[#9575E8] italic font-body px-1">Aucun sujet disponible.</p>
              ) : (
                <div className="space-y-2">
                  {aiResults.map((s, i) => (
                    <button key={i} onClick={() => { setSelected(s); setView("sujet"); setCorrigeMsg(null); }}
                      className={`w-full text-left p-3 rounded-2xl border-2 transition ${selected === s ? "bg-[#DCD6F7]/40 border-[#A685E2]" : "bg-white border-[#DCD6F7] hover:border-[#A685E2]/60"}`}>
                      <p className="text-sm font-bold text-[#2A1F45] leading-tight">{s.titre || `Sujet ${i + 1}`}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {s.annee && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF59D] text-[#2A1F45]">{s.annee}</span>}
                        {s.source && <span className="text-[10px] font-body text-[#9575E8] flex items-center gap-0.5"><BookOpen className="w-2.5 h-2.5" />{s.source}</span>}
                        {s.local && <span className="text-[10px] font-bold text-[#A685E2] ml-auto">✓ Officiel</span>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bouton d'accès direct au corrigé officiel */}
            {selected && (
              <button
                onClick={handleVoirCorrige}
                disabled={searchingCorrige}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#A685E2] text-white text-sm font-bold shadow-lg hover:bg-[#9575E8] active:scale-95 transition disabled:opacity-60"
              >
                {searchingCorrige ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
                {hasCorrection ? "📄 Voir le Corrigé Officiel" : "📄 Rechercher le Corrigé Officiel"}
              </button>
            )}
            {corrigeMsg && <p className="text-[11px] text-[#9575E8] font-body px-1">{corrigeMsg}</p>}
          </div>

          {/* Right: PDF viewer — always a real official PDF, never a homepage */}
          <div className="lg:col-span-2">
            {selected && currentUrl ? (
              <div className="rounded-3xl border-2 border-[#DCD6F7] bg-white overflow-hidden shadow-lg">
                <div className="flex items-center gap-2 p-3 border-b border-[#DCD6F7] bg-[#F5F0FF]">
                  <FileText className="w-4 h-4 text-[#A685E2] shrink-0" />
                  <p className="text-xs font-bold text-[#2A1F45] flex-1 truncate">{selected.titre}</p>
                  {hasCorrection && (
                    <div className="flex rounded-xl bg-white border border-[#DCD6F7] p-0.5">
                      <button onClick={() => setView("sujet")} className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${view === "sujet" ? "bg-[#A685E2] text-white" : "text-[#9575E8]"}`}>Sujet</button>
                      <button onClick={() => setView("correction")} className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${view === "correction" ? "bg-[#A685E2] text-white" : "text-[#9575E8]"}`}>Corrigé</button>
                    </div>
                  )}
                  <a href={currentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFF59D] text-[#2A1F45] text-[11px] font-bold hover:scale-105 transition"><ExternalLink className="w-3 h-3" /> Onglet</a>
                  <a href={currentUrl} download className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFE169] text-[#2A1F45] text-[11px] font-bold hover:scale-105 transition"><Download className="w-3 h-3" /> PDF</a>
                </div>
                <iframe src={currentUrl} title="Sujet PDF officiel" className="w-full" style={{ height: "70vh" }} />
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-[#DCD6F7] bg-white flex flex-col items-center justify-center text-center p-4" style={{ height: "60vh" }}>
                <Loader2 className="w-8 h-8 animate-spin text-[#A685E2] mb-3" />
                <p className="text-sm font-bold text-[#2A1F45]">Recherche du sujet officiel…</p>
                <p className="text-xs text-[#9575E8] font-body mt-1">Un vrai sujet d'annale s'affiche ici dès qu'il est trouvé.</p>
              </div>
            )}

            {/* Carte mnémotechnique — Baby Yellow */}
            {mnemonic && (
              <motion.div
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-2xl border-2 border-[#FFE169] p-4 shadow-md"
                style={{ background: "#FFF59D" }}
              >
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#2A1F45] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#2A1F45] uppercase tracking-wide mb-1">Astuce mémoire</p>
                    <p className="text-sm text-[#2A1F45] font-body leading-relaxed">{mnemonic}</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="flex gap-2 mt-4">
              <button onClick={onBack} className="flex-1 py-3 rounded-2xl font-bold text-sm bg-white border-2 border-[#DCD6F7] text-[#2A1F45] hover:scale-[1.01] transition">← Autres modes</button>
              <button onClick={onComplete || onBack} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm bg-[#A685E2] text-white hover:scale-[1.01] transition"><CheckCircle2 className="w-4 h-4" /> J'ai révisé</button>
            </div>
          </div>
        </div>

        {/* Mascotte d'encouragement — bas à droite */}
        <div className="fixed bottom-6 right-6 z-40 pointer-events-none flex flex-col items-center gap-1" style={{ filter: "drop-shadow(0 -4px 12px rgba(0,0,0,0.18))" }}>
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
            <BrainMascot mood="happy" size={96} />
          </motion.div>
          <p className="text-[10px] font-bold text-[#2A1F45] bg-white/90 px-2 py-0.5 rounded-full border border-[#DCD6F7] shadow-sm">Tu gères ! 💪</p>
        </div>
      </div>
    </div>
  );
}