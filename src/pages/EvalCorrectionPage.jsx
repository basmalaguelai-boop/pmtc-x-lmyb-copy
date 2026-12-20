import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PenLine } from "lucide-react";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import MyCopyCorrection from "@/components/tutor/evaluation/MyCopyCorrection";
import CorrectionHistory from "@/components/tutor/evaluation/CorrectionHistory";
import * as FR from "@/lib/curriculum";
import * as US from "@/lib/curriculumUS";

const FALLBACK_SUBJECTS = ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Philosophie", "Anglais", "SES"];

// Espace correction : le dépôt du sujet et de la copie est le cœur de l'écran,
// pas une fenêtre par-dessus autre chose. L'oral avec le tuteur n'arrive
// qu'après, et seulement si l'élève le demande.
export default function EvalCorrectionPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const level = profile?.level || "";
  const data = profile?.school_system === "american" ? US : FR;
  const subjects = (level && data.getSubjectsForLevel(level)) || FALLBACK_SUBJECTS;
  const [subject, setSubject] = useState("");
  const [histKey, setHistKey] = useState(0);

  function askTutor(prompt) {
    sessionStorage.setItem("tutor_auto_message", prompt);
    navigate("/tutor");
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-[#F5F0FF] via-background to-background">
      <div className="mx-auto w-full max-w-4xl px-4 py-6">
        <div className="rounded-3xl border border-[#EDE9F7] bg-white p-4 shadow-[0_18px_44px_-34px_rgba(42,31,69,0.65)] sm:p-5">
          <div className="flex items-start gap-3">
            <Link
              to="/tutor"
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#EDE9F7] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#2A1F45] transition hover:border-[#D3C5F3] hover:bg-[#F2EDFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour
            </Link>
            <div className="min-w-0">
              <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight text-[#2A1F45]">
                Corriger mon évaluation
              </h1>
              <p className="mt-1 font-body text-sm leading-snug text-[#6B6480]">
                Dépose ton sujet et ta copie. Je lis d'abord, tu vérifies la lecture, puis je corrige exercice par exercice.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-[#FAF8FF] p-3">
            <p className="flex items-center gap-1.5 font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">
              <PenLine className="h-3 w-3" /> Matière (facultatif)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {subjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubject(subject === s ? "" : s)}
                  className={`rounded-full border-2 px-3 py-1.5 font-body text-[11px] font-semibold transition ${
                    subject === s
                      ? "border-[#7C3AED] bg-[#F2EDFF] text-[#4C1D95] shadow-sm"
                      : "border-[#EDE9F7] bg-white text-[#4B4560] hover:border-[#D3C5F3]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-3xl border border-[#EDE9F7] bg-white p-4 shadow-sm sm:p-6">
          <MyCopyCorrection
            subject={subject}
            level={level}
            schoolSystem={profile?.school_system || "french"}
            onAskTutor={askTutor}
            onSaved={() => setHistKey((k) => k + 1)}
          />
        </div>

        <div className="mt-4">
          <CorrectionHistory refreshKey={histKey} />
        </div>
      </div>
    </div>
  );
}