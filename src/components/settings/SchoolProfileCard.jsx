import { useEffect, useState } from "react";
import { GraduationCap, Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";

// Carte « Scolarité » : classe, année scolaire, voie, spécialités et options.
// Ces informations sont réutilisées à chaque séance par le tuteur, sans les
// redemander à l'élève.
const TRACKS = ["Générale", "Technologique", "Professionnelle"];

function toList(value) {
  if (Array.isArray(value)) return value.join(", ");
  return String(value || "");
}

function fromList(value) {
  return String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function SchoolProfileCard({ profile, onSaved }) {
  const [level, setLevel] = useState("");
  const [year, setYear] = useState("");
  const [track, setTrack] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [options, setOptions] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLevel(profile?.level || "");
    setYear(profile?.academic_year || "");
    setTrack(profile?.track || "");
    setSpecialties(toList(profile?.specialties));
    setOptions(toList(profile?.options));
  }, [profile?.id, profile?.level, profile?.academic_year, profile?.track, profile?.specialties, profile?.options]);

  async function save() {
    if (!profile?.id) return;
    setSaving(true);
    const patch = {
      level: level.trim(),
      academic_year: year.trim(),
      track: track.trim(),
      specialties: fromList(specialties),
      options: fromList(options),
    };
    try {
      await base44.entities.StudentProfile.update(profile.id, patch);
      onSaved?.(patch);
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl bg-card shadow-lg border border-border p-5 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#0EA5E920" }}>
          <GraduationCap className="w-4 h-4" style={{ color: "#0EA5E9" }} />
        </div>
        <h2 className="font-heading font-bold text-sm text-foreground">Scolarité</h2>
      </div>

      <p className="text-[11px] text-muted-foreground font-body mb-3">
        Le tuteur utilise ces informations à chaque séance : il ne te les redemandera plus.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
        <label className="block">
          <span className="text-[11px] font-bold text-foreground">Classe</span>
          <Input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Terminale" className="mt-1" />
        </label>
        <label className="block">
          <span className="text-[11px] font-bold text-foreground">Année scolaire</span>
          <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026-2027" className="mt-1" />
        </label>
      </div>

      <div className="mb-2">
        <span className="text-[11px] font-bold text-foreground">Voie</span>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {TRACKS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrack(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                track === t ? "bg-violet-500 border-violet-600 text-white" : "bg-card border-border text-foreground hover:border-violet-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <label className="block mb-2">
        <span className="text-[11px] font-bold text-foreground">Spécialités (séparées par des virgules)</span>
        <Input value={specialties} onChange={(e) => setSpecialties(e.target.value)} placeholder="Mathématiques, Physique-Chimie, SVT" className="mt-1" />
      </label>

      <label className="block mb-3">
        <span className="text-[11px] font-bold text-foreground">Options (séparées par des virgules)</span>
        <Input value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Mathématiques expertes" className="mt-1" />
      </label>

      <button
        onClick={save}
        disabled={saving || !profile?.id}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-50 border-2 border-sky-100 text-sm font-bold text-sky-600 hover:bg-sky-100 transition disabled:opacity-60"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
        {saved ? "Enregistré" : "Enregistrer ma scolarité"}
      </button>
    </div>
  );
}