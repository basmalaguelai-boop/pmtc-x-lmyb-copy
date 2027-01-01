import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, TriangleAlert } from "lucide-react";
import RunnerGame from "@/components/games/runner/RunnerGame";
import { readGameSession, requestChallenges } from "@/lib/gameContent";

// Page d'un jeu : la source choisie dans le hub est transformée en défis, puis
// le jeu démarre. Le contenu est généré ici, donc un rafraîchissement relance
// simplement la préparation.
export default function GameRunnerPage() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = sp.get("s");

  const [state, setState] = useState({ status: "loading", challenges: [], error: null, source: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const source = readGameSession(sessionId);
    if (!source) {
      setState({
        status: "error",
        challenges: [],
        error: "Cette partie a expiré. Relance un jeu depuis l'espace Jeux.",
        source: null,
      });
      return undefined;
    }
    let alive = true;
    setState({ status: "loading", challenges: [], error: null, source });
    requestChallenges(source)
      .then((data) => {
        if (!alive) return;
        if (data?.error || !data?.challenges?.length) {
          setState({ status: "error", challenges: [], error: data?.error || "Aucun défi reçu.", source });
          return;
        }
        setState({ status: "ready", challenges: data.challenges, error: null, source });
      })
      .catch((e) => {
        if (!alive) return;
        setState({
          status: "error",
          challenges: [],
          error: e?.response?.data?.error || "La préparation des défis a échoué. Réessaie.",
          source,
        });
      });
    return () => {
      alive = false;
    };
  }, [sessionId, attempt]);

  const label = state.source?.chapter || state.source?.label || "Partie";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate("/jeu-et-quiz?section=jeux")}
          className="inline-flex items-center gap-1 rounded-full border border-pink-100 bg-white px-2.5 py-1 text-[11px] font-bold text-pink-900/70 hover:bg-pink-50"
        >
          <ArrowLeft className="w-3 h-3" /> Jeux
        </button>
        <p className="font-heading text-[13px] font-bold text-pink-950 truncate">Runner du cerveau</p>
      </div>

      <p className="text-[11px] text-pink-900/50 truncate">{label}</p>

      {state.status === "loading" && (
        <div className="rounded-2xl bg-white border border-pink-100 p-8 text-center">
          <Loader2 className="w-5 h-5 animate-spin mx-auto text-violet-500" />
          <p className="mt-2 text-[12px] text-pink-900/60">Préparation des défis…</p>
        </div>
      )}

      {state.status === "error" && (
        <div className="rounded-2xl bg-white border border-pink-100 p-6 text-center">
          <TriangleAlert className="w-5 h-5 mx-auto text-amber-500" />
          <p className="mt-2 text-[12px] text-pink-900/70">{state.error}</p>
          {state.source && (
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="mt-3 rounded-xl bg-violet-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-violet-600"
            >
              Réessayer
            </button>
          )}
        </div>
      )}

      {state.status === "ready" && (
        <RunnerGame
          challenges={state.challenges}
          onExit={() => navigate("/jeu-et-quiz?section=jeux")}
        />
      )}
    </div>
  );
}