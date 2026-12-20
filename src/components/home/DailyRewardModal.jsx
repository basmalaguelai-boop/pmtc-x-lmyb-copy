// DailyRewardModal — strict 24h cooldown gift popup with mascot + coins.
// Persists claim timestamp in localStorage AND user profile (database).
// Shows countdown timer when already claimed.

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Coins, Clock } from "lucide-react";
import { useCoins } from "@/lib/CoinsContext";
import { useCelebration } from "@/lib/CelebrationContext";
import { base44 } from "@/api/base44Client";
import BrainMascot from "@/components/brain/BrainMascot";
import { playReward } from "@/lib/soundUtils";

const REWARD_KEY = "last_daily_reward_claim";
const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

function getLastClaimLocal() {
  const v = localStorage.getItem(REWARD_KEY);
  return v ? new Date(v).getTime() : null;
}

function canClaim(localTs, dbTs) {
  const last = Math.max(localTs || 0, dbTs || 0);
  if (!last) return true;
  return Date.now() - last >= COOLDOWN_MS;
}

function msToCountdown(ms) {
  if (ms <= 0) return "Disponible !";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${h}h ${m}m ${s}s`;
}

export default function DailyRewardModal() {
  const { awardCoins } = useCoins();
  const { celebrate } = useCelebration();
  const [show, setShow] = useState(false);
  const [opened, setOpened] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);
  const [claiming, setClaiming] = useState(false);
  const [dbClaimTs, setDbClaimTs] = useState(null);
  const [countdown, setCountdown] = useState("");
  const [checkedDb, setCheckedDb] = useState(false);

  // Fetch DB claim timestamp on mount
  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        if (me?.last_daily_reward_claim) {
          setDbClaimTs(new Date(me.last_daily_reward_claim).getTime());
        }
      } catch {}
      setCheckedDb(true);
    })();
  }, []);

  // Live countdown ticker
  useEffect(() => {
    if (!checkedDb) return;
    const localTs = getLastClaimLocal();
    const last = Math.max(localTs || 0, dbClaimTs || 0);
    if (!last || Date.now() - last >= COOLDOWN_MS) return;

    const tick = () => {
      const remaining = COOLDOWN_MS - (Date.now() - last);
      setCountdown(msToCountdown(remaining));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [dbClaimTs, checkedDb]);

  // Auto-show modal only if claimable
  useEffect(() => {
    if (!checkedDb) return;
    const localTs = getLastClaimLocal();
    if (canClaim(localTs, dbClaimTs)) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [checkedDb, dbClaimTs]);

  const claimReward = useCallback(async () => {
    if (claiming || opened) return; // guard against double-click
    setClaiming(true);
    const amount = 15 + Math.floor(Math.random() * 35);
    setRewardAmount(amount);
    setOpened(true);
    awardCoins(amount, "Récompense quotidienne");
    playReward();
    celebrate("medium");
    const now = new Date().toISOString();
    localStorage.setItem(REWARD_KEY, now);
    // Persist to database profile
    try {
      await base44.auth.updateMe({ last_daily_reward_claim: now });
      setDbClaimTs(Date.now());
    } catch {}
    setClaiming(false);
  }, [claiming, opened, awardCoins, celebrate]);

  function close() {
    setShow(false);
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={opened ? close : undefined}
        >
          <motion.div
            initial={{ scale: 0.8, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-card rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center border border-border"
          >
            {!opened ? (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Rituel Quotidien</p>
                <motion.div
                  animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                  className="mb-3"
                >
                  <BrainMascot mood="surpris" size={120} />
                </motion.div>
                <h2 className="font-heading font-bold text-xl text-foreground mb-1">Cadeau du Jour ! 🎁</h2>
                <p className="text-sm text-muted-foreground font-body mb-5">
                  Reviens chaque jour récupérer ton bonus de pièces et garder ta série active !
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={claimReward}
                  disabled={claiming}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg transition disabled:opacity-60"
                >
                  <Gift className="w-5 h-5" /> {claiming ? "..." : "Ouvrir le cadeau"}
                </motion.button>
              </>
            ) : (
              <>
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  className="mb-3"
                >
                  <BrainMascot mood="victoire" size={120} />
                </motion.div>
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 mb-3"
                >
                  <Coins className="w-5 h-5 text-primary" />
                  <span className="font-heading font-bold text-2xl text-primary">+{rewardAmount}</span>
                </motion.div>
                <h2 className="font-heading font-bold text-lg text-foreground mb-1">Jackpot ! 🎉</h2>
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-body mb-5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Prochain cadeau dans 24h</span>
                </div>
                <button
                  onClick={close}
                  className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm transition hover:scale-[1.02]"
                >
                  Récupérer
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}