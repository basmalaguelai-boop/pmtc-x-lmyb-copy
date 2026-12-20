// Fun, gamified, warm yellow pastel Home — hybrid dashboard.
// Central brain mascot + progress gauges + badges + today tasks + playful nav.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, BookOpen, Dices, CalendarDays, Library, Home as HomeIcon, FlaskConical, Calculator, Code2, Sparkles, ArrowRight, Settings as SettingsIcon, HelpCircle, MessageCircle } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { useBrainState } from "@/hooks/useBrainState";

import { base44 } from "@/api/base44Client";
import BrainAvatar from "@/components/brain/BrainAvatar";
import { useMemoryBubbles } from "@/hooks/useMemoryBubbles";
import MemoryBubbles from "@/components/home/MemoryBubbles";
import StreakCard from "@/components/home/StreakCard";
import WeeklyProgressCard from "@/components/home/WeeklyProgressCard";
import TodayTasksCard from "@/components/home/TodayTasksCard";
import BadgeRow from "@/components/home/BadgeRow";
import DailyInfoCard from "@/components/home/DailyInfoCard";
import BDCard from "@/components/home/BDCard";
import DailyRewardModal from "@/components/home/DailyRewardModal";
import ProgressModal from "@/components/home/ProgressModal";
import FeedbackModal from "@/components/home/FeedbackModal";
import SoundToggle from "@/components/layout/SoundToggle";

const NAV_ITEMS = [
  { path: "/tutor", icon: GraduationCap, gradient: "from-violet-400 to-purple-500", key: "nav.tutor" },
  { path: "/library", icon: BookOpen, gradient: "from-sky-400 to-blue-500", key: "nav.library" },
  { path: "/jeu-et-quiz", icon: Dices, gradient: "from-green-400 to-emerald-500", key: "nav.gaming" },
  { path: "/planner", icon: CalendarDays, gradient: "from-amber-400 to-orange-500", key: "nav.planner" },
  { path: "/matieres", icon: Library, gradient: "from-pink-400 to-rose-500", key: "nav.matieres" },
  { path: "/mon-cerveau", icon: HomeIcon, gradient: "from-fuchsia-400 to-pink-500", key: "nav.brain" },
];

const TOOL_ITEMS = [
  { path: "/formulas", icon: FlaskConical, color: "#F43F5E", key: "tools.formulas" },
  { path: "/calculatrice", icon: Calculator, color: "#14B8A6", key: "tools.calculator" },
  { path: "/python", icon: Code2, color: "#6366F1", key: "tools.python" },
];

const FLOATERS = ["✨", "📚", "⭐", "🎈", "🌟", "🧠", "🎯", "💡"];

