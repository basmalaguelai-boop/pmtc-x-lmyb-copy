import { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { getSubjectsForLevel } from "@/lib/plannerSubjects";
import { useLanguage } from "@/lib/LanguageContext";

const GROUP_LABEL_KEYS = {
  core: "pl.groupCore",
  lv2: "pl.groupLv2",
  specialties: "pl.groupSpecialties",
  optional: "pl.groupOptional",
};

export default function AddTaskForm({ onSuccess, level }) {
  const { t } = useLanguage();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("moyenne");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subjectGroups = useMemo(() => getSubjectsForLevel(level), [level]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title || !subject || !dueDate) {
      toast.error(t("pl.fillAll"));
      return;
    }
    setSubmitting(true);
    await base44.entities.StudyTask.create({
      title,
      subject,
      due_date: dueDate,
      priority,
      duration_minutes: duration ? parseInt(duration) : 30,
      notes,
      completed: false,
    });
    toast.success(t("pl.taskAdded"));
    onSuccess();
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>{t("pl.taskTitle")}</Label>
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={t("pl.titlePlaceholder")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>{t("pl.subjectRequired")}</Label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger><SelectValue placeholder={t("pl.subject")} /></SelectTrigger>
            <SelectContent>
              {["core", "lv2", "specialties", "optional"].map((g) => {
                const items = subjectGroups[g];
                if (!items?.length) return null;
                return (
                  <div key={g}>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground/70 sticky top-0 bg-popover">
                      {t(GROUP_LABEL_KEYS[g])}
                    </div>
                    {items.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </div>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t("pl.dueDate")}</Label>
          <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>{t("pl.priority")}</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="haute">{t("pl.priHighOpt")}</SelectItem>
              <SelectItem value="moyenne">{t("pl.priMediumOpt")}</SelectItem>
              <SelectItem value="basse">{t("pl.priLowOpt")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t("pl.duration")}</Label>
          <Input type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="30" />
        </div>
      </div>
      <div>
        <Label>{t("pl.notes")}</Label>
        <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder={t("pl.notesPlaceholder")} rows={2} />
      </div>
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
        {t("pl.addTaskBtn")}
      </Button>
    </form>
  );
}