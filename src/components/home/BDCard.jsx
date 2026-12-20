// BDCard — Compact "BD" card for the Home page.
// Clean gradient card with progress info, sits to the left of DailyInfoCard.
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCoins } from "@/lib/CoinsContext";
import BDPattern from "@/components/bd/BDPattern";

const POINTS_PER_CASE = 50;

export default function BDCard() {
  const { coins } = useCoins();
  const [episode, setEpisode] = useState(null);
  const [loading, setLoading] = useState(true);

  const bdMaxPoints = Math.max(parseInt(localStorage.getItem("bd_max_points") || "0"), coins);
  const totalUnlocked = Math.floor(bdMaxPoints / POINTS_PER_CASE);

  const [newCases, setNewCases] = useState(0);

  useEffect(() => {
    if (localStorage.getItem("bd_viewed_unlocked") === null) {
      localStorage.setItem("bd_viewed_unlocked", String(totalUnlocked));
      setNewCases(0);
    } else {
      const viewed = parseInt(localStorage.getItem("bd_viewed_unlocked") || "0") || 0;
      setNewCases(Math.max(0, totalUnlocked - viewed));
    }
    const handler = () => {
      const v = parseInt(localStorage.getItem("bd_viewed_unlocked") || "0") || 0;
      setNewCases(Math.max(0, totalUnlocked - v));
    };
    window.addEventListener("bd-viewed-updated", handler);
    return () => window.removeEventListener("bd-viewed-updated", handler);
  }, [totalUnlocked]);

  useEffect(() => {
    async function load() {
      try {
        const eps = await base44.entities.BDEpisode.filter({ status: "approved" });
        eps.sort((a, b) => (a.season || 1) - (b.season || 1) || (a.episode_number || 1) - (b.episode_number || 1));
        if (eps.length > 0) setEpisode(eps[0]);
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  if (loading || !episode) return null;

  const totalCases = episode.cases?.length || 0;
  const unlocked = Math.min(totalUnlocked, totalCases);
  const pct = totalCases > 0 ? (unlocked / totalCases) * 100 : 0;
  const hasNext = unlocked < totalCases;
  const pointsNeeded = hasNext ? (unlocked + 1) * POINTS_PER_CASE - bdMaxPoints : 0;

  return (
    <Link to={newCases > 0 ? "/bd?open=new" : "/bd"} className="block w-full sm:w-40 sm:flex-shrink-0">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative rounded-3xl overflow-hidden h-full min-h-[140px] flex flex-col shadow-sm border border-border cursor-pointer bg-card"
      >
        {/* Notification badge — new cases unlocked */}
        {newCases > 0 && (
          <motion.div
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
            className="absolute -top-1.5 -right-1.5 z-30 min-w-7 h-7 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold shadow-lg border-2 border-white flex items-center justify-center gap-0.5"
          >
            <span>🎁</span>
            <span>{newCases}</span>
          </motion.div>
        )}
        {/* BD pattern overlay — inline SVG, adapts to theme via currentColor */}
        <BDPattern
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ color: "hsl(var(--foreground))", opacity: 0.2 }}
        />

        <div className="relative p-3 flex flex-col h-full">
          <div className="flex items-center gap-1.5 mb-2">
            <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}
              className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" strokeWidth={2.5} />
            </motion.div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">BD</span>
          </div>

          <p className="font-heading font-bold text-xs leading-tight mb-auto line-clamp-3 text-foreground">{episode.title}</p>

          <div className="mt-2 space-y-1">
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full bg-primary"
              />
            </div>
            <p className="text-[9px] font-bold text-muted-foreground">{unlocked}/{totalCases} cases</p>
            {hasNext ? (
              newCases > 0 ? (
                <p className="text-[8px] font-bold text-red-500">🎁 {newCases} nouvelle{newCases > 1 ? "s" : ""} case{newCases > 1 ? "s" : ""} !</p>
              ) : (
                <p className="text-[8px] text-muted-foreground">+{pointsNeeded} pts →</p>
              )
            ) : (
              <p className="text-[8px] font-bold text-primary">Complet ! 🎉</p>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}