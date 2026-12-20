import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, PenLine, ArrowRight } from "lucide-react";

// ── Mind Map hover preview — 5s loop: central node + 3 children with pink curves ──
function MindMapPreview() {
  return (
    <svg viewBox="0 0 200 110" className="w-full h-full">
      {/* edges (pink solid curves) */}
      <motion.path d="M100,55 Q78,32 48,26" fill="none" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 5, repeat: Infinity, times: [0, 0.3, 0.82, 1] }} />
      <motion.path d="M100,55 Q122,32 152,26" fill="none" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 5, repeat: Infinity, times: [0.12, 0.42, 0.82, 1] }} />
      <motion.path d="M100,55 Q100,78 100,92" fill="none" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 5, repeat: Infinity, times: [0.24, 0.54, 0.82, 1] }} />
      {/* central topic node */}
      <motion.circle cx="100" cy="55" r="15" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.5"
        animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 5, repeat: Infinity }}
        style={{ transformOrigin: "100px 55px" }} />
      {/* child nodes — pop in sequentially */}
      <motion.circle cx="48" cy="26" r="9" fill="#FFF8C9" stroke="#F59E0B" strokeWidth="2"
        animate={{ scale: [0, 1, 1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0.28, 0.38, 0.82, 1] }}
        style={{ transformOrigin: "48px 26px" }} />
      <motion.circle cx="152" cy="26" r="9" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2"
        animate={{ scale: [0, 1, 1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0.38, 0.48, 0.82, 1] }}
        style={{ transformOrigin: "152px 26px" }} />
      <motion.circle cx="100" cy="92" r="9" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2"
        animate={{ scale: [0, 1, 1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0.48, 0.58, 0.82, 1] }}
        style={{ transformOrigin: "100px 92px" }} />
    </svg>
  );
}

// ── Whiteboard hover preview — 5s loop: chalk title + bullet lines writing in ──
function WhiteboardPreview() {
  const lines = [
    { w: "72%", color: "#FEF08A" },
    { w: "52%", color: "#A7F3D0" },
    { w: "64%", color: "#FBCFE8" },
  ];
  return (
    <div className="w-full h-full rounded-xl p-3 flex flex-col gap-2 justify-center" style={{ background: "#3F2E1E" }}>
      <motion.div className="font-chalk text-xs mb-0.5" style={{ color: "#FEF08A" }}
        animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0, 0.15, 0.82, 1] }}>
        📝 Titre du cours
      </motion.div>
      {lines.map((l, i) => (
        <motion.div key={i} className="h-2 rounded-full" style={{ width: l.w, background: l.color, transformOrigin: "left center" }}
          animate={{ scaleX: [0, 1, 1, 0] }} transition={{ duration: 5, repeat: Infinity, times: [0.2 + i * 0.1, 0.3 + i * 0.1, 0.82, 1] }} />
      ))}
    </div>
  );
}

function ModeCard({ mode, Icon, title, subtitle, theme, onChoose }) {
  const [hovered, setHovered] = useState(false);
  const isPink = theme === "pink";
  const headerBg = isPink
    ? "linear-gradient(135deg,#FCE7F3,#FBCFE8)"
    : "linear-gradient(135deg,#FEF9C3,#FDE68A)";
  const iconColor = isPink ? "#BE185D" : "#854D0E";

  return (
    <motion.button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onChoose(mode)}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative text-left rounded-2xl overflow-hidden border-4 shadow-lg transition-colors ${
        isPink ? "border-[#FBCFE8] bg-[#FFF0F5]" : "border-[#FDE68A] bg-[#FFF8C9]"
      }`}
    >
      {/* Header — hover preview area (5s loop) */}
      <div className="relative h-28 overflow-hidden flex items-center justify-center" style={{ background: headerBg }}>
        <motion.div animate={{ opacity: hovered ? 0 : 1 }} className="absolute" style={{ color: iconColor }}>
          <Icon className="w-12 h-12" />
        </motion.div>
        <motion.div animate={{ opacity: hovered ? 1 : 0 }} className="absolute inset-0 p-2">
          {mode === "mindmap" ? <MindMapPreview /> : <WhiteboardPreview />}
        </motion.div>
      </div>
      {/* Body */}
      <div className="p-4">
        <h3 className="font-heading font-bold text-lg text-[#2A1F45]">{title}</h3>
        <p className="text-sm text-[#6D5BA8] font-body mt-0.5">{subtitle}</p>
        <div className="mt-3 flex items-center gap-1 text-xs font-bold" style={{ color: isPink ? "#BE185D" : "#854D0E" }}>
          Choisir ce mode <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </motion.button>
  );
}

export default function ModeSelectionModal({ open, onChoose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border-4 border-[#DCD6F7] overflow-hidden"
      >
        {/* Header band */}
        <div className="px-6 py-5 border-b-2 border-[#DCD6F7]" style={{ background: "linear-gradient(90deg,#FFF0F5,#FFF8C9)" }}>
          <h2 className="font-heading font-bold text-2xl text-[#2A1F45] text-center">Choisis ton mode de travail ✨</h2>
          <p className="text-center text-sm text-[#6D5BA8] mt-1 font-body">Sélectionne l'espace qui te convient le mieux — tu pourras le changer en cours de session.</p>
        </div>
        {/* Mode cards */}
        <div className="grid md:grid-cols-2 gap-4 p-6">
          <ModeCard
            mode="mindmap"
            Icon={Brain}
            title="Mode Carte Mentale"
            subtitle="Visualise et relie les idées entre elles. Idéal pour synthèses, révisions et Histoire-Géo."
            theme="pink"
            onChoose={onChoose}
          />
          <ModeCard
            mode="whiteboard"
            Icon={PenLine}
            title="Mode Tableau"
            subtitle="Cours, formules et schémas écrits au fil de la voix avec surlignage et tableaux."
            theme="yellow"
            onChoose={onChoose}
          />
        </div>
      </motion.div>
    </div>
  );
}