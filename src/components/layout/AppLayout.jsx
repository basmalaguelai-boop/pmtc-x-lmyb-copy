import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import TourGuide from "@/components/tour/TourGuide";
import { APP_TOUR_STEPS } from "@/lib/tourSteps";
import { Menu, Zap, ChevronsRight } from "lucide-react";
import Sidebar from "./Sidebar";
import AccessibilityBar from "@/components/accessibility/AccessibilityBar";
import FocusMode from "@/components/focus/FocusMode";
import FloatingTimer from "@/components/focus/FloatingTimer";
import UniversalAssistant from "@/components/UniversalAssistant";
import SheetGenerationIndicator from "@/components/layout/SheetGenerationIndicator";
import AppFooter from "@/components/layout/AppFooter";
import CoinCounter from "@/components/coins/CoinCounter";
import SoundToggle from "@/components/layout/SoundToggle";
import CoinPopup from "@/components/coins/CoinPopup";
import { AnimatePresence } from "framer-motion";
import { FocusTimerProvider } from "@/lib/FocusTimerContext";
import { CustomizationProvider } from "@/lib/CustomizationContext";
import { base44 } from "@/api/base44Client";

const PATH_FEATURES = {
  "/": { key: "home", label: "Accueil" },
  "/library": { key: "library", label: "Bibliothèque de fiches" },
  "/quiz": { key: "quiz", label: "Quiz" },
  "/tutor": { key: "tutor", label: "Tuteur Georgie" },
  "/tutor-session": { key: "tutor", label: "Tuteur Georgie" },
  "/planner": { key: "planner", label: "Planning intelligent" },
  "/today": { key: "planner", label: "Planning intelligent" },
  "/eval/corriger": { key: "eval", label: "Évaluations et corrections" },
  "/eval/examen": { key: "eval", label: "Évaluations et corrections" },
  "/gaming": { key: "gaming", label: "Jeux et parcours" },
  "/jeu-et-quiz": { key: "gaming", label: "Jeu et Quiz" },
  "/matieres": { key: "matieres", label: "Matières et cours" },
  "/oeuvres-au-programme": { key: "oeuvres", label: "Œuvres au programme" },
  "/methodo": { key: "methodo", label: "Méthodologie" },
  "/lexique": { key: "lexique", label: "Lexique" },
  "/formulas": { key: "formulas", label: "Formules" },
  "/calculatrice": { key: "calculatrice", label: "Calculatrice" },
  "/geometrie": { key: "geometrie", label: "Géométrie" },
  "/python": { key: "python", label: "Python" },
  "/science-module": { key: "labs", label: "Laboratoires" },
  "/bd": { key: "bd", label: "Bande dessinée" },
  "/boutique": { key: "boutique", label: "Boutique" },
  "/mon-cerveau": { key: "brain", label: "Mon cerveau" },
  "/outils": { key: "outils", label: "Outils" },
  "/hist-geo-emc": { key: "histgeo", label: "Histoire-Géo" },
};

