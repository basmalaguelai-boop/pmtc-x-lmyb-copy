import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  FileDown,
  FileText,
  LayoutDashboard,
  Lock,
  MessageCircle,
  MessagesSquare,
  ShieldCheck,
  Users,
  CalendarDays,
  Gauge,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useModeration from "@/hooks/useModeration";
import ModerationGate from "@/components/moderation/ModerationGate";
import OverviewTab from "@/components/moderation/OverviewTab";
import AnalyticsTab from "@/components/moderation/AnalyticsTab";
import StudentsTab from "@/components/moderation/StudentsTab";
import PlannerTab from "@/components/moderation/PlannerTab";
import SheetsTab from "@/components/moderation/SheetsTab";
import FeedbackTab from "@/components/moderation/FeedbackTab";
import NotificationsTab from "@/components/moderation/NotificationsTab";
import PerformanceTab from "@/components/moderation/PerformanceTab";
import ExportsTab from "@/components/moderation/ExportsTab";
import SecurityTab from "@/components/moderation/SecurityTab";
import CurriculumTab from "@/components/moderation/CurriculumTab";
import { Loader } from "@/components/moderation/shared";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "overview", label: "Vue d'ensemble", icon: LayoutDashboard },
  { key: "analytics", label: "Statistiques et analytics", icon: BarChart3 },
  { key: "students", label: "Gestion des élèves", icon: Users },
  { key: "planner", label: "Planning intelligent", icon: CalendarDays },
  { key: "sheets", label: "Fiches de révision", icon: FileText },
  { key: "curriculum", label: "Référentiel pédagogique", icon: GraduationCap },
  { key: "reports", label: "Signalements", icon: MessageCircle },
  { key: "feedback", label: "Feedback et suggestions", icon: MessagesSquare },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "performance", label: "Performance technique et IA", icon: Gauge },
  { key: "exports", label: "Rapports et exports", icon: FileDown },
  { key: "security", label: "Paramètres de sécurité", icon: ShieldCheck },
];

// Centre de contrôle PMTC : même emplacement, même identité visuelle, mais
// derrière un PIN vérifié côté serveur et alimenté par les données réelles.
export default function Moderation() {
  const { user } = useAuth();
  const mod = useModeration();
  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(30);
  const [loadingStats, setLoadingStats] = useState(false);

  const loadAnalytics = useCallback(
    async (period = days) => {
      setLoadingStats(true);
      const d = await mod.call("analytics", { days: period });
      setLoadingStats(false);
      if (d.ok) setAnalytics(d.data);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mod.call, days]
  );

  useEffect(() => {
    if (mod.unlocked) loadAnalytics(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod.unlocked, days]);

  if (user?.role !== "admin") return <Navigate to="/" replace />;
  if (!mod.ready) return <Loader text="Vérification de l'accès…" />;
  if (!mod.unlocked) {
    return (
      <ModerationGate
        onUnlock={mod.unlock}
        attemptsLeft={mod.attemptsLeft}
        lockInfo={mod.lockInfo}
        error={mod.error}
        busy={mod.busy}
        pinIsDefault={mod.pinIsDefault}
      />
    );
  }

  const pending = analytics?.sheets?.pending || 0;

  return (
    <div className="min-h-full" style={{ background: "#FDF2F8" }}>
      <header className="px-4 sm:px-6 pt-4 pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400 to-violet-400 flex items-center justify-center shadow-lg shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-pink-950 leading-tight">Centre de contrôle PMTC</h1>
            <p className="text-[11px] text-pink-900/50">
              Connecté en tant que {mod.admin?.name || mod.admin?.email} · données réelles de la base
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full">
              <Activity className="w-3 h-3" /> Session sécurisée
            </span>
            <button
              onClick={mod.lock}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-pink-100 text-[11px] font-bold text-pink-900 hover:bg-pink-50 transition"
            >
              <Lock className="w-3.5 h-3.5" /> Verrouiller
            </button>
          </div>
        </div>
      </header>

      <div className="px-3 sm:px-6 pb-8">
        <div className="grid md:grid-cols-[236px_1fr] gap-4">
          <nav className="md:sticky md:top-4 self-start">
            <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0 scrollbar-hide">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition border",
                    tab === t.key
                      ? "bg-violet-500 text-white border-violet-500 shadow-sm"
                      : "bg-white text-pink-900/70 border-pink-100 hover:bg-pink-50"
                  )}
                >
                  <t.icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{t.label}</span>
                  {t.key === "sheets" && pending > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                      {pending}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </nav>

          <main className="min-w-0">
            {tab === "overview" && <OverviewTab analytics={analytics} onTab={setTab} />}
            {tab === "analytics" && (
              <AnalyticsTab
                analytics={analytics}
                days={days}
                onDays={(d) => {
                  setDays(d);
                }}
                loading={loadingStats}
              />
            )}
            {tab === "students" && <StudentsTab call={mod.call} />}
            {tab === "planner" && <PlannerTab analytics={analytics} />}
            {tab === "sheets" && <SheetsTab call={mod.call} />}
            {tab === "curriculum" && <CurriculumTab />}
            {tab === "reports" && <FeedbackTab call={mod.call} scope="reports" />}
            {tab === "feedback" && <FeedbackTab call={mod.call} scope="feedback" />}
            {tab === "notifications" && <NotificationsTab call={mod.call} />}
            {tab === "performance" && <PerformanceTab analytics={analytics} call={mod.call} />}
            {tab === "exports" && <ExportsTab analytics={analytics} call={mod.call} />}
            {tab === "security" && (
              <SecurityTab
                call={mod.call}
                changePin={mod.changePin}
                onLock={mod.lock}
                pinIsDefault={mod.pinIsDefault}
                pinUpdatedAt={mod.pinUpdatedAt}
                admin={mod.admin}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}