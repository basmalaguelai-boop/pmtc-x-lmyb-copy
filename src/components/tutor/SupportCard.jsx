import { FileText, Image as ImageIcon, AlertTriangle, Quote } from "lucide-react";

// Carte du fil : ce que le tuteur a RÉELLEMENT lu dans le support de l'élève.
// Tout ce qui n'est pas cité ici est son explication, pas le document.

const KIND_LABEL = { exercice: "Énoncé / exercice", document: "Document", extrait: "Extrait de cours" };

export default function SupportCard({ support }) {
  if (!support) return null;
  const Icon = support.file_uri || support.file_url ? ImageIcon : FileText;
  const verbatim = Array.isArray(support.verbatim) ? support.verbatim : [];
  const questions = Array.isArray(support.questions) ? support.questions : [];
  const data = Array.isArray(support.given_data) ? support.given_data : [];
  const unreadable = Array.isArray(support.unreadable) ? support.unreadable : [];

  return (
    <div className="rounded-2xl border-2 border-[#D3C5F3] bg-white p-3 shadow-sm w-full">
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-xl bg-[#F5F0FF] flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-[#7251b8]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#2A1F45] font-heading truncate">{support.label || "Support joint"}</p>
          <p className="text-[10px] text-[#9575E8] font-body truncate">
            {KIND_LABEL[support.kind] || "Support"}
            {support.title ? ` · ${support.title}` : ""}
          </p>
        </div>
      </div>

      <p className="mt-2.5 text-[10px] font-bold uppercase tracking-wide text-[#7251b8] flex items-center gap-1">
        <Quote className="w-3 h-3" /> Ce que je lis dans ton support
      </p>
      <ul className="mt-1 space-y-1">
        {verbatim.slice(0, 6).map((v, i) => (
          <li key={i} className="text-[11px] font-body text-[#342850] leading-snug">
            <span className="font-bold text-[#7251b8]">{v.label} : </span>
            <span className="italic">« {v.quote} »</span>
          </li>
        ))}
      </ul>

      {questions.length > 0 && (
        <p className="mt-2 text-[11px] font-body text-[#342850] leading-snug">
          <span className="font-bold">Consignes : </span>
          {questions.join(" · ")}
        </p>
      )}
      {data.length > 0 && (
        <p className="mt-1 text-[11px] font-body text-[#342850] leading-snug">
          <span className="font-bold">Données : </span>
          {data.join(" · ")}
        </p>
      )}
      {unreadable.length > 0 && (
        <p className="mt-2 flex items-start gap-1 text-[11px] font-body text-amber-700 leading-snug">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          Pas pu lire : {unreadable.join(" · ")}
        </p>
      )}

      <p className="mt-2.5 pt-2 border-t border-[#F0EAFB] text-[10px] text-slate-500 font-body leading-snug">
        Ce qui est cité ci-dessus vient de ton document. Tout ce que j'ajoute ensuite est mon explication, et je te le signale.
      </p>
    </div>
  );
}