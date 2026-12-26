import { useSearchParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import EssayStudioWorkspace from "@/components/essay/EssayStudioWorkspace";

export default function EssayStudioPage() {
  const [params] = useSearchParams();
  const initialDiscipline = params.get("discipline") === "english" ? "english" : "hisgeo";

  return (
    <div className="p-5 lg:p-8 min-h-full bg-background">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-end justify-between gap-3 mb-5 flex-wrap">
          <div>
            <Link
              to="/matieres"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold mb-2 bg-muted text-muted-foreground hover:text-foreground transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Matières
            </Link>
            <h1 className="font-heading text-2xl lg:text-3xl font-bold text-foreground leading-tight">
              Essay Studio
            </h1>
            <p className="font-body text-sm text-muted-foreground mt-0.5">
              Section Internationale — HisGeo et English Literature.
            </p>
          </div>
        </div>

        <EssayStudioWorkspace key={initialDiscipline} initialDiscipline={initialDiscipline} />
      </div>
    </div>
  );
}