import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, CalendarDays, Home, X, ChevronRight, GraduationCap, FlaskConical, Code2, SquareFunction, Settings as SettingsIcon, Zap, Dices, Library, ChevronsLeft, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { useLanguage } from "@/lib/LanguageContext";
import CoinCounter from "@/components/coins/CoinCounter";
import MerciModal from "@/components/coins/MerciModal";
import MerciButton from "@/components/layout/MerciButton";

function LogoArea({ onSecretPress }) {
  const pressTimerRef = useRef(null);
  function handlePressStart() {
    pressTimerRef.current = setTimeout(() => { onSecretPress(); }, 2000);
  }
  function handlePressEnd() {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <img
        src="https://media.base44.com/images/public/69eaebdbb77c5f7857e91869/ffa0130b9_P.png"
        alt="Prête-moi ton cerveau"
        className="w-28 rounded-2xl shadow-lg cursor-pointer select-none"
        onPointerDown={handlePressStart}
        onPointerUp={handlePressEnd}
        onPointerLeave={handlePressEnd}
      />
    </div>
  );
}

const MAIN_ITEMS = [
  { path: "/", label: "nav.home", icon: Home },
  { path: "/library", label: "nav.library", icon: BookOpen },
  { path: "/tutor", label: "nav.tutor", icon: GraduationCap },
  { path: "/planner", label: "nav.planner", icon: CalendarDays },
  { path: "/matieres", label: "nav.matieres", icon: Library },
];

const TOOL_ITEMS = [
  { path: "/formulas", label: "tools.formulas", icon: FlaskConical },
  { path: "/python", label: "tools.python", icon: Code2 },
  { path: "/calculatrice", label: "tools.calculator", icon: SquareFunction },
  { path: "/oeuvres-au-programme", label: "tools.oeuvres", icon: BookOpen },
];

export default function Sidebar({ open, onClose, onFocus, collapsed, onCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { profile, refetch } = useStudentProfile();
  const { t } = useLanguage();
  const [merciOpen, setMerciOpen] = useState(false);
  const [pendingSheets, setPendingSheets] = useState(0);
  useEffect(() => {
    if (!isAdmin) return;
    base44.entities.Document.count({ status: "pending" }).then(setPendingSheets).catch(() => {});
  }, [isAdmin, location.pathname]);
  const isAmerican = profile?.school_system === "american";
  const toolItems = isAmerican ? TOOL_ITEMS.filter((i) => i.path !== "/oeuvres-au-programme") : TOOL_ITEMS;

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />}

      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-72 bg-sidebar text-sidebar-foreground flex flex-col transition-all duration-300 ease-in-out",
        "lg:translate-x-0 lg:relative lg:z-auto",
        collapsed && "lg:-translate-x-full lg:w-0 lg:overflow-hidden lg:border-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo area — long press = Easter egg to moderation */}
        <div className="p-6 pb-4">
          <button className="lg:hidden absolute top-4 right-4 text-sidebar-foreground/60 hover:text-sidebar-foreground" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
          <LogoArea onSecretPress={() => isAdmin && navigate("/moderation")} />
          {isAdmin && (
            <button
              onClick={() => navigate("/moderation")}
              title="Espace de modération"
              className="relative mx-auto mt-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground text-[10px] font-bold transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Modération
              {pendingSheets > 0 && (
                <span className="min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                  {pendingSheets}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {MAIN_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                  isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}>
                <item.icon className={cn("w-5 h-5", isActive && "drop-shadow-sm")} />
                <span className="flex-1">{t(item.label)}</span>
                {isActive && <ChevronRight className="w-4 h-4 opacity-60" />}
              </Link>
            );
          })}

          {/* Jeu et Quiz — répertoire unique (quiz, arcade, aventures,
              laboratoires, arène, examens) : une seule entrée. */}
          <Link
            to="/jeu-et-quiz"
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
              ["/jeu-et-quiz", "/gaming", "/quiz"].includes(location.pathname)
                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}>
            <Dices className="w-5 h-5" />
            <span className="flex-1">{t("nav.gaming")}</span>
            {["/jeu-et-quiz", "/gaming", "/quiz"].includes(location.pathname) && (
              <ChevronRight className="w-4 h-4 opacity-60" />
            )}
          </Link>

          {/* Mes Outils — Grid section */}
          <div className="pt-3 mt-2 border-t border-sidebar-border/50">
            <p className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-sidebar-foreground/40 font-heading">{t("tools.title")}</p>
            <div className="grid grid-cols-2 gap-2">
              {toolItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path} onClick={onClose}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 aspect-square rounded-xl p-2 transition-all duration-200",
                      isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}>
                    <item.icon className="w-5 h-5" />
                    <span className="text-[10px] font-body font-medium text-center leading-tight">{t(item.label)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Focus mode button */}
        <div className="px-3 mb-2">
          <button onClick={() => { onFocus?.(); onClose(); }}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-bold text-white transition shadow-lg"
            style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }}>
            <Zap className="w-4 h-4" />
            <span>{t("sidebar.focus")} 🎯</span>
          </button>
        </div>

        {/* Coins + Merci + Settings — bottom */}
        {profile && (
          <div className="px-3 pb-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <CoinCounter />
              <MerciButton onClick={() => setMerciOpen(true)} />
            </div>
            <Link to="/settings" onClick={onClose}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition"
              title="Paramètres & Profil">
              <SettingsIcon className="w-4 h-4" />
              <span>{t("sidebar.settings")}</span>
            </Link>
          </div>
        )}
        {/* Collapse toggle — floats on sidebar's right edge (desktop only) */}
        {onCollapse && !collapsed && (
          <button
            onClick={onCollapse}
            className="hidden lg:flex absolute top-1/2 -right-4 -translate-y-1/2 z-[60] items-center justify-center w-9 h-9 rounded-full bg-sidebar-primary text-sidebar-primary-foreground shadow-xl hover:scale-110 hover:bg-sidebar-primary/90 transition-all duration-200"
            title="Réduire le menu"
            aria-label="Réduire le menu"
          >
            <ChevronsLeft className="w-5 h-5" />
          </button>
        )}
      </aside>
      <MerciModal open={merciOpen} onClose={() => setMerciOpen(false)} />
    </>
  );
}