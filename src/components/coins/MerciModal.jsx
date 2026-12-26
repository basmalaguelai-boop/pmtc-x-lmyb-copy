import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { CONTRIBUTORS } from "@/lib/contributors";

// ── Équipe PMTC — les fondatrices ──
const TEAM = [
  {
    name: "Toi",
    role: "Fondatrice",
    desc: "À l'origine de PMTC. Conçoit l'expérience pédagogique et la direction créative de la plateforme.",
    accent: "#EB5176",
  },
  {
    name: "Mayssa'a",
    role: "Co-fondatrice",
    desc: "Structure les parcours d'apprentissage et veille à la qualité académique des fiches et exercices.",
    accent: "#82C0F2",
  },
  {
    name: "Dana",
    role: "Co-fondatrice",
    desc: "Soigne l'identité visuelle de PMTC et anime la communauté d'élèves au quotidien.",
    accent: "#76C483",
  },
];

// ── Motif floral 4 pétales — inline SVG, réutilisable pour l'en-tête ──
function Flower({ size = 40, color, opacity = 1, style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden
      style={{ position: "absolute", opacity, ...style }}
      fill={color}
    >
      <g transform="translate(20 20)">
        {[45, 135, 225, 315].map((deg) => (
          <ellipse key={deg} cx="0" cy="-10" rx="7.5" ry="11" transform={`rotate(${deg})`} />
        ))}
      </g>
    </svg>
  );
}

function initials(name) {
  return name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function MerciModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, y: 30 }}
            transition={{ type: "spring", stiffness: 250, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[2rem] bg-card border border-border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* ── En-tête — esthétique florale sur parchemin crème ── */}
            <div className="relative px-6 py-10 text-center overflow-hidden" style={{ background: "#FBF7F2" }}>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/5 hover:bg-black/10 transition"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" style={{ color: "#1A2121" }} />
              </button>

              {/* Grande fleur pâle derrière le texte */}
              <Flower
                size={230}
                color="#F3E6E0"
                opacity={0.7}
                style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
              />

              {/* Motifs floraux éparpillés — palette image de référence */}
              <Flower size={56} color="#EB5176" opacity={0.9} style={{ top: 10, right: 24 }} />
              <Flower size={44} color="#F099A4" opacity={0.6} style={{ top: 18, left: 30 }} />
              <Flower size={50} color="#82C0F2" opacity={0.8} style={{ bottom: 12, right: 40 }} />
              <Flower size={34} color="#76C483" opacity={0.85} style={{ bottom: 16, left: 44 }} />
              <Flower size={28} color="#F099A4" opacity={0.5} style={{ top: 64, left: 78 }} />
              <Flower size={24} color="#EB5176" opacity={0.45} style={{ bottom: 52, right: 88 }} />

              {/* Titre */}
              <h2 className="relative font-heading text-2xl sm:text-3xl font-bold tracking-[0.3em] text-[#1A2121]">
                REMERCIEMENTS
              </h2>
              <p className="relative text-sm text-[#1A2121]/70 font-body mt-3 max-w-md mx-auto">
                À toutes celles et ceux qui ont donné vie à PMTC et qui accompagnent les élèves au quotidien.
              </p>
            </div>

            {/* ── Corps — cartes des fondatrices ── */}
            <div className="px-6 py-6 flex-1 overflow-y-auto merci-scroll">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TEAM.map((m, i) => (
                  <motion.div
                    key={m.name}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-2xl border p-5 flex flex-col items-center text-center"
                    style={{ background: "#FBF7F2", borderColor: `${m.accent}40` }}
                  >
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold text-white shadow-sm"
                      style={{ background: `linear-gradient(135deg, ${m.accent}, #6366F1)` }}
                    >
                      {initials(m.name)}
                    </div>
                    <p className="font-heading font-bold text-sm text-[#1A2121] mt-3">{m.name}</p>
                    <span
                      className="mt-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ background: `${m.accent}1A`, color: m.accent }}
                    >
                      {m.role}
                    </span>
                    <p className="text-xs text-[#1A2121]/70 font-body mt-3 leading-relaxed">{m.desc}</p>
                  </motion.div>
                ))}
              </div>

              {/* ── Contributeurs au projet ── */}
              <div className="pt-5 mt-5 border-t border-border/50">
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-[#1A2121]/60 mb-3">
                  Ils ont contribué au projet
                </p>
                {CONTRIBUTORS.length === 0 ? (
                  <p className="text-xs font-body text-muted-foreground italic">
                    La liste des contributeurs sera complétée prochainement.
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {CONTRIBUTORS.map((c) => (
                      <li
                        key={c.name}
                        className="flex items-center gap-2 rounded-xl border px-3 py-2"
                        style={{ background: "#FBF7F2", borderColor: "#EB517640" }}
                      >
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, #EB5176, #6366F1)" }}
                        >
                          {initials(c.name)}
                        </span>
                        <span className="text-xs font-bold text-[#1A2121]">{c.name}</span>
                        {c.role && <span className="text-[10px] text-[#1A2121]/60 font-body ml-auto">{c.role}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* ── Citation finale ── */}
              <div className="pt-5 mt-5 border-t border-border/50 text-center">
                <p className="text-xs font-body text-muted-foreground italic">
                  « Le savoir est un trésor, mais la pratique en est la clé. »
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}