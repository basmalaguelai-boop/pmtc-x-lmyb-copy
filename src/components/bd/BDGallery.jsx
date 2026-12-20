// BDGallery — Grid of BD episodes with progress indicators.
import { motion } from "framer-motion";
import { BookOpen, Lock, CheckCircle2, Play, Sparkles } from "lucide-react";

export default function BDGallery({ episodes, episodeUnlocks, progressMap, loading, totalUnlocked, coins, onSelect }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (episodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <BookOpen className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h2 className="font-heading font-bold text-lg text-foreground mb-2">Aucun épisode disponible</h2>
        <p className="text-sm text-muted-foreground">Les épisodes BD apparaîtront ici très bientôt !</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h1 className="font-heading font-bold text-2xl text-foreground">Bande Dessinée</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Gagne des points en faisant tes exercices pour débloquer les cases ! ({coins} pts → {totalUnlocked} cases)
          </p>
        </div>
      </div>

      {/* Episode grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {episodes.map((ep, i) => {
          const unlocked = episodeUnlocks[ep.id] || 0;
          const total = ep.cases?.length || 0;
          const pct = total > 0 ? (unlocked / total) * 100 : 0;
          const completed = unlocked >= total && total > 0;
          const started = unlocked > 0;
          const coverImage = ep.cases?.[0]?.image_url;

          return (
            <motion.button
              key={ep.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(ep)}
              className="relative rounded-2xl overflow-hidden border-2 border-border shadow-lg text-left bg-card"
            >
              {/* Cover image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                {coverImage ? (
                  <img src={coverImage} alt={ep.title} className={`w-full h-full object-cover ${!started ? "blur-sm brightness-50" : ""}`} />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-amber-400/20 to-purple-500/20 flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-muted-foreground/30" />
                  </div>
                )}
                {/* Season badge */}
                <div className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white text-[10px] font-bold">
                  Saison {ep.season} · Ep {ep.episode_number}
                </div>
                {/* Status badge */}
                {completed && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-lg">
                    <CheckCircle2 className="w-3 h-3" /> Complété
                  </div>
                )}
                {!started && !completed && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800/80 text-slate-300 text-[10px] font-bold">
                    <Lock className="w-3 h-3" /> Verrouillé
                  </div>
                )}
                {started && !completed && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-lg">
                    <Play className="w-3 h-3" /> En cours
                  </div>
                )}
                {/* Overlay for not-started */}
                {!started && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30">
                    <Lock className="w-8 h-8 text-white/50 mb-1" />
                    <p className="text-[10px] text-white/70 font-bold">Débloque avec 50 pts</p>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-3.5">
                <h3 className="font-heading font-bold text-sm text-foreground mb-1 line-clamp-1">{ep.title}</h3>
                {ep.description && <p className="text-[11px] text-muted-foreground line-clamp-2 mb-2.5">{ep.description}</p>}

                {/* Progress bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: i * 0.08 + 0.2, duration: 0.5 }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground tabular-nums">{unlocked}/{total}</span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}