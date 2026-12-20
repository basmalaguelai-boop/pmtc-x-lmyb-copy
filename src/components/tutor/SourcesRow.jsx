import { useState } from "react";
import { BookOpen, GraduationCap, Library } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const ICONS = { cours: BookOpen, programme: GraduationCap, bibliotheque: Library };
const KIND_LABEL = { cours: "Cours déposé", programme: "Programme", bibliotheque: "Bibliothèque" };

// Sources affichées sous l'explication du tuteur : ce sur quoi il s'appuie
// (cours déposé, référentiel, fiche de la bibliothèque) au lieu d'une
// affirmation sans contexte.
export default function SourcesRow({ sources }) {
  const [open, setOpen] = useState(false);
  if (!Array.isArray(sources) || !sources.length) return null;

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[9px] font-bold uppercase tracking-wider text-[#9575E8]">Sources</span>
        {sources.map((s, i) => {
          const Icon = ICONS[s.kind] || BookOpen;
          return (
            <button
              key={s.id || i}
              onClick={() => setOpen(true)}
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#DCD6F7] bg-[#F8F5FF] px-2 py-0.5 text-[10px] font-semibold text-[#5B21B6] transition hover:bg-[#F1EAFF]"
              title={s.detail || s.label}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogTitle className="font-heading text-base text-[#2A1F45]">Sources utilisées</DialogTitle>
          <div className="mt-2 space-y-2">
            {sources.map((s, i) => (
              <div key={i} className="rounded-xl border border-[#E5DEF7] bg-[#FAF8FF] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#7C3AED]">
                  {KIND_LABEL[s.kind] || "Source"}
                </p>
                <p className="text-sm font-semibold text-[#2A1F45]">{s.label}</p>
                {s.detail ? <p className="mt-1 text-xs leading-relaxed text-[#5F5878]">{s.detail}</p> : null}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}