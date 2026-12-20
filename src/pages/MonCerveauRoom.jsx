// MonCerveauRoom — cozy virtual room with swappable models and mood-based atmosphere.
// Uses RoomScene for distinct room designs per model (NOT just color swaps).

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Coins, ShoppingBag, ArrowLeft, Sparkles, Heart, LayoutGrid, X, Home } from "lucide-react";
import { useBrainState } from "@/hooks/useBrainState";
import { useLanguage } from "@/lib/LanguageContext";
import { MOOD_CONFIG, ROOM_MODELS, SITTING_POSE, SHOP_ITEMS, FURNITURE_POSITIONS } from "@/lib/brainShopData";
import BrainAvatar from "@/components/brain/BrainAvatar";
import RoomScene from "@/components/brain/RoomScene";
import DraggableFurniture from "@/components/brain/DraggableFurniture";
import { getSheet } from "@/lib/decoSheets";
import { base44 } from "@/api/base44Client";

export default function MonCerveauRoom() {
  const { coins, owned, equipped, mood } = useBrainState();
  const { t } = useLanguage();
  const mc = MOOD_CONFIG[mood] || MOOD_CONFIG.neutral;
  const [roomModel, setRoomModel] = useState(() => localStorage.getItem("room_model") || "style1");
  // Brain anchor (sits on the current sheet's pouf) — data-driven per style.
  const brainAnchor = getSheet(roomModel).brain;

  // Owned room items (furniture, pets, deco, accessories) — ALL placeable.
  const ownedRoomItems = (owned || [])
    .map((id) => SHOP_ITEMS.find((i) => i.id === id))
    .filter((i) => i && ["furniture", "pet", "deco", "acc", "casque"].includes(i.cat));
  const [placedIds, setPlacedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("room_placed") || "null");
      if (Array.isArray(saved)) return saved;
    } catch {}
    return ownedRoomItems.map((i) => i.id);
  });
  // Auto-place any newly purchased room items.
  useEffect(() => {
    const ownedIds = ownedRoomItems.map((i) => i.id);
    setPlacedIds((prev) => {
      const newItems = ownedIds.filter((id) => !prev.includes(id));
      if (newItems.length === 0) return prev;
      return [...prev, ...newItems];
    });
  }, [owned]);
  useEffect(() => { localStorage.setItem("room_placed", JSON.stringify(placedIds)); }, [placedIds]);
  function togglePlaced(id) {
    setPlacedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  // Adjustable accessory positions (hat / glasses) — persisted per category.
  const [accessoryOffsets, setAccessoryOffsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem("accessory_offsets") || "{}") || {}; } catch { return {}; }
  });
  function setAccessoryOffset(cat, off) {
    setAccessoryOffsets((prev) => {
      const next = { ...prev, [cat]: off };
      localStorage.setItem("accessory_offsets", JSON.stringify(next));
      return next;
    });
  }

  const [showModelPicker, setShowModelPicker] = useState(false);
  const [tasks, setTasks] = useState([]);

  const model = ROOM_MODELS.find(m => m.id === roomModel) || ROOM_MODELS[0];

  useEffect(() => {
    base44.entities.StudyTask.list("-due_date", 5)
      .then(data => setTasks(data.filter(tk => !tk.completed).slice(0, 4)))
      .catch(() => setTasks([]));
  }, []);

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  function changeModel(id) {
    setRoomModel(id);
    localStorage.setItem("room_model", id);
    setShowModelPicker(false);
  }

  return (
    <div className="min-h-full p-4 lg:p-6 bg-background">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 max-w-5xl mx-auto">
        <Link to="/" className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105 bg-card border border-border text-foreground">
          <ArrowLeft className="w-4 h-4" /> {t("nav.home")}
        </Link>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl font-bold text-sm" style={{ background: "#FEF3C7", color: "#92400E" }}>
          <Coins className="w-4 h-4" /> {coins}
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-4 max-w-5xl mx-auto">
        <h1 className="font-heading text-2xl lg:text-3xl font-bold mb-1 text-foreground">{t("room.title")}</h1>
        <p className="text-sm text-muted-foreground font-body">{t("room.subtitle")}</p>
      </div>

      {/* Room canvas */}
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white mx-auto w-full max-w-3xl"
          style={{ aspectRatio: "5 / 4", background: "#F5EEDC" }}
        >
          {/* Room scene — distinct furniture per model */}
          <RoomScene model={model} tasks={tasks} today={today} t={t} />

          {/* Owned room items (furniture + pets) — all draggable on the floor */}
          {ownedRoomItems.filter((it) => placedIds.includes(it.id)).map((item, idx) => {
            const pos = FURNITURE_POSITIONS[item.id] || { x: 6 + (idx % 4) * 16, y: 8 + Math.floor(idx / 4) * 14, size: 50 };
            return (
              <DraggableFurniture key={item.id} item={item} defaultPos={pos} storageKey={`room_pos_${item.id}`} />
            );
          })}

          {/* Brain character + speech bubble grouped so the bubble always follows the brain */}
          <div className="absolute z-20" style={{ bottom: brainAnchor.bottom, left: brainAnchor.left, transform: "translateX(-50%)" }}>
            <div className="relative" style={{ width: brainAnchor.size, height: brainAnchor.size }}>
              <BrainAvatar equipped={equipped} mood={mood} size={brainAnchor.size} showMood={false} float={false} showPet={false} pose={brainAnchor.pose ?? undefined} glasses={brainAnchor.glasses} editable accessoryOffsets={accessoryOffsets} onAccessoryOffset={setAccessoryOffset} />

              {/* Speech bubble — anchored to the right of the brain's head, moves with it */}
              <motion.div
                initial={{ opacity: 0, x: -8, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 280, damping: 18 }}
                className="absolute z-30"
                style={{ left: "72%", top: "30%", maxWidth: 135 }}
              >
                <div
                  className="relative rounded-[1.4rem] px-3.5 py-2.5"
                  style={{
                    background: "#FFFDF5",
                    border: `2.5px solid ${mc.color}`,
                    boxShadow: `0 8px 18px rgba(0,0,0,0.12), 0 2px 6px ${mc.color}22`,
                  }}
                >
                  <p className="text-[10.5px] font-body leading-snug font-medium" style={{ color: "#3B2F2F" }}>
                    <span style={{ color: mc.color }} className="font-bold">{mc.emoji}</span> {mc.msg}
                  </p>
                  {/* Tail — points left, directly toward the brain's face */}
                  <span
                    className="absolute"
                    style={{
                      left: -10, top: "55%",
                      width: 0, height: 0,
                      borderTop: "7px solid transparent",
                      borderBottom: "7px solid transparent",
                      borderRight: `12px solid ${mc.color}`,
                    }}
                  />
                  <span
                    className="absolute"
                    style={{
                      left: -7, top: "55%",
                      width: 0, height: 0,
                      borderTop: "5px solid transparent",
                      borderBottom: "5px solid transparent",
                      borderRight: "9px solid #FFFDF5",
                    }}
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Mood badge */}
          <div className="absolute top-3 left-3 z-30">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-md" style={{ background: mc.color + "20", color: mc.color }}>
              <span>{mc.emoji}</span> {mc.label}
            </div>
          </div>

          {/* Boutique shortcut — inside room canvas, bottom-left */}
          <Link
            to="/boutique"
            aria-label="Aller à la boutique"
            className="absolute bottom-3 left-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-md transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-400"
            style={{ background: "linear-gradient(135deg,#7C3AED,#6D28D9)", color: "white" }}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Boutique
          </Link>

          {/* Room model picker */}
          <button onClick={() => setShowModelPicker(true)}
            className="absolute bottom-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-md transition hover:scale-105"
            style={{ background: "white", color: "#6D28D9" }}>
            <LayoutGrid className="w-3.5 h-3.5" /> {model.emoji} {model.name}
          </button>

          {/* Model picker overlay */}
          <AnimatePresence>
            {showModelPicker && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 z-40 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }}>
                <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                  className="max-w-sm w-full rounded-3xl bg-white p-5 shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading font-bold text-sm" style={{ color: "#4C1D95" }}>{t("room.modelPicker")}</h3>
                    <button onClick={() => setShowModelPicker(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4 text-slate-400" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {ROOM_MODELS.map(m => (
                      <motion.button key={m.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => changeModel(m.id)}
                        className="rounded-2xl p-4 text-left transition border-2"
                        style={{ background: m.wallColor, borderColor: roomModel === m.id ? "#7C3AED" : "transparent", minHeight: 80 }}>
                        <span className="text-2xl block mb-1">{m.emoji}</span>
                        <p className="font-heading font-bold text-xs" style={{ color: m.isDark ? "white" : "#4C1D95" }}>{m.name}</p>
                        {roomModel === m.id && <p className="text-[10px] mt-1 font-bold" style={{ color: "#7C3AED" }}>✓</p>}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Inventory strip — place owned furniture/pets in the room */}
        {ownedRoomItems.length > 0 && (
          <div className="mt-4 rounded-2xl bg-card border border-border p-3">
            <p className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" /> Inventaire — clique pour placer / retirer dans la chambre
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {ownedRoomItems.map((item) => {
                const placed = placedIds.includes(item.id);
                return (
                  <button key={item.id} onClick={() => togglePlaced(item.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl border-2 transition shrink-0 ${placed ? "border-violet-500 bg-violet-50" : "border-border bg-muted hover:opacity-80"}`}
                    title={item.name}>
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.name} className="w-7 h-7 object-contain" draggable={false} style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }} />
                      : <span className="text-2xl" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>{item.emoji}</span>}
                    <span className="text-[10px] font-body text-muted-foreground whitespace-nowrap">{item.name}</span>
                    <span className={`text-[9px] font-bold ${placed ? "text-violet-600" : "text-slate-400"}`}>{placed ? "Placé ✓" : "Placer"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action bar */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Link to="/boutique" className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
            <ShoppingBag className="w-4 h-4" /> {t("room.shop")}
          </Link>
          <Link to="/tutor" className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition hover:scale-[1.02] bg-card border border-border text-foreground">
            <Sparkles className="w-4 h-4" /> {t("room.study")}
          </Link>
        </div>

        {/* Tips */}
        <div className="mt-4 rounded-2xl p-4 text-center" style={{ background: "#FEF9C3", border: "2px solid #FDE68A" }}>
          <p className="text-xs font-body text-amber-800 flex items-center justify-center gap-1.5">
            <Heart className="w-3.5 h-3.5" /> {t("room.tip")}
          </p>
        </div>
      </div>
    </div>
  );
}