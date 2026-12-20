// BlockedSlotsModal — Dialog containing the WeeklyAvailability interactive grid.
// Opens from Card 3 of the PlannerControlDeck.
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import WeeklyAvailability from "@/components/planner/WeeklyAvailability";
import { useLanguage } from "@/lib/LanguageContext";

export default function BlockedSlotsModal({ open, onOpenChange, blockedSlots, onChange }) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>🚫</span> {t("pl.blockedTitleFull")}
          </DialogTitle>
          <DialogDescription>{t("pl.blockedHint")}</DialogDescription>
        </DialogHeader>
        <div className="mt-2">
          <WeeklyAvailability blockedSlots={blockedSlots} onChange={onChange} />
        </div>
      </DialogContent>
    </Dialog>
  );
}