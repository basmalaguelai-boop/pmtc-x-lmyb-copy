import { motion, AnimatePresence } from "framer-motion";
import { PenLine, Sigma } from "lucide-react";
import DiagramPanel from "@/components/tutor/DiagramPanel";

// Inline bold renderer — **mot** → <strong>
function renderInlineBold(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} className="font-semibold text-slate-800">{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>
  );
}

// Interactive whiteboard — text streams in sync with Georgie's voice.
// Bullets appear progressively, formula framed, diagram injected beside text.
export default function TutorWhiteboard({ payload, revealCount, speaking }) {
  const bullets = payload?.bullets || [];
  const formula = payload?.formula;
  const title = payload?.title;
  const diagram = payload?.diagram;
  const showExtras = revealCount >= bullets.length && bullets.length > 0;
  const isEmpty = !payload || (!title && !bullets.length && !formula && !diagram);

  return (
    <div
      className="absolute inset-0 overflow-y-auto"
      style={{
        background: "#FFFDF5",
        backgroundImage:
          "repeating-linear-gradient(0deg, transparent 0, transparent 31px, rgba(124,58,237,0.05) 31px, rgba(124,58,237,0.05) 32px)",
      }}
    >
      {/* Chalk header */}
      <div className="sticky top-0 z-10 flex items-center gap-2 px-5 py-3 bg-white/70 backdrop-blur border-b border-amber-200">
        <PenLine className="w-4 h-4 text-amber-700" />
        <span className="font-chalk text-2xl text-slate-700">Tableau de Georgie</span>
        {speaking && (
          <span className="ml-auto text-xs text-emerald-600 font-bold animate-pulse flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> écrit en direct
          </span>
        )}
      </div>

      <div className="p-5 space-y-4 max-w-2xl mx-auto">
        {title && (
          <motion.h2
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-chalk text-4xl text-violet-700 leading-tight"
          >
            {title}
          </motion.h2>
        )}

        {/* Progressive bullets */}
        {bullets.length > 0 && (
          <ul className="space-y-3">
            {bullets.map((b, i) => (
              <AnimatePresence key={i}>
                {i < revealCount && (
                  <motion.li
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="flex gap-2.5 font-chalk text-2xl leading-snug text-slate-700"
                  >
                    <span className="text-amber-600 font-bold">•</span>
                    <span className="bg-yellow-100/70 px-1.5 rounded">{renderInlineBold(b)}</span>
                  </motion.li>
                )}
              </AnimatePresence>
            ))}
          </ul>
        )}

        {/* Framed formula — appears once bullets are done */}
        {showExtras && formula && formula.expression && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border-2 border-violet-400 bg-violet-50 p-4 text-center shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-violet-600 mb-1 flex items-center justify-center gap-1">
              <Sigma className="w-3.5 h-3.5" /> Formule
            </p>
            <p className="font-chalk text-3xl text-violet-800">{formula.expression}</p>
            {formula.note && <p className="text-sm text-violet-600 mt-1 font-body">{formula.note}</p>}
          </motion.div>
        )}

        {/* Diagram — injected beside text, French-enforced */}
        {showExtras && diagram && (diagram.concept || (typeof diagram === "string" && diagram)) && (
          <DiagramPanel concept={diagram.concept || diagram} type={diagram.type || "concept"} compact />
        )}

        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-64 text-center gap-3 text-slate-400">
            <div className="text-5xl">🖊️</div>
            <p className="font-body text-sm">Le tableau se remplit au rythme de la voix de Georgie.</p>
          </div>
        )}
      </div>
    </div>
  );
}