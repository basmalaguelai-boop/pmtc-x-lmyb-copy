import { useMemo, useState } from "react";
import { BookMarked, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { MASTERY_LEVELS, MASTERY_META, chapterKey, masteryMeta } from "@/lib/plannerChapters";
import { todayStr } from "@/lib/plannerCalendar";

export default function ChapterPanel({ open, onOpenChange, chapters = [], profile, advanceLearning = false, onAdvanceLearningChange, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState({ subject: "", name: "", studied_date: "", mastery_level: "en_cours", difficulties: "", assessment_result: "" });

  const subjects = useMemo(() => {
    const base = [...(profile?.specialties || []), ...(profile?.options || [])];
    const fromChapters = chapters.map((c) => c.subject);
    return [...new Set([...base, ...fromChapters, "Mathématiques", "Français", "Histoire-Géographie", "Philosophie", "Anglais"].filter(Boolean))];
  }, [profile, chapters]);

  const grouped = useMemo(() => {
    const map = {};
    chapters.forEach((c) => {
      (map[c.subject] ||= []).push(c);
    });
    return map;
  }, [chapters]);

  async function add() {
    if (!form.subject.trim() || !form.name.trim()) {
      toast.error("Renseigne la matière et le chapitre.");
      return;
    }
    await onCreate({
      name: form.name.trim(),
      subject: form.subject.trim(),
      level: profile?.level || "",
      chapter_key: chapterKey(form.subject, form.name),
      studied_date: form.studied_date || todayStr(),
      mastery_level: form.mastery_level,
      next_revision: todayStr(),
      assessment_result: form.assessment_result ? Number(form.assessment_result) : undefined,
      difficulties: form.difficulties || "",
    });
    setForm({ subject: form.subject, name: "", studied_date: "", mastery_level: "en_cours", difficulties: "", assessment_result: "" });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-pink-500" /> Mes chapitres suivis
          </DialogTitle>
        </DialogHeader>

        <p className="text-[11px] text-muted-foreground font-body -mt-1">
          C'est la base de révision du coach : plus elle est précise, plus les sessions sont ciblées (« Résoudre trois exercices de récurrence » plutôt que « Réviser les maths »).
        </p>

        <div className="flex items-center justify-between rounded-2xl border border-border/60 p-3">
          <div>
            <p className="text-xs font-bold">Autoriser l'apprentissage anticipé</p>
            <p className="text-[10px] text-muted-foreground">Par défaut, le coach ne révise que les chapitres déjà étudiés.</p>
          </div>
          <Switch checked={!!advanceLearning} onCheckedChange={onAdvanceLearningChange} />
        </div>

        {/* Liste */}
        <div className="space-y-3">
          {chapters.length === 0 && (
            <p className="text-xs text-muted-foreground">Aucun chapitre pour l'instant. Ajoute-en au moins un par matière.</p>
          )}
          {Object.keys(grouped).map((subject) => (
            <div key={subject}>
              <p className="text-[11px] font-bold text-pink-700 mb-1">{subject}</p>
              <div className="space-y-1">
                {grouped[subject].map((c) => {
                  const meta = masteryMeta(c.mastery_level);
                  return (
                    <div key={c.id} className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border/50 px-2 py-1.5">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.dot }} />
                      <span className="text-xs font-body flex-1 min-w-[110px] truncate">{c.name}</span>
                      <Select value={c.mastery_level || "non_vu"} onValueChange={(v) => onUpdate(c, { mastery_level: v })}>
                        <SelectTrigger className="h-6 text-[10px] w-[104px] border-none bg-transparent px-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {MASTERY_LEVELS.map((m) => <SelectItem key={m} value={m} className="text-xs">{MASTERY_META[m].label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <span className="text-[10px] text-muted-foreground w-[86px] shrink-0">
                        {c.next_revision ? `rév. ${c.next_revision.slice(5)}` : "—"}
                      </span>
                      <button onClick={() => onDelete(c)} className="p-1 text-muted-foreground hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Ajout */}
        <div className="rounded-2xl border border-border/60 p-3 space-y-2">
          <p className="text-xs font-bold">Ajouter un chapitre</p>
          <div className="grid sm:grid-cols-2 gap-2">
            <div>
              <Label className="text-[11px]">Matière</Label>
              <Input list="chapter-subjects" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Mathématiques" className="h-8 text-xs" />
              <datalist id="chapter-subjects">
                {subjects.map((s) => <option key={s} value={s} />)}
              </datalist>
            </div>
            <div>
              <Label className="text-[11px]">Chapitre</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Suites et récurrence" className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px]">Étudié le</Label>
              <Input type="date" value={form.studied_date} onChange={(e) => setForm({ ...form, studied_date: e.target.value })} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px]">Maîtrise actuelle</Label>
              <Select value={form.mastery_level} onValueChange={(v) => setForm({ ...form, mastery_level: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MASTERY_LEVELS.map((m) => <SelectItem key={m} value={m} className="text-xs">{MASTERY_META[m].label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[11px]">Note d'évaluation (/20, optionnel)</Label>
              <Input type="number" min="0" max="20" value={form.assessment_result} onChange={(e) => setForm({ ...form, assessment_result: e.target.value })} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px]">Difficultés (optionnel)</Label>
              <Input value={form.difficulties} onChange={(e) => setForm({ ...form, difficulties: e.target.value })} placeholder="Initialisation de la récurrence" className="h-8 text-xs" />
            </div>
          </div>
          <button onClick={add} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-500 text-white text-xs font-bold hover:bg-pink-600">
            <Plus className="w-3.5 h-3.5" /> Ajouter le chapitre
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}