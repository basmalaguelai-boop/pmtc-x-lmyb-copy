import { BookOpen, GraduationCap, Star, TriangleAlert } from "lucide-react";

// Fiche factuelle de l'élève : ce qui vient du profil rempli par Ikhlas, jamais
// une déduction du tuteur. Aucune interprétation, aucun jugement.
export default function ProfileFacts({ profile }) {
  if (!profile) return null;
  const line = [profile.level, profile.track, profile.academic_year].filter(Boolean).join(" · ");
  const specialties = Array.isArray(profile.specialties) ? profile.specialties : [];
  const strong = Array.isArray(profile.strong_subjects) ? profile.strong_subjects : [];
  const weak = Array.isArray(profile.weak_subjects) ? profile.weak_subjects : [];

  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-body font-extrabold uppercase tracking-wider text-[#8A83A0]">
        <GraduationCap className="h-3.5 w-3.5" /> Ta fiche
      </p>
      <div className="rounded-2xl border border-[#EDE4F3] bg-[#FCFAFE] p-3">
        <p className="font-heading text-sm font-bold text-[#2A1F45]">
          {[profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Élève"}
        </p>
        {line && <p className="mt-0.5 font-body text-[11px] text-[#6B6480]">{line}</p>}
        {specialties.length > 0 && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1">
            <BookOpen className="h-3 w-3 text-[#A685E2]" />
            {specialties.map((s) => (
              <span key={s} className="rounded-full bg-[#F5F0FF] px-2 py-0.5 text-[10px] font-body font-semibold text-[#5B21B6]">
                {s}
              </span>
            ))}
          </p>
        )}
        {(strong.length > 0 || weak.length > 0) && (
          <div className="mt-2 space-y-1">
            {strong.length > 0 && (
              <p className="flex items-start gap-1.5 text-[11px] font-body text-[#1E7A5A]">
                <Star className="mt-0.5 h-3 w-3 shrink-0" /> À l'aise en {strong.join(", ")}
              </p>
            )}
            {weak.length > 0 && (
              <p className="flex items-start gap-1.5 text-[11px] font-body text-[#B3402F]">
                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" /> En difficulté en {weak.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}