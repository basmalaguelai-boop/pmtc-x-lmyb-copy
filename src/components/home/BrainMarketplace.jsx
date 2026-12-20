import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, ShoppingBag, X, Check, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { SHOP_ITEMS, CATS, MOOD_CONFIG } from "@/lib/brainShopData";
import { useBrainState } from "@/hooks/useBrainState";
import BrainAvatar from "@/components/brain/BrainAvatar";
import PurchaseSuccessOverlay from "@/components/brain/PurchaseSuccessOverlay";
import ItemVisual from "@/components/brain/ItemVisual";

export default function BrainMarketplace() {
  const { coins, owned, equipped, mood, lastPurchase, buyItem, toggleEquip, clearPurchase } = useBrainState();
  const [showShop, setShowShop] = useState(false);
  const [selectedCat, setSelectedCat] = useState("skin");

  const mc = MOOD_CONFIG[mood];
  const filteredItems = SHOP_ITEMS.filter(i => i.cat === selectedCat);

  return (
    <section className="px-6 pb-16 relative" style={{ zIndex: 1 }}>
      <div className="max-w-5xl mx-auto">
        <div className="rounded-3xl p-6 shadow-xl border-2" style={{ background: "linear-gradient(135deg, #F5F3FF, #EFF6FF)", borderColor: "#DDD6FE" }}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Mascot display */}
            <BrainAvatar equipped={equipped} mood={mood} size={90} />

            {/* Info + actions */}
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-heading font-bold text-lg mb-1" style={{ color: "#4C1D95" }}>Le Cerveau 🧠</h3>
              <p className="text-sm font-body mb-3 dyslexia-hide" style={{ color: mc.color }}>{mc.msg}</p>
              <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-sm" style={{ background: "#FEF3C7", color: "#92400E" }}>
                  <Coins className="w-4 h-4" /> {coins} Coins
                </div>
                <button
                  onClick={() => setShowShop(true)}
                  className="flex items-center gap-2 px-5 py-2 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-105"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
                >
                  <ShoppingBag className="w-4 h-4" /> Boutique
                </button>
                <Link
                  to="/mon-cerveau"
                  className="flex items-center gap-2 px-5 py-2 rounded-2xl font-bold text-sm transition hover:scale-105"
                  style={{ background: "#FCE7F3", color: "#9D174D", border: "2px solid #FBCFE8" }}
                >
                  <Home className="w-4 h-4" /> Sa chambre
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shop modal */}
      <AnimatePresence>
        {showShop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowShop(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-white" />
                  <h3 className="font-heading font-bold text-white">Boutique du Cerveau</h3>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white">
                    <Coins className="w-3.5 h-3.5" /> {coins}
                  </div>
                  <button onClick={() => setShowShop(false)} className="p-1.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex gap-1 p-3 border-b overflow-x-auto">
                {CATS.map(c => {
                  const CatIcon = c.icon;
                  return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCat(c.id)}
                    className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${selectedCat === c.id ? "bg-violet-500 text-white" : "bg-violet-50 text-violet-600"}`}
                  >
                    <CatIcon className="w-3.5 h-3.5" /> {c.label}
                  </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
                {filteredItems.map(item => {
                  const isOwned = owned.includes(item.id);
                  const isEquipped = equipped[item.cat] === item.id;
                  return (
                    <div key={item.id} className="rounded-2xl border-2 p-4 text-center" style={{ borderColor: isEquipped ? "#7C3AED" : "#E5E7EB", background: isEquipped ? "#F5F3FF" : "#FAFAFA" }}>
                      <div className="text-4xl mb-2 flex items-center justify-center h-14 overflow-hidden">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain" draggable={false} />
                          : <span style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>{item.emoji}</span>}
                      </div>
                      <p className="text-xs font-bold mb-1 text-slate-700">{item.name}</p>
                      <div className="flex items-center justify-center gap-1 text-xs font-bold mb-2" style={{ color: "#92400E" }}>
                        <Coins className="w-3 h-3" /> {item.price}
                      </div>
                      {isOwned ? (
                        <button
                          onClick={() => toggleEquip(item)}
                          className={`w-full py-2 rounded-xl text-xs font-bold transition ${isEquipped ? "bg-violet-500 text-white" : "bg-violet-100 text-violet-600 hover:bg-violet-200"}`}
                        >
                          {isEquipped ? <><Check className="w-3 h-3 inline mr-1" />Équipé</> : "Équiper"}
                        </button>
                      ) : (
                        <button
                          onClick={() => buyItem(item)}
                          disabled={coins < item.price}
                          className="w-full py-2 rounded-xl text-xs font-bold transition disabled:opacity-40 bg-amber-400 text-white hover:bg-amber-500"
                        >
                          Acheter
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Purchase success animation */}
      <PurchaseSuccessOverlay item={lastPurchase} onClose={clearPurchase} />
    </section>
  );
}