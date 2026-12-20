import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ShoppingBag, Package, Home, Check, Plus, Wrench, Bed } from "lucide-react";
import { CATS } from "@/lib/brainShopData";
import { getShopItems } from "@/lib/shopOverrides";
import { useBrainState } from "@/hooks/useBrainState";
import PurchaseSuccessOverlay from "@/components/brain/PurchaseSuccessOverlay";
import BoutiqueEditModal from "@/components/boutique/BoutiqueEditModal";

const CAT_ACCENT = {
  skin: "#7C3AED",
  hat: "#F59E0B",
  glasses: "#0EA5E9",
  pet: "#10B981",
  furniture: "#EC4899",
  deco: "#8B5CF6",
  acc: "#F97316",
  casque: "#6366F1",
};

export default function Boutique() {
  const { coins, owned, equipped, lastPurchase, buyItem, toggleEquip, clearPurchase, addCoins } = useBrainState();
  const navigate = useNavigate();
  const [view, setView] = useState("shop");
  const [showEditModal, setShowEditModal] = useState(false);
  const [overrideVersion, setOverrideVersion] = useState(0); // bump to refetch merged items

  // Use merged items (SHOP_ITEMS + localStorage overrides) — re-read when overrides change
  const allItems = useMemo(() => getShopItems(), [overrideVersion]);

  function handleGoToRoom(item) {
    if (!item) return;
    if (["skin", "hat", "glasses"].includes(item.cat)) toggleEquip(item);
    if (["furniture", "pet", "deco", "acc", "casque"].includes(item.cat)) {
      try {
        const placed = JSON.parse(localStorage.getItem("room_placed") || "[]");
        if (!placed.includes(item.id)) {
          placed.push(item.id);
          localStorage.setItem("room_placed", JSON.stringify(placed));
        }
      } catch {
        localStorage.setItem("room_placed", JSON.stringify([item.id]));
      }
    }
    clearPurchase();
    navigate("/mon-cerveau");
  }

  const [selectedCat, setSelectedCat] = useState("skin");

  const carrots = useMemo(() => {
    try {
      const s = JSON.parse(localStorage.getItem("brain_stats") || "{}");
      return s.streakCount || 0;
    } catch {
      return 0;
    }
  }, []);

  const filtered = allItems.filter((i) => i.cat === selectedCat);
  const ownedItems = allItems.filter((i) => owned.includes(i.id));

  return (
    <div className="min-h-full bg-background">
      {/* Top header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link to="/" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold bg-white border border-slate-200 text-slate-700 hover:scale-105 transition shrink-0">
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Accueil</span>
            </Link>
            <h1 className="font-heading font-bold text-lg text-slate-800 truncate">🛍️ Boutique</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {/* Mode Édition / Fix Noms */}
            <button
              onClick={() => setShowEditModal(true)}
              title="Mode Édition — Corriger les noms, catégories et images"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-700 text-white border border-slate-700 hover:bg-slate-800 transition"
            >
              <Wrench className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Fix Noms</span>
            </button>
            {/* Aller à la Chambre */}
            <Link
              to="/mon-cerveau"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white border border-transparent hover:scale-105 transition whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
            >
              <Bed className="w-3.5 h-3.5" /> <span>🛏️ Aller à la Chambre</span>
            </Link>
            <button onClick={() => setView("shop")} className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${view === "shop" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200"}`}>
              <ShoppingBag className="w-3.5 h-3.5 inline mr-1" /> Boutique
            </button>
            <button onClick={() => setView("inv")} className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${view === "inv" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200"}`}>
              <Package className="w-3.5 h-3.5 inline mr-1" /> Inventaire
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-amber-100 text-amber-700 border border-amber-200">
              <span>🪙</span> {coins}
            </div>
            <button onClick={() => addCoins(100)} title="Recevoir 100 coins" className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold text-white transition hover:scale-105 border-2 border-transparent" style={{ background: "linear-gradient(135deg,#F59E0B,#D97706)" }}>
              <Plus className="w-3.5 h-3.5" /> 100
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-orange-100 text-orange-700 border border-orange-200">
              <span>🥕</span> {carrots}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {view === "shop" ? (
          <div className="flex flex-col sm:flex-row gap-4">
            <aside className="sm:w-48 shrink-0">
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible rounded-3xl p-3 sm:sticky sm:top-20" style={{ background: "#E2E8F0" }}>
                {CATS.map((c) => {
                  const active = selectedCat === c.id;
                  const CatIcon = c.icon;
                  const accent = CAT_ACCENT[c.id];
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCat(c.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap border-2 transition shrink-0 ${active ? "text-white shadow-sm" : "bg-white/70 text-slate-600 border-transparent hover:bg-white"}`}
                      style={active ? { background: accent, borderColor: accent } : {}}
                    >
                      <CatIcon className="w-5 h-5 shrink-0" />
                      <span>{c.label}</span>
                      <span className={`ml-auto text-[10px] font-body px-1.5 py-0.5 rounded-full ${active ? "bg-white/25" : "bg-slate-200 text-slate-500"}`}>{allItems.filter((i) => i.cat === c.id).length}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="flex-1 rounded-3xl p-4 sm:p-6" style={{ background: "#E0F2FE" }}>
              <AnimatePresence mode="wait">
                <motion.div key={selectedCat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filtered.map((item, i) => {
                    const isOwned = owned.includes(item.id);
                    const isEquipped = equipped[item.cat] === item.id;
                    const canAfford = coins >= item.price;
                    const accent = CAT_ACCENT[item.cat];
                    return (
                      <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -4 }} className="relative rounded-2xl p-4 text-center bg-white border-2 border-slate-200 flex flex-col">
                        {(isOwned || isEquipped) && (
                          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: "#22C55E" }}>
                            <Check className="w-2.5 h-2.5" /> {isEquipped ? "Équipé" : "Acheté"}
                          </span>
                        )}
                        <div className="mx-auto mb-3 rounded-2xl flex items-center justify-center overflow-hidden" style={{ width: 84, height: 84, background: accent + "14", border: "1.5px solid " + accent + "33" }}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" draggable={false} style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }} />
                          ) : (
                            <span className="text-5xl" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>
                              {item.emoji}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-heading font-bold text-slate-800 mb-2 leading-tight">{item.name}</p>
                        <div className="flex items-center justify-center gap-1 text-sm font-bold mb-3 text-amber-600">
                          <span>🪙</span> {item.price}
                        </div>
                        {isOwned ? (
                          <button onClick={() => toggleEquip(item)} className="w-full py-2.5 rounded-xl text-xs font-bold transition border-2" style={isEquipped ? { background: "#22C55E", color: "white", borderColor: "transparent" } : { background: "#F1F5F9", color: "#334155", borderColor: "#E2E8F0" }}>
                            {isEquipped ? "Équipé" : "Équiper"}
                          </button>
                        ) : (
                          <button onClick={() => buyItem(item)} disabled={!canAfford} className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition hover:scale-[1.03] disabled:opacity-40 disabled:cursor-not-allowed border-2 border-transparent" style={{ background: canAfford ? accent : "#CBD5E1" }}>
                            {canAfford ? "Acheter" : "Coins insuffisants"}
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl p-4 sm:p-6" style={{ background: "#E0F2FE" }}>
            {ownedItems.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">📦</div>
                <h3 className="font-heading font-bold text-lg text-slate-800 mb-1">Inventaire vide</h3>
                <p className="text-sm text-slate-500">Achète des objets dans la boutique pour les voir ici.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {ownedItems.map((item, i) => {
                    const isEquipped = equipped[item.cat] === item.id;
                    const isRoomItem = ["furniture", "pet", "deco", "acc", "casque"].includes(item.cat);
                    const accent = CAT_ACCENT[item.cat];
                    return (
                      <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="relative rounded-2xl p-4 text-center bg-white border-2 border-slate-200 flex flex-col">
                        <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: "#22C55E" }}>
                          <Check className="w-2.5 h-2.5" /> Possédé
                        </span>
                        <div className="mx-auto mb-3 rounded-2xl flex items-center justify-center overflow-hidden" style={{ width: 84, height: 84, background: accent + "14", border: "1.5px solid " + accent + "33" }}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" draggable={false} style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }} />
                          ) : (
                            <span className="text-5xl" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>
                              {item.emoji}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-heading font-bold text-slate-800 mb-2 leading-tight">{item.name}</p>
                        {isRoomItem ? (
                          <Link to="/mon-cerveau" className="w-full py-2.5 rounded-xl text-xs font-bold text-white border-2 border-transparent hover:scale-[1.03] inline-block transition" style={{ background: "#0EA5E9" }}>
                            <Home className="w-3.5 h-3.5 inline mr-1" /> Placer dans ma chambre
                          </Link>
                        ) : (
                          <button onClick={() => toggleEquip(item)} className="w-full py-2.5 rounded-xl text-xs font-bold transition border-2" style={isEquipped ? { background: "#22C55E", color: "white", borderColor: "transparent" } : { background: "#F1F5F9", color: "#334155", borderColor: "#E2E8F0" }}>
                            {isEquipped ? "Équipé" : "Équiper"}
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                {ownedItems.some((i) => i.cat === "furniture" || i.cat === "pet") && (
                  <div className="mt-6 text-center">
                    <Link to="/mon-cerveau" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-white hover:scale-105 transition" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
                      <Home className="w-4 h-4" /> Ouvrir ma chambre
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <Link to="/mon-cerveau" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-white hover:scale-105 transition shadow-lg" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
            <Bed className="w-4 h-4" /> 🛏️ Aller à la Chambre
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400 font-body">
          <ShoppingBag className="w-3.5 h-3.5" /> Gagne des 🪙 en terminant des sessions Focus et des quiz.
        </div>
      </div>

      <PurchaseSuccessOverlay item={lastPurchase} onClose={clearPurchase} onGoToRoom={handleGoToRoom} />

      {/* Edit / Fix modal */}
      <AnimatePresence>
        {showEditModal && (
          <BoutiqueEditModal
            onClose={() => setShowEditModal(false)}
            onSaved={() => setOverrideVersion((v) => v + 1)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}