import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Info, Palmtree, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { DAY_NAMES } from "@/lib/plannerCalendar";

const uid = () => `c_${Math.random().toString(36).slice(2, 9)}`;

const SYSTEMS = [
  { id: "french_abroad", label: "Français à l'étranger (AEFE, MLF…)" },
  { id: "french_metropole", label: "Français (métropole)" },
  { id: "american", label: "Américain / international" },
  { id: "other", label: "Autre" },
];

function normDate(s) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const [d, m, y] = s.split(/[/.-]/).map(Number);
  if (!d || !m || !y) return null;
  const year = y < 100 ? 2000 + y : y;
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseHolidayText(text) {
  const rows = [];
  String(text || "").split(/\n+/).forEach((line) => {
    const dates = line.match(/(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})|(\d{4}-\d{2}-\d{2})/g);
    if (!dates || dates.length < 2) return;
    const from = normDate(dates[0]);
    const to = normDate(dates[1]);
    if (!from || !to || to < from) return;
    const label = line.replace(dates[0], "").replace(dates[1], "").replace(/^[\s\-–—:dua]+/i, "").trim() || "Vacances";
    rows.push({ id: uid(), label, from, to, confirmed: false });
  });
  return rows;
}

function Section({ title, icon: Icon, children, action }) {
  return (
    <section className="rounded-2xl border border-border/60 p-3.5">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="w-6 h-6 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5" />
        </span>
        <h3 className="font-heading font-bold text-xs">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function SchoolCalendarPanel({ open, onOpenChange, schoolCalendar, profile, onSave }) {
  const [draft, setDraft] = useState(null);
  const [holidayForm, setHolidayForm] = useState({ label: "", from: "", to: "" });
  const [importText, setImportText] = useState("");
  const [examForm, setExamForm] = useState({ label: "", subject: "", date: "" });
  const [holidayDayForm, setHolidayDayForm] = useState({ label: "", date: "" });
  const [commitForm, setCommitForm] = useState({ label: "", dayIdx: 0, from: "17:00", to: "19:00" });

  useEffect(() => {
    if (!open) return;
    setDraft({
      country: schoolCalendar?.country || "",
      city: schoolCalendar?.city || "",
      school_name: schoolCalendar?.school_name || "",
      system: schoolCalendar?.system || (profile?.school_system === "american" ? "american" : "french_abroad"),
      academic_year: schoolCalendar?.academic_year || profile?.academic_year || "",
      zone: schoolCalendar?.zone || "",
      holidays: schoolCalendar?.holidays || [],
      public_holidays: schoolCalendar?.public_holidays || [],
      exams: schoolCalendar?.exams || [],
      commitments: schoolCalendar?.commitments || [],
      preferred_hours: schoolCalendar?.preferred_hours || { start: "17:00", end: "20:30" },
    });
    setImportText("");
  }, [open, schoolCalendar, profile]);

  const isMetropole = draft?.system === "french_metropole";
  const sortedHolidays = useMemo(
    () => [...(draft?.holidays || [])].sort((a, b) => String(a.from).localeCompare(String(b.from))),
    [draft?.holidays]
  );

  if (!draft) return null;

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  function addHoliday() {
    if (!holidayForm.from || !holidayForm.to) { toast.error("Renseigne les deux dates."); return; }
    set({
      holidays: [...draft.holidays, { id: uid(), label: holidayForm.label || "Vacances", from: holidayForm.from, to: holidayForm.to, confirmed: true }],
    });
    setHolidayForm({ label: "", from: "", to: "" });
  }

  function importHolidays() {
    const rows = parseHolidayText(importText);
    if (!rows.length) { toast.error("Aucune période reconnue. Utilise « du 19/12/2026 au 04/01/2027 — Vacances de Noël »."); return; }
    set({ holidays: [...draft.holidays, ...rows] });
    setImportText("");
    toast.success(`${rows.length} période(s) importée(s) — à confirmer.`);
  }

  function save() {
    onSave({ ...draft, updated_at: new Date().toISOString() });
    onOpenChange(false);
    toast.success("Calendrier scolaire enregistré.");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-pink-500" /> Calendrier scolaire
          </DialogTitle>
        </DialogHeader>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-800 font-body leading-snug">
            PMTC n'invente jamais une date de vacances ou d'examen. Renseigne ou importe les dates de <strong>ton</strong> établissement :
            un lycée français à l'étranger ne suit pas forcément le calendrier de métropole.
          </p>
        </div>

        <Section title="Établissement" icon={Sparkles}>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div>
              <Label className="text-[11px]">Pays</Label>
              <Input value={draft.country} onChange={(e) => set({ country: e.target.value })} placeholder="Émirats arabes unis" className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px]">Ville</Label>
              <Input value={draft.city} onChange={(e) => set({ city: e.target.value })} placeholder="Dubaï" className="h-8 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-[11px]">Établissement</Label>
              <Input value={draft.school_name} onChange={(e) => set({ school_name: e.target.value })} placeholder="Lycée français international" className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-[11px]">Système</Label>
              <Select value={draft.system} onValueChange={(v) => set({ system: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SYSTEMS.map((s) => <SelectItem key={s.id} value={s.id} className="text-xs">{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[11px]">Année scolaire</Label>
              <Input value={draft.academic_year} onChange={(e) => set({ academic_year: e.target.value })} placeholder="2026-2027" className="h-8 text-xs" />
            </div>
            {isMetropole && (
              <div>
                <Label className="text-[11px]">Zone de vacances</Label>
                <Select value={draft.zone || "none"} onValueChange={(v) => set({ zone: v === "none" ? "" : v })}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none" className="text-xs">Non précisée</SelectItem>
                    <SelectItem value="A" className="text-xs">Zone A</SelectItem>
                    <SelectItem value="B" className="text-xs">Zone B</SelectItem>
                    <SelectItem value="C" className="text-xs">Zone C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">
            Classe : <strong>{profile?.level || "—"}</strong> · Spécialités : <strong>{profile?.specialties?.join(", ") || "—"}</strong> (modifiables dans ton profil)
          </p>
        </Section>

        <Section title="Vacances scolaires" icon={Palmtree}>
          <div className="space-y-1.5">
            {sortedHolidays.length === 0 && (
              <p className="text-[11px] text-muted-foreground">Aucune période enregistrée. Le planning reste en mode école.</p>
            )}
            {sortedHolidays.map((h) => (
              <div key={h.id} className={`flex flex-wrap items-center gap-1.5 rounded-xl border px-2 py-1.5 ${h.confirmed === false ? "border-amber-300 bg-amber-50" : "border-pink-100 bg-pink-50/50"}`}>
                <Input
                  value={h.label}
                  onChange={(e) => set({ holidays: draft.holidays.map((x) => (x.id === h.id ? { ...x, label: e.target.value } : x)) })}
                  className="h-7 text-[11px] flex-1 min-w-[110px] bg-white"
                />
                <Input type="date" value={h.from} onChange={(e) => set({ holidays: draft.holidays.map((x) => (x.id === h.id ? { ...x, from: e.target.value } : x)) })} className="h-7 text-[11px] w-[125px] bg-white" />
                <span className="text-[11px] text-muted-foreground">→</span>
                <Input type="date" value={h.to} onChange={(e) => set({ holidays: draft.holidays.map((x) => (x.id === h.id ? { ...x, to: e.target.value } : x)) })} className="h-7 text-[11px] w-[125px] bg-white" />
                {h.confirmed === false ? (
                  <button onClick={() => set({ holidays: draft.holidays.map((x) => (x.id === h.id ? { ...x, confirmed: true } : x)) })} className="px-2 py-1 rounded-lg bg-amber-400 text-white text-[10px] font-bold hover:bg-amber-500">
                    Confirmer
                  </button>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"><Check className="w-3 h-3" /> Confirmé</span>
                )}
                <button onClick={() => set({ holidays: draft.holidays.filter((x) => x.id !== h.id) })} className="p-1 rounded text-muted-foreground hover:text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-end gap-1.5">
            <Input value={holidayForm.label} onChange={(e) => setHolidayForm({ ...holidayForm, label: e.target.value })} placeholder="Vacances de février" className="h-8 text-xs flex-1 min-w-[130px]" />
            <Input type="date" value={holidayForm.from} onChange={(e) => setHolidayForm({ ...holidayForm, from: e.target.value })} className="h-8 text-xs w-[130px]" />
            <Input type="date" value={holidayForm.to} onChange={(e) => setHolidayForm({ ...holidayForm, to: e.target.value })} className="h-8 text-xs w-[130px]" />
            <button onClick={addHoliday} className="h-8 px-2.5 rounded-lg bg-pink-500 text-white text-[11px] font-bold hover:bg-pink-600 flex items-center gap-1">
              <Plus className="w-3 h-3" /> Ajouter
            </button>
          </div>

          <div className="mt-2.5 rounded-xl border border-dashed border-border p-2">
            <p className="text-[10px] font-bold text-muted-foreground mb-1 flex items-center gap-1"><Upload className="w-3 h-3" /> Importer (une période par ligne)</p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={2}
              placeholder={"du 19/12/2026 au 04/01/2027 — Vacances de Noël\ndu 06/02/2027 au 22/02/2027 — Vacances d'hiver"}
              className="w-full rounded-lg border border-border bg-card px-2 py-1.5 text-[11px] font-body"
            />
            <button onClick={importHolidays} className="mt-1.5 px-2 py-1 rounded-lg bg-muted text-foreground text-[10px] font-bold hover:bg-muted/70">
              Importer les dates
            </button>
          </div>
        </Section>

        <Section title="Jours fériés" icon={CalendarDays}>
          <div className="space-y-1">
            {(draft.public_holidays || []).map((h) => (
              <div key={h.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="font-bold w-[90px] shrink-0">{h.date}</span>
                <span className="flex-1 truncate">{h.label}</span>
                <button onClick={() => set({ public_holidays: draft.public_holidays.filter((x) => x.id !== h.id) })} className="text-muted-foreground hover:text-rose-600"><X className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap items-end gap-1.5">
            <Input value={holidayDayForm.label} onChange={(e) => setHolidayDayForm({ ...holidayDayForm, label: e.target.value })} placeholder="Fête nationale" className="h-8 text-xs flex-1 min-w-[130px]" />
            <Input type="date" value={holidayDayForm.date} onChange={(e) => setHolidayDayForm({ ...holidayDayForm, date: e.target.value })} className="h-8 text-xs w-[130px]" />
            <button
              onClick={() => {
                if (!holidayDayForm.date) return;
                set({ public_holidays: [...(draft.public_holidays || []), { id: uid(), date: holidayDayForm.date, label: holidayDayForm.label || "Jour férié" }] });
                setHolidayDayForm({ label: "", date: "" });
              }}
              className="h-8 px-2.5 rounded-lg bg-muted text-foreground text-[11px] font-bold hover:bg-muted/70"
            >
              Ajouter
            </button>
          </div>
        </Section>

        <Section title="Examens et épreuves confirmés" icon={Sparkles}>
          <div className="space-y-1">
            {(draft.exams || []).length === 0 && <p className="text-[11px] text-muted-foreground">Aucun examen. Ajoute seulement les dates réellement connues.</p>}
            {(draft.exams || []).map((e) => (
              <div key={e.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="font-bold w-[90px] shrink-0">{e.date}</span>
                <span className="flex-1 truncate">{e.label}{e.subject ? ` · ${e.subject}` : ""}</span>
                <button onClick={() => set({ exams: draft.exams.map((x) => (x.id === e.id ? { ...x, confirmed: !x.confirmed } : x)) })} className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${e.confirmed ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {e.confirmed ? "Confirmé" : "À confirmer"}
                </button>
                <button onClick={() => set({ exams: draft.exams.filter((x) => x.id !== e.id) })} className="text-muted-foreground hover:text-rose-600"><X className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap items-end gap-1.5">
            <Input value={examForm.label} onChange={(e) => setExamForm({ ...examForm, label: e.target.value })} placeholder="Bac blanc" className="h-8 text-xs flex-1 min-w-[110px]" />
            <Input value={examForm.subject} onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })} placeholder="Spécialité" className="h-8 text-xs w-[110px]" />
            <Input type="date" value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} className="h-8 text-xs w-[130px]" />
            <button
              onClick={() => {
                if (!examForm.date) return;
                set({ exams: [...(draft.exams || []), { id: uid(), ...examForm, label: examForm.label || "Examen", confirmed: true }] });
                setExamForm({ label: "", subject: "", date: "" });
              }}
              className="h-8 px-2.5 rounded-lg bg-muted text-foreground text-[11px] font-bold hover:bg-muted/70"
            >
              Ajouter
            </button>
          </div>
        </Section>

        <Section title="Activités et engagements" icon={Palmtree}>
          <div className="space-y-1">
            {(draft.commitments || []).map((c) => (
              <div key={c.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="font-bold w-[110px] shrink-0">{c.dayIdx != null ? DAY_NAMES[(c.dayIdx + 1) % 7] : c.date} {c.from}–{c.to}</span>
                <span className="flex-1 truncate">{c.label}</span>
                <button onClick={() => set({ commitments: draft.commitments.filter((x) => x.id !== c.id) })} className="text-muted-foreground hover:text-rose-600"><X className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap items-end gap-1.5">
            <Input value={commitForm.label} onChange={(e) => setCommitForm({ ...commitForm, label: e.target.value })} placeholder="Football, cours de langue…" className="h-8 text-xs flex-1 min-w-[120px]" />
            <Select value={String(commitForm.dayIdx)} onValueChange={(v) => setCommitForm({ ...commitForm, dayIdx: Number(v) })}>
              <SelectTrigger className="h-8 text-xs w-[105px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map((d, i) => (
                  <SelectItem key={d} value={String(i)} className="text-xs">{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input type="time" value={commitForm.from} onChange={(e) => setCommitForm({ ...commitForm, from: e.target.value })} className="h-8 text-xs w-[92px]" />
            <Input type="time" value={commitForm.to} onChange={(e) => setCommitForm({ ...commitForm, to: e.target.value })} className="h-8 text-xs w-[92px]" />
            <button
              onClick={() => {
                set({ commitments: [...(draft.commitments || []), { id: uid(), ...commitForm, label: commitForm.label || "Engagement" }] });
                setCommitForm({ label: "", dayIdx: 0, from: "17:00", to: "19:00" });
              }}
              className="h-8 px-2.5 rounded-lg bg-muted text-foreground text-[11px] font-bold hover:bg-muted/70"
            >
              Ajouter
            </button>
          </div>
        </Section>

        <Section title="Horaires de travail préférés" icon={CalendarDays}>
          <div className="flex items-center gap-2">
            <Input type="time" value={draft.preferred_hours?.start || ""} onChange={(e) => set({ preferred_hours: { ...draft.preferred_hours, start: e.target.value } })} className="h-8 text-xs w-[110px]" />
            <span className="text-xs text-muted-foreground">à</span>
            <Input type="time" value={draft.preferred_hours?.end || ""} onChange={(e) => set({ preferred_hours: { ...draft.preferred_hours, end: e.target.value } })} className="h-8 text-xs w-[110px]" />
            <span className="text-[10px] text-muted-foreground">Le coach ne planifie rien en dehors de cette plage (hors cours).</span>
          </div>
        </Section>

        <div className="flex justify-end gap-2 pt-1">
          <button onClick={() => onOpenChange(false)} className="px-3 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:bg-muted">Annuler</button>
          <button onClick={save} className="px-4 py-2 rounded-xl bg-pink-500 text-white text-xs font-bold hover:bg-pink-600">Enregistrer</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}