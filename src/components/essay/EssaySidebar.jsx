import { PenLine, GraduationCap, Map, Presentation as PresentationIcon, Compass } from "lucide-react";
import { DISCIPLINES } from "@/lib/essayStudio";

const WORKSPACE = [
  { id: "build", label: "Build & Learn", icon: PenLine },
  { id: "grade", label: "Grade My Essay", icon: GraduationCap },
  { id: "tutor", label: "Tutor & Maps", icon: Map },
  { id: "present", label: "Presentation", icon: PresentationIcon },
];

export default function EssaySidebar({ discipline, onDisciplineChange, onWorkspace }) {
  return (
    <aside className="shrink-0 bg-card border-border border-b lg:border-b-0 lg:border-r lg:w-64 p-3 lg:p-4 flex flex-col gap-4">
      <div className="hidden lg:block">
        <p className="font-heading font-bold text-lg text-foreground leading-tight">Essay Studio</p>
        <p className="text-[11px] text-muted-foreground font-body">HisGeo · English ACL</p>
      </div>

      <div>
        <p className="hidden lg:block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
          Discipline
        </p>
        <div className="inline-flex w-full rounded-full bg-muted p-1">
          {DISCIPLINES.map((d) => {
            const active = d.id === discipline.id;
            return (
              <button
                key={d.id}
                onClick={() => onDisciplineChange(d.id)}
                className={`flex-1 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  active ? "text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
                style={active ? { background: d.accent } : {}}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="hidden lg:block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
          Workspace
        </p>
        <div className="flex lg:flex-col gap-1 overflow-x-auto scrollbar-hide">
          {WORKSPACE.map((item) => {
            const Icon = item.icon;
            const active = item.id === "build";
            return (
              <button
                key={item.id}
                onClick={() => onWorkspace(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  active ? "text-white" : "text-foreground hover:bg-muted"
                }`}
                style={active ? { background: discipline.accent } : {}}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="hidden lg:block mt-auto rounded-xl border border-border bg-muted/40 p-3">
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-4 h-4" style={{ color: discipline.accent }} />
          <p className="text-xs font-bold text-foreground">{discipline.dossier.label}</p>
        </div>
        <p className="text-[11px] leading-snug text-muted-foreground font-body">{discipline.dossier.text}</p>
      </div>
    </aside>
  );
}