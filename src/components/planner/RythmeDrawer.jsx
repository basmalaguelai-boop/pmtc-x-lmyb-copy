// RythmeDrawer — Slide-over drawer (right side) containing the ConstraintsForm
// and TimetableImporter. Hides heavy form fields behind a clean Sheet panel.
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import ConstraintsForm from "@/components/planner/ConstraintsForm";
import TimetableImporter from "@/components/planner/TimetableImporter";
import { useLanguage } from "@/lib/LanguageContext";

export default function RythmeDrawer({ open, onOpenChange, constraints, onSaveConstraints, timetable, onSaveTimetable }) {
  const { t } = useLanguage();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span>⚙️</span> {t("pl.myRhythmTitle")}
          </SheetTitle>
          <SheetDescription>{t("pl.rhythmSubtitle")}</SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          <TimetableImporter timetable={timetable} onChange={onSaveTimetable} />
          <ConstraintsForm constraints={constraints} onChange={onSaveConstraints} />
        </div>
      </SheetContent>
    </Sheet>
  );
}