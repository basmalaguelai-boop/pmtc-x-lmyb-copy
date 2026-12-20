import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Lightbulb, Quote, BookOpen, Library } from "lucide-react";
import { OEUVRES, getOeuvresByLevel, getOeuvreById } from "@/lib/oeuvresData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STORAGE_KEY = "custom_arguments";
function loadCustom(key) { try { const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); return all[key] || []; } catch { return []; } }
function saveCustom(key, items) { try { const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); all[key] = items; localStorage.setItem(STORAGE_KEY, JSON.stringify(all)); } catch {} }

const LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "1ère" };

// Academic argumentation frames for Langues vivantes (oral & écrit)
const LANGUES_FRAMES = [
  { point: "Exprimer une opinion nuancée", example: "In my opinion / From my perspective / It seems to me that… although…" },
  { point: "Articuler et structurer le propos", example: "First and foremost… ; Moreover… ; Eventually…" },
  { point: "Concession & opposition", example: "While it is true that…, one must admit that…" },
  { point: "Cause & conséquence", example: "Owing to…, therefore… / As a result…" },
  { point: "Illustrer par un exemple", example: "For instance… / A case in point is…" },
  { point: "Conclure avec recul", example: "To sum up… / All in all, it seems clear that…" },
];
const LANGUES_VOCAB = [
  { term: "To what extent", def: "Dans quelle mesure — introduit une problématique" },
  { term: "Nowadays", def: "De nos jours — ancre le propos dans le présent" },
  { term: "On the one hand… on the other hand", def: "D'une part… d'autre part — structuration binaire" },
  { term: "To enable / to empower", def: "Permettre / donner les moyens — argument de capacité" },
  { term: "To outweigh", def: "L'emporter sur — comparaison avantages/inconvénients" },
  { term: "To foster / to hinder", def: "Favoriser / entraver — impact d'un phénomène" },
];

