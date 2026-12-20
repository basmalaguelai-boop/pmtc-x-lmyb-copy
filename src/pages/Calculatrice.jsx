import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, Hand, Calculator as CalcIcon } from "lucide-react";
import { calculatorNotions } from "@/lib/calculatorNotions";
import NotionModal from "@/components/calculatrice/NotionModal";
import { useLanguage } from "@/lib/LanguageContext";
import { getAudioContext, unlockAudio } from "@/lib/audioService";

export default function Calculatrice() {
  const { t } = useLanguage();
  const [active, setActive] = useState(null);
  const [soundOn, setSoundOn] = useState(true);
  const audioCtxRef = useRef(null);

  function clickBeep() {
    if (!soundOn) return;
    try {
      unlockAudio();
      audioCtxRef.current = getAudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch { /* ignore */ }
  }

  function openNotion(n) {
    clickBeep();
    setActive(n);
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-background p-4 sm:p-8 flex items-start justify-center">
      <div className="w-full max-w-4xl">
        {/* Titre */}
        <div className="text-center mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground flex items-center justify-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
              <CalcIcon className="w-5 h-5" />
            </span>
            {t("page.calculator.title")}
          </h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            {t("page.calculator.subtitle")}
          </p>
        </div>

        {/* ── Boîtier de la calculatrice (coque skeuomorphe premium) ── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[2.5rem] bg-card border-2 border-white/10 p-5 sm:p-7"
          style={{
            boxShadow:
              "0 25px 50px -12px rgba(0,0,0,0.6), inset 0 2px 3px rgba(255,255,255,0.2), inset 0 -5px 10px rgba(0,0,0,0.4)",
          }}
        >
          {/* Reflet plastique haut */}
          <div className="absolute inset-x-8 top-3 h-14 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          {/* Bord biseauté */}
          <div className="absolute inset-0 rounded-[2.5rem] ring-1 ring-black/30 pointer-events-none" />

          {/* ── Écran LCD moderne (mat, épuré, thème-adaptatif) ── */}
          <div
            className="relative rounded-2xl mb-6 overflow-hidden border-2 border-border bg-[#0B1120]"
            style={{ boxShadow: "inset 0 4px 12px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.05)" }}
          >
            {/* Top status bar (type vraie calculatrice) */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-2 border-b border-white/5">
              <span className="font-code text-[10px] text-slate-400 tracking-wide">Mode Exam: <span className="text-emerald-400">OFF</span></span>
              <span className="font-code text-[10px] text-slate-400 tracking-wide">Deg</span>
              <span className="font-code text-[10px] text-slate-400 tracking-wide">🔋 100%</span>
            </div>
            {/* Zone centrale — statut dynamique (plus de doublon avec le titre de page) */}
            <div className="px-5 sm:px-7 py-7 sm:py-9 flex flex-col items-center justify-center text-center gap-2">
              <p className="font-code font-bold text-lg sm:text-xl tracking-wide" style={{ color: "hsl(var(--accent))" }}>
                {t("page.calculator.systemReady")}
              </p>
              <p className="font-code text-[11px] sm:text-xs text-[#00F5D4] leading-relaxed max-w-md">
                {t("page.calculator.selectNotion")}
              </p>
            </div>
            {/* Curseur clignotant bas-droite (machine active, sans bave de couleur) */}
            <div className="absolute bottom-2.5 right-4">
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                className="font-code text-base leading-none"
                style={{ color: "hsl(var(--accent))" }}
              >_</motion.span>
            </div>
          </div>

          {/* ── Barre d'outils (son) ── */}
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="font-code text-typo-secondary text-[10px] uppercase tracking-wider">{t("page.calculator.notionsPad")}</span>
            <button
              onClick={() => setSoundOn((s) => !s)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sidebar-accent hover:bg-sidebar-accent/80 text-sidebar-accent-foreground text-[11px] font-bold transition"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {t("page.calculator.sound")} {soundOn ? "ON" : "OFF"}
            </button>
          </div>

          {/* ── Pavé de touches physiques = notions ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {calculatorNotions.map((n, i) => (
              <motion.button
                key={n.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.03 * i, type: "spring", stiffness: 260, damping: 18 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95, y: 1.5 }}
                onClick={() => openNotion(n)}
                className="group relative rounded-2xl bg-secondary border border-white/10 border-b-4 border-b-black/50 p-2.5 sm:p-3 transition-all overflow-hidden hover:border-primary/50 active:translate-y-1 active:border-b-2"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)" }}
              >
                {/* Teinte thématique de la notion (casse le gris monotone) */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${n.accent} opacity-10 group-hover:opacity-25 transition-opacity pointer-events-none`} />
                {/* halo LED au survol (néon du thème) */}
                <div
                  className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-40 blur-lg transition-opacity pointer-events-none"
                  style={{ background: `radial-gradient(circle at center, hsl(var(--primary) / 0.65), transparent 70%)` }}
                />
                <div className="relative flex flex-col items-center gap-1.5">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${n.accent} flex items-center justify-center text-white font-heading font-bold text-sm group-hover:brightness-125 transition`}
                    style={{ boxShadow: "inset 0 1px 1px rgba(255,255,255,0.45), 0 2px 4px rgba(0,0,0,0.22)" }}
                  >
                    {n.icon}
                  </div>
                  <span className="text-[11px] sm:text-xs font-medium text-secondary-foreground text-center leading-tight">{n.label}</span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Pied du boîtier */}
          <div className="mt-6 flex items-center justify-center gap-2 text-typo-muted">
            <Hand className="w-3.5 h-3.5" />
            <span className="font-code text-[10px] tracking-wider">PRÊTE-MOI TON CERVEAU · CALC</span>
          </div>
        </motion.div>
      </div>

      <NotionModal notion={active} open={!!active} onClose={() => setActive(null)} />
    </div>
  );
}