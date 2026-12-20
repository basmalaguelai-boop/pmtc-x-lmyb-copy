import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, ChevronRight, MonitorPlay } from "lucide-react";
import { CALCULATOR_MODELS } from "@/lib/calculatorNotions";
import TI83Simulator from "@/components/calculatrice/TI83Simulator";

// Convertit une URL YouTube (watch / youtu.be / shorts / embed) en URL d'embed.
// Sinon renvoie l'URL brute (mp4, etc.) → rendue via <video>.
function toEmbed(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

export default function NotionModal({ notion, open, onClose }) {
  const firstWithVideo = CALCULATOR_MODELS.find((m) => notion?.videos?.[m]);
  const [model, setModel] = useState(firstWithVideo || CALCULATOR_MODELS[0]);
  if (!notion) return null;

  const videoUrl = notion.videos?.[model];
  const embed = toEmbed(videoUrl);
  const isYouTube = embed?.includes("youtube.com/embed");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="bg-card text-card-foreground rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`px-5 sm:px-7 py-4 bg-gradient-to-r ${notion.accent} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center text-white font-heading font-bold text-lg shrink-0">
                  {notion.icon}
                </div>
                <div>
                  <h2 className="font-heading font-bold text-white text-lg sm:text-xl">{notion.label}</h2>
                  <p className="text-white/80 text-xs font-body hidden sm:block">Tutoriel pas-à-pas · multi-modèles</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split-view */}
            <div className="flex-1 overflow-y-auto grid md:grid-cols-2 gap-0">
              {/* ── Colonne gauche : explications pas-à-pas ── */}
              <div className="p-5 sm:p-7 border-b md:border-b-0 md:border-r border-border">
                <p className="text-sm text-muted-foreground font-body leading-relaxed mb-5">{notion.intro}</p>
                <p className="text-xs font-bold text-muted-foreground/70 uppercase tracking-wide mb-3">Étapes à suivre</p>
                <ol className="space-y-3">
                  {notion.steps.map((step, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * i }}
                      className="flex gap-3"
                    >
                      <span className="shrink-0 w-7 h-7 rounded-xl bg-muted text-muted-foreground font-heading font-bold text-sm flex items-center justify-center">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground font-body leading-snug">{step.detail}</p>
                        {step.shortcut && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-code font-bold text-primary bg-primary/10 border border-primary/30 rounded-lg px-2 py-0.5">
                            <ChevronRight className="w-3 h-3" /> {step.shortcut}
                          </span>
                        )}
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </div>

              {/* ── Colonne droite : lecteur vidéo + onglets modèles ── */}
              <div className="p-5 sm:p-7 bg-muted/40 flex flex-col">
                {/* Onglets multi-calculatrices */}
                <div className="flex items-center gap-1.5 mb-3 overflow-x-auto pb-1">
                  {CALCULATOR_MODELS.map((m) => {
                    const has = m === "Simulateur TI" || !!notion.videos?.[m];
                    return (
                      <button
                        key={m}
                        onClick={() => has && setModel(m)}
                        disabled={!has}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          model === m
                            ? "bg-foreground text-background shadow"
                            : has
                            ? "bg-card text-muted-foreground border border-border hover:bg-muted"
                            : "bg-muted/60 text-muted-foreground/40 cursor-not-allowed"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>

                {model === "Simulateur TI" ? (
                  <TI83Simulator />
                ) : (
                  <>
                    {/* Player — 16:9 pour YouTube, 9:16 (vertical) pour les mp4 directs */}
                    <div
                      className="relative w-full rounded-2xl overflow-hidden bg-black shadow-lg mx-auto"
                      style={{ aspectRatio: isYouTube ? "16 / 9" : "9 / 16", maxHeight: isYouTube ? "none" : "60vh" }}
                    >
                      {embed ? (
                        isYouTube ? (
                          <iframe
                            key={embed}
                            src={embed}
                            title={notion.label}
                            className="absolute inset-0 w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video key={embed} src={embed} controls autoPlay className="absolute inset-0 w-full h-full bg-black object-contain" />
                        )
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                          <MonitorPlay className="w-10 h-10" />
                          <p className="text-xs font-body">Vidéo à venir pour {model}</p>
                        </div>
                      )}
                    </div>

                    <p className="mt-3 text-[11px] text-muted-foreground font-body flex items-center gap-1.5">
                      <Play className="w-3 h-3" /> Tutoriel officiel produit par l'équipe admin — {model}.
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}