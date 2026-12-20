// BDAdminPanel — Back-office for editing BD episode captions.
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BDAdminPanel({ episodes, onBack }) {
  const [selectedEp, setSelectedEp] = useState(null);
  const [editedCases, setEditedCases] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function openEpisode(ep) {
    setSelectedEp(ep);
    setEditedCases(ep.cases?.map(c => ({ ...c })) || []);
    setSaved(false);
  }

  function updateCaption(idx, value) {
    setEditedCases(prev => prev.map((c, i) => i === idx ? { ...c, caption: value } : c));
    setSaved(false);
  }

  async function save() {
    if (!selectedEp) return;
    setSaving(true);
    try {
      await base44.entities.BDEpisode.update(selectedEp.id, { cases: editedCases });
      setSaved(true);
      setSelectedEp({ ...selectedEp, cases: editedCases });
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  }

  if (selectedEp) {
    return (
      <div className="min-h-full bg-background">
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSelectedEp(null)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-card border border-border hover:border-primary/40 transition">
            <ArrowLeft className="w-4 h-4" /> Épisodes
          </button>
          <h2 className="font-heading font-bold text-sm text-foreground truncate flex-1 text-center px-2">{selectedEp.title}</h2>
          <button
            onClick={save}
            disabled={saving || saved}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition ${saved ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground hover:scale-105"} disabled:opacity-50`}
          >
            {saved ? <><Check className="w-4 h-4" /> Sauvé</> : <><Save className="w-4 h-4" /> {saving ? "..." : "Sauver"}</>}
          </button>
        </div>

        <div className="p-4 max-w-2xl mx-auto space-y-4">
          {editedCases?.map((c, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex gap-3">
                <img src={c.image_url} alt={`Case ${i + 1}`} className="w-28 h-28 object-cover flex-shrink-0" />
                <div className="flex-1 p-3">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Case {i + 1} — Légende</label>
                  <textarea
                    value={c.caption || ""}
                    onChange={e => updateCaption(i, e.target.value)}
                    rows={3}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground resize-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 outline-none"
                    placeholder="Saisis la légende narrative..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-background p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-card border border-border hover:border-primary/40 transition">
          <ArrowLeft className="w-4 h-4" /> Galerie
        </button>
        <h1 className="font-heading font-bold text-lg text-foreground">Gestion des BD</h1>
      </div>

      <div className="space-y-3">
        {episodes.map((ep, i) => (
          <motion.button
            key={ep.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => openEpisode(ep)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:border-primary/40 transition text-left"
          >
            <img src={ep.cases?.[0]?.image_url} alt="" className="w-16 h-16 rounded-lg object-cover" />
            <div className="flex-1 min-w-0">
              <p className="font-heading font-bold text-sm text-foreground truncate">{ep.title}</p>
              <p className="text-xs text-muted-foreground">Saison {ep.season} · Ep {ep.episode_number} · {ep.cases?.length || 0} cases</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}