export default function AppLayout() {
  const [showTour, setShowTour] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Auto-show tour on first visit
  useEffect(() => {
    if (!localStorage.getItem("tour_completed")) {
      const t = setTimeout(() => setShowTour(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  // Trigger tour from Settings (sessionStorage) on navigation
  useEffect(() => {
    if (sessionStorage.getItem("trigger_tour") === "1") {
      sessionStorage.removeItem("trigger_tour");
      const t = setTimeout(() => setShowTour(true), 600);
      return () => clearTimeout(t);
    }
  }, [location.pathname]);

  // Trigger tour from Home tutorial button (custom event)
  useEffect(() => {
    function startTour() { setShowTour(true); }
    window.addEventListener("start-tour", startTour);
    return () => window.removeEventListener("start-tour", startTour);
  }, []);

  // Journalisation réelle : chaque page consultée alimente les statistiques
  // de fonctionnalités du centre de contrôle (aucun contenu privé).
  useEffect(() => {
    const feature = PATH_FEATURES[location.pathname] || { key: "home", label: "Accueil" };
    base44.functions
      .invoke("trackEvent", { kind: "feature", feature: feature.key, label: feature.label })
      .catch(() => {});
  }, [location.pathname]);

  // Erreurs applicatives : remontées pour l'onglet Performance technique.
  useEffect(() => {
    const report = (message) =>
      base44.functions
        .invoke("trackEvent", { kind: "error", feature: "app", label: String(message || "erreur").slice(0, 120), success: false })
        .catch(() => {});
    const onError = (e) => report(e?.message || e?.error?.message);
    const onRejection = (e) => report(e?.reason?.message || e?.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  // Durée d'utilisation : une session par ouverture, mise à jour toutes les 5 min.
  useEffect(() => {
    const started = Date.now();
    let id = null;
    base44.functions
      .invoke("trackEvent", { kind: "session" })
      .then((r) => {
        id = r?.data?.id || null;
      })
      .catch(() => {});
    const send = () => {
      if (!id) return;
      base44.functions
        .invoke("trackEvent", { action: "update", id, duration_seconds: Math.round((Date.now() - started) / 1000) })
        .catch(() => {});
    };
    const timer = setInterval(send, 5 * 60 * 1000);
    window.addEventListener("pagehide", send);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", send);
      send();
    };
  }, []);

  function handleTourComplete() {
    localStorage.setItem("tour_completed", "true");
    setShowTour(false);
  }
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusSession, setFocusSession] = useState(null);

  useEffect(() => {
    function handleLaunchFocus(e) {
      setFocusSession(e.detail);
      setFocusOpen(true);
    }
    window.addEventListener("launch-focus-mode", handleLaunchFocus);
    return () => window.removeEventListener("launch-focus-mode", handleLaunchFocus);
  }, []);

  // Closing the Focus view no longer stops the timer — it keeps running in the
  // background (FocusTimerProvider) and a FloatingTimer surfaces on other pages.
  function closeFocus() {
    setFocusOpen(false);
    setFocusSession(null);
  }
  // Fully stop & dismiss (used by the floating widget's X button).
  function dismissFocus() {
    setFocusOpen(false);
    setFocusSession(null);
  }

  return (
    <FocusTimerProvider>
     <CustomizationProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onFocus={() => setFocusOpen(true)} collapsed={sidebarCollapsed} onCollapse={() => setSidebarCollapsed(true)} />
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Expand sidebar button — visible on desktop when collapsed */}
          {sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="hidden lg:flex absolute top-1/2 left-3 -translate-y-1/2 z-30 items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-xl hover:scale-110 transition-all duration-200"
              title="Afficher le menu"
              aria-label="Afficher le menu"
            >
              <ChevronsRight className="w-5 h-5" />
            </button>
          )}
          {/* Mobile header */}
          <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img src="https://media.base44.com/images/public/69eaebdbb77c5f7857e91869/ffa0130b9_P.png" alt="Logo" className="h-9 rounded-xl object-cover" />
            <div className="ml-auto flex items-center gap-2">
              <SoundToggle />
              <CoinCounter />
              <button
                onClick={() => setFocusOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-md transition"
                style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }}
              >
                <Zap className="w-3.5 h-3.5" /> Focus
              </button>
            </div>
          </header>
          {/* Page content */}
          <main className="flex-1 overflow-y-auto flex flex-col">
            <div className="flex-1">
              <Outlet />
            </div>
            <AppFooter />
          </main>
        </div>
        <AccessibilityBar />
        <UniversalAssistant />
        <SheetGenerationIndicator />

        {/* Floating Picture-in-Picture timer — visible on any page when the
            countdown is active but the Focus view is closed. */}
        {!focusOpen && <FloatingTimer onReopen={() => setFocusOpen(true)} onClose={dismissFocus} />}

        <AnimatePresence>
          {focusOpen && <FocusMode onClose={closeFocus} initialSession={focusSession} />}
        </AnimatePresence>
        <CoinPopup />
        {showTour && <TourGuide steps={APP_TOUR_STEPS} onClose={() => setShowTour(false)} onComplete={handleTourComplete} />}
      </div>
     </CustomizationProvider>
    </FocusTimerProvider>
  );
}