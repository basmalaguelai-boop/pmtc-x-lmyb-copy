import { useCurriculum } from "@/hooks/useCurriculum";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function LevelSubjectPicker({ level, setLevel, subject, setSubject, chapter, setChapter, showChapter = true }) {
  const { LEVELS, getSubjectsForLevel, getChaptersForSubject } = useCurriculum();
  const subjects = level ? getSubjectsForLevel(level) : [];
  const chapters = (subject && level) ? getChaptersForSubject(subject, level) : [];

  return (
    <div className="flex flex-wrap gap-4">
      <div className="min-w-[160px] flex-1">
        <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Niveau</Label>
        <Select value={level} onValueChange={(v) => { setLevel(v); setSubject(""); if (setChapter) setChapter(""); }}>
          <SelectTrigger className="bg-card">
            <SelectValue placeholder="Choisir un niveau" />
          </SelectTrigger>
          <SelectContent>
            {LEVELS.map((l) => (
              <SelectItem key={l} value={l}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-w-[180px] flex-1">
        <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matière</Label>
        <Select value={subject} onValueChange={(v) => { setSubject(v); if (setChapter) setChapter(""); }} disabled={!level}>
          <SelectTrigger className="bg-card">
            <SelectValue placeholder="Choisir une matière" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showChapter && (
        <div className="min-w-[200px] flex-1">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Chapitre</Label>
          <Select value={chapter} onValueChange={setChapter} disabled={!subject}>
            <SelectTrigger className="bg-card">
              <SelectValue placeholder="Choisir un chapitre" />
            </SelectTrigger>
            <SelectContent>
              {chapters.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}