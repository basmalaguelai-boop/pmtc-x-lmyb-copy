import { Link } from "react-router-dom";
import { BookOpen, ArrowRight, Target, TrendingUp, History } from "lucide-react";
import { SUBJECT_INFO, subjectKeyFromLabel } from "@/lib/gameCatalog";

function Panel({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl bg-white border border-pink-100 p-4">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-pink-900/40 mb-2.5">
        <Icon className="w-3.5 h-3.5" /> {title}
      </p>
      {children}
    </section>
  );
}

// Espaces personnels : uniquement des données réelles, sinon rien.
export default function PersonalSpaces({ data, onSubject, onSection }) {
  if (!data) return null;
  const { recent, results, avg, chaptersToReview, weakSubjects, labsCompleted, masteredCount, chaptersCount } = data;

  return (
    <div className="grid lg:grid-cols-2 gap-3">
      {recent.length > 0 && (
        <Panel icon={History} title="Reprendre ma dernière activité">
          <Link
            to={recent[0].href}
            className="flex items-center justify-between gap-2 rounded-xl bg-violet-50 border border-violet-100 px-3 py-2.5 hover:bg-violet-100/70 transition"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-pink-950 truncate">{recent[0].label}</p>
              <p className="text-[10px] text-pink-900/50 truncate">
                {recent[0].subject}
                {recent[0].chapter ? ` · ${recent[0].chapter}` : ""}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-violet-600 shrink-0" />
          </Link>
          {recent.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recent.slice(1, 5).map((r) => (
                <Link
                  key={r.href}
                  to={r.href}
                  className="px-2 py-1 rounded-lg bg-pink-50 border border-pink-100 text-[10px] font-bold text-pink-900/70 hover:bg-pink-100"
                >
                  {r.label}
                </Link>
              ))}
            </div>
          )}
        </Panel>
      )}

      {chaptersToReview.length > 0 && (
        <Panel icon={Target} title="Mes notions à revoir">
          <ul className="space-y-1.5">
            {chaptersToReview.slice(0, 4).map((c) => {
              const key = subjectKeyFromLabel(c.subject);
              return (
                <li key={c.id} className="flex items-center gap-2">
                  <button
                    onClick={() => (key ? onSubject(key) : onSection("quiz"))}
                    className="flex-1 text-left text-[11px] font-bold text-pink-950 hover:underline truncate"
                  >
                    {c.name}
                    <span className="text-[10px] font-normal text-pink-900/45"> · {c.subject}</span>
                  </button>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                    {c.mastery_level === "fragile" ? "fragile" : "à revoir"}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {weakSubjects.length > 0 && (
        <Panel icon={TrendingUp} title="Mes recommandations">
          <ul className="space-y-1.5">
            {weakSubjects.map((w) => {
              const key = subjectKeyFromLabel(w.subject);
              return (
                <li key={w.subject} className="flex items-center justify-between gap-2">
                  <p className="text-[11px] text-pink-950">
                    <b>{w.subject}</b> — moyenne {w.avg}% sur {w.count} quiz
                  </p>
                  <button
                    onClick={() => (key ? onSubject(key) : onSection("quiz"))}
                    className="text-[10px] font-bold text-violet-700 hover:underline shrink-0"
                  >
                    S'entraîner
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      <Panel icon={BookOpen} title="Ma progression">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-pink-50/70 border border-pink-100 py-2">
            <p className="font-heading font-bold text-lg text-pink-950">{avg === null ? "—" : `${avg}%`}</p>
            <p className="text-[9px] text-pink-900/50">moyenne quiz</p>
          </div>
          <div className="rounded-xl bg-violet-50/70 border border-violet-100 py-2">
            <p className="font-heading font-bold text-lg text-pink-950">{results.length}</p>
            <p className="text-[9px] text-pink-900/50">quiz terminés</p>
          </div>
          <div className="rounded-xl bg-sky-50/70 border border-sky-100 py-2">
            <p className="font-heading font-bold text-lg text-pink-950">{labsCompleted}</p>
            <p className="text-[9px] text-pink-900/50">labos terminés</p>
          </div>
        </div>
        <p className="text-[10px] text-pink-900/45 mt-2">
          {chaptersCount > 0
            ? `${masteredCount} chapitre(s) maîtrisé(s) sur ${chaptersCount} suivis.`
            : "Aucun chapitre suivi pour l'instant : ajoute-en depuis le planning."}
        </p>
      </Panel>

      {results.length > 0 && (
        <Panel icon={History} title="Mon historique">
          <ul className="space-y-1">
            {results.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-pink-950">{r.quiz_title || r.subject}</span>
                <span className="text-pink-900/45 shrink-0">
                  {r.score}% · {new Date(r.created_date).toLocaleDateString("fr-FR")}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}