export default function ArgumentsSection({ chapter, subject, level, onBack }) {
  const isFrancais = subject === "francais";
  const isLangues = subject === "langues";
  const [selectedOeuvreId, setSelectedOeuvreId] = useState(null);
  const [customArgs, setCustomArgs] = useState([]);
  const [inputText, setInputText] = useState("");
  const [inputExample, setInputExample] = useState("");

  const oeuvres = isFrancais ? (level ? getOeuvresByLevel(LEVEL_MAP[level] || "3ème") : OEUVRES) : [];
  const oeuvre = isFrancais && selectedOeuvreId ? getOeuvreById(selectedOeuvreId) : null;
  const storageKey = isFrancais ? `oeuvre_${selectedOeuvreId || "none"}` : (chapter?.id || "default");

  useEffect(() => { setCustomArgs(loadCustom(storageKey)); }, [storageKey]);

  function handleAdd() {
    if (!inputText.trim()) return;
    const updated = [...customArgs, { point: inputText.trim(), example: inputExample.trim() || "—", custom: true }];
    setCustomArgs(updated); saveCustom(storageKey, updated); setInputText(""); setInputExample("");
  }
  function handleRemove(idx) { const u = customArgs.filter((_, i) => i !== idx); setCustomArgs(u); saveCustom(storageKey, u); }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-heading font-bold text-lg text-foreground">{chapter?.title}</h3>
          <p className="text-xs text-muted-foreground font-body">
            {isFrancais ? "Arguments & citations extraits de l'œuvre" : isLangues ? "Argumentation académique & vocabulaire" : "Arguments, clés de débat & citations"}
          </p>
        </div>
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/70 text-foreground font-bold transition">← Jeux</button>
      </div>

      {/* FRANÇAIS — Œuvre picker connected to the Répertoire des Œuvres */}
      {isFrancais && (
        <div className="rounded-2xl p-4 border-2 border-primary/30 bg-primary/5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><Library className="w-3 h-3" /> Œuvre au programme ({level || "tous niveaux"})</p>
          <Select value={selectedOeuvreId || ""} onValueChange={setSelectedOeuvreId}>
            <SelectTrigger className="bg-card"><SelectValue placeholder="Choisis une œuvre du Répertoire…" /></SelectTrigger>
            <SelectContent>
              {oeuvres.map(o => <SelectItem key={o.id} value={o.id}>{o.title} — {o.author}</SelectItem>)}
              {oeuvres.length === 0 && <SelectItem value={null} disabled>Aucune œuvre pour ce niveau</SelectItem>}
            </SelectContent>
          </Select>

          {oeuvre && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
              <div className="rounded-xl p-3 bg-card border border-border">
                <p className="text-sm font-bold text-foreground">{oeuvre.title} <span className="text-muted-foreground font-normal">· {oeuvre.author} ({oeuvre.year > 0 ? oeuvre.year : Math.abs(oeuvre.year) + " av. J.-C."})</span></p>
                <p className="text-xs text-muted-foreground font-body mt-1 leading-relaxed">{oeuvre.summary}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Thèmes & arguments clés</p>
                <div className="flex flex-wrap gap-1.5">
                  {(oeuvre.keyThemes || []).map((t, i) => (
                    <motion.span key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-secondary/40 text-secondary-foreground border border-secondary/60">{t}</motion.span>
                  ))}
                </div>
              </div>

              {oeuvre.citations && oeuvre.citations.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><Quote className="w-3 h-3" /> Citations de l'œuvre</p>
                  <div className="space-y-2">
                    {oeuvre.citations.map((c, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        className="rounded-2xl p-3 border-l-4 border-primary bg-card">
                        <p className="text-sm text-foreground font-body italic">« {c.text} »</p>
                        <p className="text-xs text-muted-foreground font-body mt-1">— {c.character || c.author || c.source}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}

      {/* LANGUES — Academic argumentation frames & vocabulary */}
      {isLangues && (
        <>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Cadres d'argumentation (oral & écrit)</p>
            <div className="space-y-2">
              {LANGUES_FRAMES.map((arg, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="rounded-2xl p-3 border-2 border-secondary/60 bg-secondary/10">
                  <p className="text-sm font-bold text-foreground font-body">💡 {arg.point}</p>
                  <p className="text-xs text-muted-foreground font-body italic mt-0.5">{arg.example}</p>
                </motion.div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Vocabulaire académique</p>
            <div className="grid sm:grid-cols-2 gap-2">
              {LANGUES_VOCAB.map((v, i) => (
                <div key={i} className="rounded-xl p-3 bg-card border border-border">
                  <p className="text-xs font-bold text-foreground">{v.term}</p>
                  <p className="text-[11px] text-muted-foreground font-body">{v.def}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Custom arguments (shared) */}
      {customArgs.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Tes arguments & exemples</p>
          <div className="space-y-2">
            {customArgs.map((arg, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                className="group relative rounded-2xl p-4 border-2 border-primary/30 bg-primary/5">
                <button onClick={() => handleRemove(i)} className="absolute top-2 right-2 p-1.5 rounded-lg text-destructive opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <p className="text-sm font-bold text-foreground font-body mb-1 pr-6">✏️ {arg.point}</p>
                {arg.example && <p className="text-xs text-muted-foreground font-body italic">Exemple : {arg.example}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl p-4 border-2 border-dashed border-border bg-card/50">
        <p className="text-xs font-bold text-foreground mb-3">➕ Ajoute ton propre argument ou exemple</p>
        <div className="space-y-2">
          <input value={inputText} onChange={e => setInputText(e.target.value)} placeholder="Ton argument ou notion clé…"
            className="w-full px-3 py-2 rounded-xl text-sm font-body bg-background border border-border focus:border-primary outline-none" />
          <input value={inputExample} onChange={e => setInputExample(e.target.value)} placeholder="Exemple illustratif (optionnel)…"
            className="w-full px-3 py-2 rounded-xl text-sm font-body bg-background border border-border focus:border-primary outline-none" />
          <button onClick={handleAdd} disabled={!inputText.trim()}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold transition hover:scale-[1.01] disabled:opacity-40">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}