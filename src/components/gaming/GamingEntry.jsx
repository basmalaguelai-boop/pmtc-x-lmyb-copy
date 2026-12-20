import { Navigate, useLocation } from "react-router-dom";
import GamingPage from "@/pages/GamingPage";

// Ancienne route /gaming : les liens profonds du planning (…&game=…) ouvrent
// toujours l'activité ; un simple /gaming renvoie vers le répertoire unifié.
export default function GamingEntry() {
  const { search } = useLocation();
  const hasActivity = new URLSearchParams(search).get("game");
  if (!hasActivity) return <Navigate to={`/jeu-et-quiz${search}`} replace />;
  return <GamingPage />;
}