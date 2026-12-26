import { useState } from "react";
import { Plus, SlidersHorizontal, Trash2, ChevronDown } from "lucide-react";

// Préférences déclarées par l'élève : elles priment sur les habitudes du tuteur
// et restent modifiables à tout moment. Le menu déroulant évite de tout retaper,
// l'écriture libre reste possible pour les demandes particulières.
const PRESETS = [
  "Donne-moi un exemple concret avant la règle",
  "Explique étape par étape, sans sauter de calcul",
  "Utilise des schémas et des couleurs",
  "Va droit au but : l'essentiel en 3 points",
  "Pose-moi une question à la fin pour vérifier",
  "Écris les formules en entier, sans abréviation",
  "Parle-moi comme à un camarade, pas comme un professeur",
  "Reprends mes erreurs avant d'avancer",
];

export default function PreferenceSection({ preferences, onAdd, onRemove }) {
  const [draft, setDraft] = useState("");
  const list = Array.isArray(preferences) ? preferences : [];

  function submit() {
    const value = draft.trim();
    if (!value) return;
    onAdd(value);
    setDraft("");
  }

  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-body font-extrabold uppercase tracking-wider text-[#8A83A0]">
        <SlidersHorizontal className="w-3.5 h-3.5" /> Comment tu veux que je t'explique
      </p>
      <div className="space-y-1.5">
        {list.map((p) => (
          <div key={p.id} className="flex items-start gap-2 rounded-xl border border-[#EDE4F3] bg-white px-3 py-2">
            <p className="flex-1 text-[11.5px] font-body leading-relaxed text-[#2A1F45]">{p.statement}</p>
            <button
              onClick={() => onRemove(p.id)}
              title="Retirer cette préférence"
              className="shrink-0 rounded-lg p-1 text-[#6B6480] hover:bg-[#F4F1F8]"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Choix rapide dans une liste, puis ajout immédiat */}
      <div className="relative mt-2">
        <select
          value=""
          onChange={(e) => { if (e.target.value) onAdd(e.target.value); }}
          className="w-full appearance-none rounded-xl border border-[#DCD6F7] bg-[#FCFAFE] py-2 pl-2.5 pr-8 text-[11.5px] font-body text-[#2A1F45] outline-none focus:border-[#A685E2]"
        >
          <option value="">Choisir dans la liste…</option>
          {PRESETS.filter((p) => !list.some((item) => item.statement === p)).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 w-3.5 h-3.5 -translate-y-1/2 text-[#8A83A0]" />
      </div>

      <div className="mt-1.5 flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Ou écris ta propre consigne…"
          className="min-w-0 flex-1 rounded-xl border border-[#DCD6F7] bg-[#FCFAFE] px-2.5 py-2 text-[11.5px] font-body text-[#2A1F45] outline-none focus:border-[#A685E2]"
        />
        <button
          onClick={submit}
          className="flex shrink-0 items-center gap-1 rounded-xl bg-[#2A1F45] px-2.5 py-2 text-[10.5px] font-bold text-white"
        >
          <Plus className="w-3 h-3" /> Ajouter
        </button>
      </div>
    </section>
  );
}