import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { X, Save, RotateCcw, Search } from "lucide-react";
import { getShopItems, saveOverride, resetOverrides, CATS } from "@/lib/shopOverrides";
import { toast } from "sonner";

export default function BoutiqueEditModal({ onClose, onSaved }) {
  const [items, setItems] = useState(() => getShopItems());
  const [filter, setFilter] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchSearch = !filter || item.name.toLowerCase().includes(filter.toLowerCase()) || item.id.toLowerCase().includes(filter.toLowerCase());
      const matchCat = !catFilter || item.cat === catFilter;
      return matchSearch && matchCat;
    });
  }, [items, filter, catFilter]);

  function updateItem(id, field, value) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }

  function handleSave(item) {
    saveOverride(item.id, { name: item.name, cat: item.cat, imageUrl: item.imageUrl });
    toast.success(`"${item.name}" sauvegardé ✓`);
    onSaved?.();
  }

  function handleResetAll() {
    if (!confirm("Réinitialiser tous les noms/catégories/images d'origine ? Les corrections seront perdues.")) return;
    resetOverrides();
    setItems(getShopItems());
    toast.success("Données réinitialisées");
    onSaved?.();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden"
        style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-gradient-to-r from-amber-500 to-orange-500">
          <div className="text-white">
            <p className="font-heading font-bold text-sm">🛠️ Mode Édition — Fix Noms & Images</p>
            <p className="text-[10px] text-white/80">Modifie le nom, la catégorie et l'image de chaque produit</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetAll}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Tout réinitialiser
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 bg-slate-50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Rechercher un produit…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-amber-400"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 focus:outline-none focus:border-amber-400"
          >
            <option value="">Toutes catégories</option>
            {CATS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:border-amber-300 transition bg-white">
              {/* Image preview */}
              <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }} />
                ) : (
                  <span className="text-3xl" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>{item.emoji}</span>
                )}
              </div>

              {/* Editable fields */}
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Nom</label>
                  <input
                    value={item.name}
                    onChange={(e) => updateItem(item.id, "name", e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Catégorie</label>
                  <select
                    value={item.cat}
                    onChange={(e) => updateItem(item.id, "cat", e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 focus:outline-none focus:border-amber-400"
                  >
                    {CATS.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Image URL</label>
                  <input
                    value={item.imageUrl || ""}
                    onChange={(e) => updateItem(item.id, "imageUrl", e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Save button */}
              <button
                onClick={() => handleSave(item)}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shrink-0"
              >
                <Save className="w-3.5 h-3.5" /> Sauver
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-sm text-slate-400 py-8">Aucun produit ne correspond.</p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 text-center">
          <p className="text-xs text-slate-400">
            Les corrections sont sauvegardées dans le navigateur (localStorage). Le bouton "Sauver" enregistre chaque produit individuellement.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}