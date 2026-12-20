import { useMemo, useState } from "react";
import { Search } from "lucide-react";

const STATUS = [
  { value: "brouillon", label: "Brouillon", tone: "bg-slate-100 text-slate-600 border-slate-200" },
  { value: "a_verifier", label: "À vérifier", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "valide", label: "Validé", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

// Tableau de couverture pédagogique : une ligne par chapitre du référentiel,
// alimentée uniquement par les données réelles (quiz, capacités, sources).
export default function CurriculumCoverage({ rows, onStatus }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (status !== "all" && (r.validation_status || "a_verifier") !== status) return false;
      if (!q) return true;
      return `${r.title} ${r.code} ${r.subject_code} ${(r.grade_codes || []).join(" ")}`.toLowerCase().includes(q);
    });
  }, [rows, query, status]);

  return (
    <div className="rounded-2xl bg-white border border-pink-100 shadow-sm overflow-hidden">
      <div className="p-3 flex flex-wrap items-center gap-2 border-b border-pink-50">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-pink-900/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chapitre, matière, code…"
            className="w-full h-8 pl-8 pr-2 rounded-lg border border-pink-100 text-[11px] text-pink-950 outline-none focus:border-violet-300"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-8 px-2 rounded-lg border border-pink-100 text-[11px] font-semibold text-pink-900 bg-white"
        >
          <option value="all">Tous les statuts</option>
          {STATUS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <span className="text-[10px] text-pink-900/40 font-semibold">{filtered.length} chapitres</span>
      </div>

      <div className="hidden md:grid grid-cols-[1.7fr_0.8fr_0.6fr_0.5fr_0.5fr_0.4fr_0.5fr_0.9fr] gap-2 px-3 py-2 bg-pink-50/50 text-[9px] font-bold uppercase tracking-wide text-pink-900/40">
        <span>Chapitre</span><span>Matière</span><span>Niveau</span>
        <span>Questions</span><span>Validées</span><span>Jeux</span><span>Labo</span><span>Statut</span>
      </div>

      <div className="divide-y divide-pink-50 max-h-[520px] overflow-y-auto">
        {filtered.length === 0 && (
          <p className="px-3 py-6 text-[11px] text-pink-900/40 text-center">Aucun chapitre ne correspond à ce filtre.</p>
        )}
        {filtered.map((r) => (
          <div key={r.code} className="px-3 py-2 grid md:grid-cols-[1.7fr_0.8fr_0.6fr_0.5fr_0.5fr_0.4fr_0.5fr_0.9fr] gap-1 md:gap-2 items-center">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-pink-950 truncate">{r.title}</p>
              <p className="text-[9px] text-pink-900/35 font-mono truncate">{r.code}</p>
            </div>
            <span className="text-[10px] text-pink-900/60 truncate">{r.subject_code || "—"}</span>
            <span className="text-[10px] text-pink-900/60 truncate">{(r.grade_codes || []).join(", ") || "—"}</span>
            <span className="text-[10px] font-bold text-pink-950">{r.questions}</span>
            <span className="text-[10px] font-bold text-emerald-700">{r.validatedQuestions}</span>
            <span className="text-[10px] text-pink-900/60">{r.games}</span>
            <span className="text-[10px] text-pink-900/60">{r.hasLab ? "oui" : "—"}</span>
            <select
              value={r.validation_status || "a_verifier"}
              onChange={(e) => onStatus(r, e.target.value)}
              className={`h-7 px-1.5 rounded-lg border text-[10px] font-bold ${
                (STATUS.find((s) => s.value === (r.validation_status || "a_verifier")) || STATUS[1]).tone
              }`}
            >
              {STATUS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}