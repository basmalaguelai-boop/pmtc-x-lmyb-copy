import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Tag, HelpCircle, LayoutGrid, ImageIcon } from "lucide-react";

export default function Whiteboard({ data }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden sticky top-4">
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-border flex items-center gap-2">
        <span className="text-xl">📋</span>
        <div>
          <p className="font-heading font-semibold text-sm">Tableau Blanc</p>
          <p className="text-xs text-muted-foreground">Points clés & schémas en direct</p>
        </div>
      </div>

      <div className="p-5 space-y-4 min-h-[400px]">
        <AnimatePresence mode="wait">
          {!data ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center gap-3"
            >
              <div className="text-5xl">🖊️</div>
              <p className="text-sm text-muted-foreground">
                Le tableau se remplit automatiquement pendant l'explication.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={data.concept || Math.random()}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-3"
            >
              {/* Concept */}
              {data.concept && (
                <div className="rounded-xl bg-violet-50 border border-violet-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="w-4 h-4 text-violet-600" />
                    <span className="text-xs font-semibold text-violet-700 uppercase tracking-wide">Concept clé</span>
                  </div>
                  <p className="text-sm font-medium text-violet-900 leading-snug">{data.concept}</p>
                </div>
              )}

              {/* Generated illustration */}
              {data.image_url && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl overflow-hidden border border-slate-200 shadow-sm"
                >
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Illustration</span>
                  </div>
                  <img
                    src={data.image_url}
                    alt="Illustration pédagogique"
                    className="w-full object-cover max-h-48"
                    loading="lazy"
                  />
                </motion.div>
              )}

              {/* Keywords */}
              {data.keywords?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mots-clés</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.keywords.map((kw, i) => (
                      <motion.span
                        key={kw}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.07 }}
                        className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium border border-amber-200"
                      >
                        {kw}
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}

              {/* Schema */}
              {data.schema && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <LayoutGrid className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Schéma</span>
                  </div>
                  <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed">{data.schema}</pre>
                </div>
              )}

              {/* Question */}
              {data.question && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <HelpCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Question du tuteur</span>
                  </div>
                  <p className="text-sm text-emerald-900 italic">"{data.question}"</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}