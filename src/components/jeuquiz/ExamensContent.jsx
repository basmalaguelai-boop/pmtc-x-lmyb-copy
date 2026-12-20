import { Link } from "react-router-dom";
import { FileText, ClipboardCheck, PenLine, ArrowUpRight } from "lucide-react";
import { activityHref, getChapters, SUBJECT_INFO, SUBJECT_ORDER } from "@/lib/gameCatalog";

// Examens : annales existantes par matière + accès aux évaluations de PMTC.
export default function ExamensContent({ level }) {
  const rows = SUBJECT_ORDER.map((s) => {
    const lang = s === "langues" ? "english" : null;
    const sub = s === "physique" ? "physique" : null;
    const first = getChapters(s, lang, sub, level)[0];
    return { subject: s, href: first ? activityHref({ subject: s, level, chapter: first, game: "annales", subSubject: sub, language: lang }) : null };
  });

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <Link
          to="/eval/examen"
          className="rounded-2xl bg-white border border-pink-100 p-4 hover:shadow-md transition flex items-start gap-3"
        >
          <span className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4 h-4 text-violet-700" />
          </span>
          <div>
            <p className="font-heading font-bold text-[13px] text-pink-950">Passer une évaluation</p>
            <p className="text-[11px] text-pink-900/55">Sujet chronométré, puis correction détaillée.</p>
          </div>
        </Link>
        <Link
          to="/eval/corriger"
          className="rounded-2xl bg-white border border-pink-100 p-4 hover:shadow-md transition flex items-start gap-3"
        >
          <span className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center shrink-0">
            <PenLine className="w-4 h-4 text-pink-700" />
          </span>
          <div>
            <p className="font-heading font-bold text-[13px] text-pink-950">Faire corriger ma copie</p>
            <p className="text-[11px] text-pink-900/55">Photo ou PDF de la copie, correction annotée.</p>
          </div>
        </Link>
      </div>

      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40 mb-2">
          Annales et sujets corrigés · {level === "3e" ? "Brevet" : "Bac"}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {rows.map((r) => (
            <div key={r.subject} className="rounded-xl border border-pink-100 px-3 py-2.5">
              <p className="text-[11px] font-bold text-pink-950">
                {SUBJECT_INFO[r.subject].emoji} {SUBJECT_INFO[r.subject].label}
              </p>
              {r.href ? (
                <Link to={r.href} className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-violet-700 hover:underline">
                  <FileText className="w-3 h-3" /> Ouvrir les annales <ArrowUpRight className="w-3 h-3" />
                </Link>
              ) : (
                <p className="text-[10px] text-pink-900/40 mt-1">Annales indisponibles pour ce niveau.</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-pink-900/40">
        Les sujets officiels restent hébergés par leurs sources d'origine ; PMTC ne conserve que les liens vérifiés.
      </p>
    </div>
  );
}