export default function Home() {
  const { t } = useLanguage();
  const { profile } = useStudentProfile();
  const { mood } = useBrainState();
  const [totalDone, setTotalDone] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const { bubbles, hasCritical, criticalSubjects, reviewBubble } = useMemoryBubbles();
  const effectiveMood = hasCritical ? "worried" : mood;

  useEffect(() => {
    base44.entities.StudyTask.list("-due_date", 200)
      .then(all => setTotalDone(all.filter(t => t.completed).length))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-full bg-background relative overflow-hidden">
      {/* Floating decorative emojis */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATERS.map((e, i) => (
          <motion.span key={i}
            className="absolute text-2xl opacity-[0.12]"
            style={{ left: `${8 + i * 12}%`, top: `${6 + (i % 4) * 24}%` }}
            animate={{ y: [0, -16, 0], rotate: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 4 + i * 0.5, ease: "easeInOut", delay: i * 0.3 }}>
            {e}
          </motion.span>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 relative z-10">
        {/* Settings shortcut — discreet top-right */}
        <div className="flex justify-end mb-2 gap-2">
          <button onClick={() => setShowFeedback(true)} aria-label="Laisser un commentaire ou signaler un problème"
            className="w-11 h-11 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center transition hover:scale-105 active:scale-95">
            <MessageCircle className="w-5 h-5 text-muted-foreground" strokeWidth={2.25} />
          </button>
          <button onClick={() => window.dispatchEvent(new Event("start-tour"))} aria-label="Lancer le tutoriel guidé"
            className="w-11 h-11 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center transition hover:scale-105 active:scale-95">
            <HelpCircle className="w-5 h-5 text-muted-foreground" strokeWidth={2.25} />
          </button>
          <SoundToggle />
          <Link to="/settings" aria-label="Ouvrir les paramètres">
            <motion.div whileHover={{ rotate: 90, scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="w-11 h-11 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center transition">
              <SettingsIcon className="w-5 h-5 text-muted-foreground" strokeWidth={2.25} />
            </motion.div>
          </Link>
        </div>

        {/* Hero — mascot star + comic-book speech bubble + notion cards */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center mb-8">
          {/* Mascotte — the star */}
          <motion.div data-tour="mascot" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}>
            <BrainAvatar mood={effectiveMood} size={160} showMood={false} />
          </motion.div>

          {/* Speech bubble — comic-book style with tail */}
          <div className="relative mt-1">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45"
              style={{
                background: "hsl(var(--card))",
                borderLeft: `2px solid hsl(${hasCritical ? "var(--accent)" : "var(--primary)"} / 0.4)`,
                borderTop: `2px solid hsl(${hasCritical ? "var(--accent)" : "var(--primary)"} / 0.4)`,
              }}
            />
            <div className="relative rounded-[1.75rem] px-7 py-4 shadow-lg border-2"
              style={{
                background: "hsl(var(--card))",
                borderColor: `hsl(${hasCritical ? "var(--accent)" : "var(--primary)"} / 0.4)`,
              }}>
              {hasCritical ? (
                <p className="font-heading text-base font-bold" style={{ color: "hsl(var(--destructive))" }}>
                  {t("home.criticalAlertPrefix")}{criticalSubjects.join(", ")}{t("home.criticalAlertSuffix")}
                </p>
              ) : (
                <>
                  <h1 className="font-heading text-2xl font-bold text-foreground">
                    {t("home.hello")} {profile?.first_name}! 🎉
                  </h1>
                  <p className="text-sm text-muted-foreground font-body mt-1">{t("home.subtitle")}</p>
                </>
              )}
            </div>
          </div>

          {/* Breathing space + Notion Cards carousel */}
          <div className="mt-8 w-full" data-tour="notions">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-base">🫧</span>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.myNotions")}</p>
            </div>
            <MemoryBubbles bubbles={bubbles} mascotSize={160} onReview={reviewBubble} />
          </div>
        </motion.div>

        {/* Dashboard cards — 3-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4" data-tour="stats">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <StreakCard totalDone={totalDone} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <WeeklyProgressCard />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <TodayTasksCard />
          </motion.div>
        </div>

        {/* Badges + Progression (left col) | Info du Jour (right col) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 items-stretch">
          <motion.div className="flex flex-col gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <div data-tour="badges"><BadgeRow /></div>
            <button
              data-tour="progression"
              onClick={() => setShowProgress(true)}
              aria-label="Voir ma progression et mes statistiques"
              className="flex-1 relative overflow-hidden rounded-2xl bg-card border-2 px-4 py-4 shadow-sm hover:shadow-md transition active:scale-95 flex items-center justify-center min-h-[72px]"
              style={{ borderColor: "hsl(var(--primary) / 0.35)" }}
            >
              <span className="absolute top-1 left-3 text-sm opacity-40 animate-pulse">✨</span>
              <span className="absolute top-2 right-5 text-xs opacity-30">⭐</span>
              <span className="absolute bottom-1 left-8 text-xs opacity-25">🌟</span>
              <span className="absolute bottom-2 right-3 text-sm opacity-40 animate-pulse" style={{ animationDelay: "0.5s" }}>✨</span>
              <span className="absolute top-1/2 left-1 text-[10px] opacity-25">⭐</span>
              <span className="absolute top-3 right-1/3 text-[10px] opacity-20">🌟</span>
              <p className="font-calligraphy text-4xl leading-none relative z-10" style={{ color: "hsl(var(--primary))" }}>{t("home.myProgress")}</p>
            </button>
          </motion.div>
          <motion.div className="flex flex-col sm:flex-row gap-3 h-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <BDCard />
            <div className="flex-1 min-h-0"><DailyInfoCard /></div>
          </motion.div>
        </div>

        {/* Quick access — big playful gradient buttons */}
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-primary" />
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.quickAccess")}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4" data-tour="quickaccess">
          {NAV_ITEMS.map((item, i) => (
            <motion.div key={item.path} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.05 }}>
              <Link to={item.path} aria-label={t(item.key)}>
                <motion.div whileHover={{ y: -4, scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className={`flex items-center gap-2.5 p-3.5 rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-lg border-2 border-white/40 min-h-[44px]`}>
                  <item.icon className="w-5 h-5 flex-shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span className="text-sm font-heading font-bold leading-tight">{t(item.key)}</span>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Tools — smaller pills */}
        <div className="flex flex-wrap gap-2" data-tour="tools">
          {TOOL_ITEMS.map((item, i) => (
            <motion.div key={item.path} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.05 }}>
              <Link to={item.path} aria-label={t(item.key)}>
                <motion.div whileHover={{ y: -2, scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-card border-2 shadow-sm min-h-[44px]"
                  style={{ borderColor: item.color + "30" }}>
                  <item.icon className="w-4 h-4" style={{ color: item.color }} strokeWidth={2.5} aria-hidden="true" />
                  <span className="text-xs font-body font-bold text-foreground">{t(item.key)}</span>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <DailyRewardModal />
      <ProgressModal open={showProgress} onClose={() => setShowProgress(false)} />
      <FeedbackModal open={showFeedback} onClose={() => setShowFeedback(false)} />
    </div>
  );
}