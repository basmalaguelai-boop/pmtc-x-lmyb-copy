import { motion } from "framer-motion";

// TimelineFrise — rendu esthétique de la frise : ligne dégradée, pastilles
// rondes, cartes pastel. Le titre est facultatif : une entrée fidèle affiche
// simplement le texte de l'élève.
export default function TimelineFrise({ events = [], accent = "#A685E2" }) {
  if (!events.length) return null;

  return (
    <div className="relative">
      <div
        className="absolute top-3 bottom-3 w-[3px] rounded-full"
        style={{ left: 92, background: "linear-gradient(180deg, #FFE169, #A685E2 45%, #F9A8D4)" }}
      />
      <div className="space-y-3">
        {events.map((e, i) => (
          <motion.div
            key={`${e.date}-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.6), duration: 0.3 }}
            className="grid items-start gap-2.5"
            style={{ gridTemplateColumns: "76px 16px 1fr" }}
          >
            <span
              className="mt-2 justify-self-end rounded-lg px-2 py-1 text-[11px] font-bold text-center leading-tight"
              style={{ background: "rgba(255,255,255,0.9)", color: "#4B3F72", border: `1px solid ${accent}44` }}
            >
              {e.date}
            </span>
            <span
              className="mt-3 block h-4 w-4 rounded-full border-[3px] border-white shadow"
              style={{ background: accent }}
            />
            <div
              className="rounded-2xl px-3.5 py-2.5 shadow-sm"
              style={{ background: "rgba(255,255,255,0.92)", border: `1px solid ${accent}33` }}
            >
              {e.title ? (
                <>
                  <p className="font-heading text-sm font-bold leading-snug" style={{ color: "#2A1F45" }}>
                    {e.emoji ? `${e.emoji} ` : ""}{e.title}
                  </p>
                  {e.description && (
                    <p className="mt-0.5 font-body text-[11.5px] leading-snug" style={{ color: "#5C5375" }}>
                      {e.description}
                    </p>
                  )}
                </>
              ) : (
                <p className="font-body text-[12.5px] leading-snug" style={{ color: "#3B3350" }}>
                  {e.emoji ? `${e.emoji} ` : ""}{e.description}
                </p>
              )}
              {e.verified === false && (
                <p className="mt-1 text-[10px] font-bold" style={{ color: "#B07A2E" }}>Date à vérifier</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}