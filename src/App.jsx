import { useState, useEffect } from "react"
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import AppLayout from './components/layout/AppLayout';
import OnboardingModal from './components/onboarding/OnboardingModal';
import OnboardingExpress from './components/onboarding/OnboardingExpress';
import DomainRejection from './components/DomainRejection';
import LandingAuthPage from './components/LandingAuthPage';
import DemoDashboard from './components/DemoDashboard';
import EmailVerificationPending from './components/EmailVerificationPending';
import { LanguageProvider } from '@/lib/LanguageContext';
import { CoinsProvider } from '@/lib/CoinsContext';
import { CelebrationProvider } from '@/lib/CelebrationContext';
import ComboBadge from '@/components/home/ComboBadge';
import AnnouncementBell from '@/components/home/AnnouncementBell';
import { ShieldAlert } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { setSheetUserId } from "@/lib/sheetGeneration";
import Settings from './pages/Settings';
import { useStudentProfile } from './hooks/useStudentProfile';
import Home from './pages/Home';
import Library from './pages/Library';
import JeuEtQuiz from './pages/JeuEtQuiz';
import GamingEntry from './components/gaming/GamingEntry';
import GameRunnerPage from './pages/GameRunnerPage';
import TutorPage from './pages/TutorPage.jsx';
import Planner from './pages/Planner';
import TodayFocus from './pages/TodayFocus';
import Moderation from './pages/Moderation';
import Formulas from './pages/Formulas';
import PythonPage from './pages/PythonPage';
import TutorSessionPage from './pages/TutorSessionPage';
import EvalCorrectionPage from './pages/EvalCorrectionPage';
import EvalExamPage from './pages/EvalExamPage';
import OeuvresAuProgramme from './pages/OeuvresAuProgramme';
import BookStudyDashboard from './pages/BookStudyDashboard';
import MethodoPage from './pages/MethodoPage';
import LexiquePage from './pages/LexiquePage';
import MatieresPage from './pages/MatieresPage';
import EssayStudioPage from './pages/EssayStudioPage';
import HistoireGeoPage from './pages/HistoireGeoPage';
import OutilsPage from './pages/OutilsPage';
import MonCerveauRoom from './pages/MonCerveauRoom';
import Boutique from './pages/Boutique';
import Calculatrice from './pages/Calculatrice';
import GeometryPage from './pages/GeometryPage';
import MathExercisePage from './pages/MathExercisePage';
import ScienceModulePage from './pages/ScienceModulePage';
import MascotPlayground from './pages/MascotPlayground';
import PhiloNotionPage from './pages/PhiloNotionPage';
import BDPage from './pages/BDPage';
import "@/lib/audioService"; // Global audio unlock — registers first-tap listener app-wide
import useUrgentNotifications from "@/hooks/useUrgentNotifications";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, user } = useAuth();
  const { profile, loading: loadingProfile, refetch } = useStudentProfile();
  const isDomainValid = user?.email?.toLowerCase().endsWith("@mylfigp.org");
  const [demoActive, setDemoActive] = useState(false);
  const [forceLogin, setForceLogin] = useState(false);

  // Bind sheet/annotation storage to current user for per-user isolation
  useEffect(() => {
    if (user?.id) setSheetUserId(user.id);
  }, [user?.id]);

  // Notifications navigateur (laptop/tablette/web) pour les devoirs urgents.
  // Complète le workflow serveur (email + push natif mobile).
  useUrgentNotifications(!!user);

  // Mode Découverte — accès invité 10 min, hors gate d'auth.
  if (demoActive) {
    return (
      <DemoDashboard
        onExit={(toLogin) => {
          setDemoActive(false);
          if (toLogin) setForceLogin(true);
        }}
      />
    );
  }

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth || loadingProfile) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Écran de pré-accueil brandé avant la connexion sécurisée
      return <LandingAuthPage onStartDemo={() => setDemoActive(true)} initialMode={forceLogin ? "login" : "menu"} />;
    }
  }

  // Domain restriction — only @mylfigp.org emails allowed
  if (user && !isDomainValid) {
    return <DomainRejection email={user.email} />;
  }

  // Compte suspendu par la modération : l'accès reste fermé jusqu'à réactivation.
  if (user && user.account_status === "suspended") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#FDF2F8" }}>
        <div className="max-w-md w-full rounded-3xl bg-white border border-pink-100 shadow-xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7 text-rose-600" />
          </div>
          <h1 className="font-heading text-xl font-bold text-pink-950">Compte suspendu</h1>
          <p className="text-sm text-pink-900/60 mt-2">
            {user.status_reason || "Contacte l'administration de ton établissement pour rétablir ton accès."}
          </p>
          <button
            onClick={() => base44.auth.logout()}
            className="mt-5 px-4 py-2 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-600"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  // Email verification — bloqué tant que le compte n'est pas vérifié
  if (user && user.email_verified === false) {
    return <EmailVerificationPending email={user.email} />;
  }

  // Show onboarding if no profile yet
  if (!profile) {
    return <OnboardingExpress onComplete={() => refetch()} />;
  }

  // Render the main app
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/library" element={<Library />} />
        <Route path="/quiz" element={<Navigate to="/jeu-et-quiz?section=quiz" replace />} />
        <Route path="/tutor" element={<TutorPage />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/today" element={<TodayFocus />} />
        <Route path="/moderation" element={<Moderation />} />
        <Route path="/formulas" element={<Formulas />} />
        <Route path="/python" element={<PythonPage />} />
        <Route path="/tutor-session" element={<TutorSessionPage />} />
        <Route path="/eval/corriger" element={<EvalCorrectionPage />} />
        <Route path="/eval/examen" element={<EvalExamPage />} />
        <Route path="/oeuvres-au-programme" element={<OeuvresAuProgramme />} />
        <Route path="/oeuvres/:bookId" element={<BookStudyDashboard />} />
        <Route path="/methodo" element={<MethodoPage />} />
        <Route path="/jeu-et-quiz" element={<JeuEtQuiz />} />
        <Route path="/gaming" element={<GamingEntry />} />
        <Route path="/jeu-runner" element={<GameRunnerPage />} />
        <Route path="/bd" element={<BDPage />} />
        <Route path="/lexique" element={<LexiquePage />} />
        <Route path="/matieres" element={<MatieresPage />} />
        <Route path="/essay-studio" element={<EssayStudioPage />} />
        <Route path="/hist-geo-emc" element={<HistoireGeoPage />} />
        <Route path="/outils" element={<OutilsPage />} />
        <Route path="/mon-cerveau" element={<MonCerveauRoom />} />
        <Route path="/boutique" element={<Boutique />} />
        <Route path="/calculatrice" element={<Calculatrice />} />
        <Route path="/geometrie" element={<GeometryPage />} />
        <Route path="/math-exercice" element={<MathExercisePage />} />
        <Route path="/science-module" element={<ScienceModulePage />} />
        <Route path="/mascot-playground" element={<MascotPlayground />} />
        <Route path="/philo-notion" element={<PhiloNotionPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <LanguageProvider>
      <CoinsProvider>
      <CelebrationProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <ComboBadge />
        <AnnouncementBell />
        <Toaster />
      </QueryClientProvider>
      </CelebrationProvider>
      </CoinsProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}

export default App