import { useState } from "react";
import { Check, Lightbulb, PencilLine } from "lucide-react";

const STATUS = {
  active: { label: "Supposition", color: "#A6741A", bg: "#FEF4E0" },
  confirmed: { label: "Confirmé par toi", color: "#1E7A5A", bg: "#E6F7F0" },
  corrected: { label: "Corrigé par toi", color: "#2B5F9E", bg: "#EAF2FB" },
};

function AssumptionCard({ assumption, onConfirm, onCorrect }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(assumption.student_note || "");
  const meta = STATUS[assumption.status] || STATUS.active;

  return (
    <div className="rounded-2xl border border-[#EDE4F3] bg-white p-3">
      <div className="mb-1.5 flex items-center gap-2">
        <span
          className="rounded-full px-2 py-0.5 text-[9px] font-body font-extrabold uppercase tracking-wide"
          style={{ color: meta.color, background: meta.bg }}
        >
          {meta.label}
        </span>
      </div>
      <p className="text-[12.5px] font-body font-semibold leading-relaxed text-[#2A1F45]">{assumption.statement}</p>
      {assumption.basis && (
        <p className="mt-1 text-[10.5px] font-body italic leading-relaxed text-[#8A83A0]">{assumption.basis}</p>
      )}
      {assumption.student_note && (
        <p className="mt-1.5 rounded-lg bg-[#EAF2FB] px-2 py-1 text-[11px] font-body leading-relaxed text-[#2B5F9E]">
          Ta correction : {assumption.student_note}
        </p>
      )}

      {editing ? (
        <div className="mt-2 space-y-1.5">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Dis-moi ce qui est faux ou incomplet…"
            className="w-full resize-none rounded-xl border border-[#DCD6F7] bg-[#FCFAFE] px-2.5 py-2 text-[11.5px] font-body text-[#2A1F45] outline-none focus:border-[#A685E2]"
          />
          <div className="flex gap-1.5">
            <button
              onClick={() => { onCorrect(assumption, note.trim()); setEditing(false); }}
              className="rounded-lg bg-[#2A1F45] px-2.5 py-1 text-[10.5px] font-bold text-white"
            >
              Enregistrer
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded-lg border border-[#E3D9EE] px-2.5 py-1 text-[10.5px] font-bold text-[#6B6480]"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {assumption.status !== "confirmed" && (
            <button
              onClick={() => onConfirm(assumption)}
              className="flex items-center gap-1 rounded-lg border border-[#BFE3D3] bg-[#E6F7F0] px-2 py-1 text-[10.5px] font-bold text-[#1E7A5A]"
            >
              <Check className="w-3 h-3" /> C'est juste
            </button>
          )}
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1 rounded-lg border border-[#DCD6F7] bg-[#F5F0FF] px-2 py-1 text-[10.5px] font-bold text-[#5B21B6]"
          >
            <PencilLine className="w-3 h-3" /> Corriger
          </button>
        </div>
      )}
    </div>
  );
}

// Ce que le tuteur SUPPOSE à partir des preuves. Chaque supposition est
// présentée comme telle et reste corrigeable : elle ne devient jamais un fait.
export default function AssumptionsSection({ assumptions, onConfirm, onCorrect }) {
  const list = Array.isArray(assumptions) ? assumptions : [];
  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-body font-extrabold uppercase tracking-wider text-[#8A83A0]">
        <Lightbulb className="w-3.5 h-3.5" /> Ce que je suppose
      </p>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#E3D9EE] bg-[#FCFAFE] px-3 py-4 text-[11.5px] leading-relaxed text-[#6B6480] font-body">
          Aucune supposition pour l'instant : je m'appuie seulement sur ce que tu produis.
        </p>
      ) : (
        <div className="space-y-2">
          {list.map((a) => (
            <AssumptionCard key={a.key} assumption={a} onConfirm={onConfirm} onCorrect={onCorrect} />
          ))}
        </div>
      )}
    </section>
  );
}