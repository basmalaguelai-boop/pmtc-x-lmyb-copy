import { motion } from "framer-motion";
import { Loader2, RefreshCw } from "lucide-react";

// TimelineMnemonics — moyens mnémotechniques proposés après la frise.
export default function TimelineMnemonics({ items = [], loading, error, onRetry }) {
  return (
    <div
      className="rounded-3xl border p-4"
      style={{ background: "linear-gradient(135deg, #FFF9EC, #F7F1FF)", borderColor: "#F3E2C7" }}
    >
      <p className="font-heading text-sm font-bold" style={{ color: "#2A1F45" }}>
        🧠 Pour retenir vraiment tes dates
      </p>
      <p className="mt-0.5 font-body text-[11px]" style={{ color: "#8A6320" }}>
        Des moyens construits sur tes dates, à répéter à voix haute.
      </p>

      {loading && (
        <div className="mt-3 flex items-center gap-2" style={{ color: "#B07A2E" }}>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="font-body text-[11.5px]">Je prépare tes moyens mnémotechniques…</span>
        </div>
      )}

      {!loading && error && (
        <button
          onClick={onRetry}
          className="mt-3 flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-white"
          style={{ borderColor: "#F3D9AE", color: "#8A6320" }}
        >
          <RefreshCw className="h-3 w-3" /> Réessayer
        </button>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-3 space-y-2">
          {items.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl px-3 py-2.5"
              style={{ background: "rgba(255,255,255,0.85)", border: "1px solid #F0E3CB" }}
            >
              <p className="font-heading text-[12.5px] font-bold" style={{ color: "#5C4326" }}>{m.title}</p>
              <p className="mt-0.5 font-body text-[12px] leading-snug" style={{ color: "#6A5540" }}>{m.text}</p>
              {m.dates?.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {m.dates.map((d, j) => (
                    <span
                      key={j}
                      className="rounded-md px-1.5 py-0.5 font-body text-[10px] font-bold"
                      style={{ background: "#FFF3D6", color: "#8A6320" }}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}