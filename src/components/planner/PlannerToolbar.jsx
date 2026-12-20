import { useState } from "react";
import { BookMarked, CalendarDays, Camera, Clock, Lock, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import QuickAddTask from "@/components/planner/QuickAddTask";
import PronoteImporter from "@/components/planner/PronoteImporter";
import AddTaskForm from "@/components/planner/AddTaskForm";
import PhotoTimetableImporter from "@/components/planner/PhotoTimetableImporter";
import RythmeDrawer from "@/components/planner/RythmeDrawer";
import BlockedSlotsModal from "@/components/planner/BlockedSlotsModal";

function ToolButton({ icon: Icon, label, onClick, active }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition ${
        active ? "bg-pink-100 border-pink-300 text-pink-800" : "bg-card border-border/60 text-foreground hover:bg-pink-50 hover:border-pink-200"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

export default function PlannerToolbar({ level, onTaskAdded, timetable, saveTimetable, constraints, saveConstraints, blockedSlots, saveBlockedSlots, onOpenSchool, onOpenChapters }) {
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showRythme, setShowRythme] = useState(false);
  const [showBlocked, setShowBlocked] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-200 text-pink-900 border border-pink-300 text-[11px] font-bold hover:bg-pink-300 transition"
        >
          <Plus className="w-3.5 h-3.5" /> Devoir
        </button>
        <ToolButton icon={Camera} label="Emploi du temps" onClick={() => setShowImport(true)} active={!!timetable} />
        <ToolButton icon={Clock} label="Mon rythme" onClick={() => setShowRythme(true)} />
        <ToolButton icon={Lock} label={`Créneaux (${blockedSlots?.length || 0})`} onClick={() => setShowBlocked(true)} />
        <ToolButton icon={CalendarDays} label="Calendrier scolaire" onClick={onOpenSchool} />
        <ToolButton icon={BookMarked} label="Chapitres" onClick={onOpenChapters} />
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nouveau devoir</DialogTitle></DialogHeader>
          <QuickAddTask level={level} onSuccess={() => { setShowAdd(false); onTaskAdded?.(); }} />
          <div className="relative my-1">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">ou importer depuis Pronote</span></div>
          </div>
          <PronoteImporter level={level} onSuccess={() => { setShowAdd(false); onTaskAdded?.(); }} />
          <div className="relative my-1">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">ou remplir le formulaire</span></div>
          </div>
          <AddTaskForm level={level} onSuccess={() => { setShowAdd(false); onTaskAdded?.(); }} />
        </DialogContent>
      </Dialog>

      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Importer mon emploi du temps</DialogTitle></DialogHeader>
          <PhotoTimetableImporter
            onConfirm={(data) => {
              saveTimetable(data);
              setShowImport(false);
              const n = (data.weekA || []).concat(data.weekB || []).reduce((acc, d) => acc + (d.slots || []).length, 0);
              toast.success(`${n} créneau(x) de cours enregistrés : le coach ne planifiera jamais dessus.`);
            }}
          />
        </DialogContent>
      </Dialog>

      <RythmeDrawer open={showRythme} onOpenChange={setShowRythme} constraints={constraints} onSaveConstraints={saveConstraints} timetable={timetable} onSaveTimetable={saveTimetable} />
      <BlockedSlotsModal open={showBlocked} onOpenChange={setShowBlocked} blockedSlots={blockedSlots} onChange={saveBlockedSlots} />
    </>
  );
}