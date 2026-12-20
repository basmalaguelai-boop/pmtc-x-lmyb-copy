import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GEOMETRY_CHAPTERS } from "@/lib/geometryExercises";
import GeometryExerciseView from "@/components/matieres/GeometryExerciseView";

export default function GeometryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);

  // Direct chapter opening — no intermediate list page
  useEffect(() => {
    const chapterId = location.state?.chapterId;
    if (chapterId && GEOMETRY_CHAPTERS.find(c => c.id === chapterId)) {
      setSelectedChapter(chapterId);
      setExerciseIdx(0);
    } else {
      // No chapterId → redirect back to matieres tree
      navigate("/matieres");
    }
  }, [location.state, navigate]);

  if (!selectedChapter) return null;

  const chapter = GEOMETRY_CHAPTERS.find(c => c.id === selectedChapter);
  if (!chapter) { navigate("/matieres"); return null; }
  const exercise = chapter.exercises[exerciseIdx];

  return (
    <div className="p-5 lg:p-8 min-h-full bg-background">
      <GeometryExerciseView
        key={`${chapter.id}-${exerciseIdx}`}
        chapter={chapter}
        exercise={exercise}
        exerciseNum={exerciseIdx + 1}
        totalExercises={chapter.exercises.length}
        hasPrev={exerciseIdx > 0}
        hasNext={exerciseIdx < chapter.exercises.length - 1}
        onPrev={() => setExerciseIdx(i => Math.max(0, i - 1))}
        onNext={() => setExerciseIdx(i => Math.min(chapter.exercises.length - 1, i + 1))}
        onBack={() => navigate(-1)}
      />
    </div>
  );
}