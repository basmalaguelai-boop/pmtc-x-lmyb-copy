import { useStudentProfile } from "@/hooks/useStudentProfile";
import * as FR from "@/lib/curriculum";
import * as US from "@/lib/curriculumUS";

/**
 * Returns the curriculum dataset matching the current user's school_system.
 * Falls back to the French curriculum when there is no profile or no
 * school_system (profiles without school_system stay "french").
 */
export function useCurriculum() {
  const { profile } = useStudentProfile();
  const system = profile?.school_system === "american" ? "american" : "french";
  const data = system === "american" ? US : FR;
  return {
    system,
    LEVELS: data.LEVELS,
    SUBJECTS: data.SUBJECTS,
    CHAPTERS: data.CHAPTERS,
    SUBJECT_ICONS: data.SUBJECT_ICONS,
    SUBJECT_COLORS: data.SUBJECT_COLORS,
    SUBJECT_SOLID: data.SUBJECT_SOLID,
    LEVEL_COLORS: data.LEVEL_COLORS,
    getSubjectsForLevel: data.getSubjectsForLevel,
    getChaptersForSubject: data.getChaptersForSubject,
  };
}