import { Plus, Trash2, RotateCcw, Check, AlertTriangle } from "lucide-react";

const CONFIANCE = {
  haute: { label: "lecture sûre", color: "#15803D", bg: "#ECFDF5" },
  moyenne: { label: "à vérifier", color: "#B45309", bg: "#FFFBEB" },
  faible: { label: "lecture incertaine", color: "#B91C1C", bg: "#FEF2F2" },
};

// Ce que l'IA a lu sur la copie, avant toute correction. L'élève corrige la
// transcription : c'est cette version, et elle seule, qui sera corrigée.
export default function TranscriptionReview({ exercices = [], problemes = [], onChange, onRead, onConfirm, busy }) {
  function patch(numero, data) {
    onChange?.(exercices.map((e) => (e.numero === numero ? { ...e, ...data } : e)));
  }

  function remove(numero) {
    onChange?.(exercices.filter((e) => e.numero !== numero));
  }

  function add() {
    const numero = exercices.reduce((m, e) => Math.max(m, e.numero), 0) + 1;
    onChange?.([
      ...exercices,
      {
        numero,
        intitule: "",
        consigne_lue: "",
        reponse_lue: "",
        present: true,
        confiance: "moyenne",
        incertain: [],
        page: exercices[exercices.length - 1]?.page || 1,
        y_pct: exercices[exercices.length - 1]?.y_pct || 0,
        h_pct: 4,
      },
    ]);
  }

  return (
    <div className="space-y-2">
      <div className="rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] p-2.5">
        <p className="text-[11px] font-bold text-[#2A1F45]">J'ai lu {exercices.length} exercice{exercices.length > 1 ? "s" : ""}. Vérifie avant que je corrige.</p>
        <p className="mt-0.5 text-[10px] leading-snug text-[#6C5C8A] font-body">
          Corrige ce que j'ai mal lu, ajoute un exercice oublié, ou coche « non fait » si la place est restée vide.
        </p>
        {problemes.length > 0 && (
          <ul className="mt-1.5 space-y-0.5">
            {problemes.map((p) => (
              <li key={p} className="flex items-start gap-1 text-[10px] leading-snug text-amber-800 font-body">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {p}
              </li>
            ))}
          </ul>
        )}
      </div>

      {exercices.map((e) => {
        const conf = CONFIANCE[e.confiance] || CONFIANCE.moyenne;
        return (
          <div key={e.numero} className="rounded-2xl border-2 border-[#E6E1F5] bg-white p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[11px] font-bold text-[#2A1F45]">Exercice {e.numero}</p>
              <span className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide" style={{ color: conf.color, background: conf.bg }}>
                {conf.label}
              </span>
              <span className="text-[9px] text-[#8B7FA8] font-body">page {e.page}</span>
              <button
                onClick={() => patch(e.numero, { present: !e.present })}
                className={`ml-auto rounded-lg px-1.5 py-0.5 text-[9px] font-bold ${
                  e.present ? "bg-[#F3F4F6] text-[#6B7280]" : "bg-[#FFFBEB] text-[#B45309]"
                }`}
              >
                {e.present ? "non fait" : "à corriger"}
              </button>
              <button onClick={() => remove(e.numero)} className="text-[#B9AECF] hover:text-[#B91C1C]">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-[#8B7FA8]">Consigne lue</p>
            <input
              value={e.consigne_lue || ""}
              onChange={(ev) => patch(e.numero, { consigne_lue: ev.target.value })}
              placeholder="L'énoncé, tel qu'il est imprimé"
              className="mt-0.5 h-7 w-full rounded-lg border border-[#E6E1F5] px-2 text-[11px] font-body text-[#2A1F45] placeholder:text-[#B9AECF] focus:border-[#BCA6F1] focus:outline-none"
            />

            <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-[#8B7FA8]">Ce que tu as écrit</p>
            <textarea
              value={e.reponse_lue || ""}
              onChange={(ev) => patch(e.numero, { reponse_lue: ev.target.value })}
              rows={3}
              placeholder={e.present ? "Rien n'est écrit" : "Exercice non visible sur la copie"}
              className="mt-0.5 w-full resize-y rounded-lg border border-[#E6E1F5] px-2 py-1 text-[11px] leading-snug font-body text-[#2A1F45] placeholder:text-[#B9AECF] focus:border-[#BCA6F1] focus:outline-none"
            />

            {e.incertain?.length > 0 && (
              <p className="mt-1 text-[10px] leading-snug text-[#B45309] font-body">
                J'ai hésité sur : {e.incertain.join(" · ")}
              </p>
            )}
          </div>
        );
      })}

      <button
        onClick={add}
        disabled={busy}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#DCD6F7] bg-white py-2 text-[11px] font-bold text-[#7251b8] hover:bg-[#F8F5FF] disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" /> Ajouter un exercice oublié
      </button>

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={onRead}
          disabled={busy}
          className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#DCD6F7] bg-white px-3 py-2 text-xs font-bold text-[#2A1F45] hover:bg-[#F5F0FF] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Relire ma copie
        </button>
        <button
          onClick={onConfirm}
          disabled={busy || !exercices.length}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2A1F45] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#3B2C63] disabled:opacity-40"
        >
          <Check className="h-3.5 w-3.5" /> C'est bon, corrige
        </button>
      </div>
    </div>
  );
}