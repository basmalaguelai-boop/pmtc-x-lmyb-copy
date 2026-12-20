import React, { useState } from "react";
import BlockShell from "./BlockShell";
import RichMathText from "@/components/tutor/RichMathText";
import { Send } from "lucide-react";

// Tableau générique : valeurs, comparaison, données expérimentales, tableau de
// proportionnalité, échiquier de croisement, statistiques… Le contenu vient de
// l'IA (params.colonnes / params.lignes), le style suit les blocs dédiés.
// Quand le tuteur laisse des cases vides (« ? », « … », « à compléter »),
// l'élève les remplit directement et envoie ses réponses au tuteur.

// Une case est « à remplir » quand le tuteur y a laissé un vide.
const BLANK_RE = /^(\?+|\s*|_+|…+|\.{2,}|à compléter|a completer|à remplir|compléter)$/i;
const isBlank = (cell) => BLANK_RE.test(String(cell ?? "").trim());

export default function GenericTable({ data, onAnswer }) {
  const { titre, colonnes = [], lignes = [], mise_en_evidence = [] } = data || {};
  const hot = new Set(mise_en_evidence);
  const [values, setValues] = useState({});
  const [sent, setSent] = useState(false);

  const blanks = [];
  lignes.forEach((row, ri) =>
    row.forEach((cell, ci) => {
      if (isBlank(cell)) blanks.push(`${ri}-${ci}`);
    }),
  );
  const filled = blanks.filter((k) => String(values[k] || "").trim()).length;

  function submit() {
    const details = lignes
      .map((row, ri) => {
        const label = isBlank(row[0]) ? `Ligne ${ri + 1}` : String(row[0] ?? "");
        const answers = row
          .map((cell, ci) => ({ cell, ci }))
          .filter(({ cell }) => isBlank(cell))
          .map(({ ci }) => `${colonnes[ci] || "réponse"} : ${String(values[`${ri}-${ci}`] || "").trim() || "—"}`)
          .join(" ; ");
        return `- ${label} → ${answers}`;
      })
      .join("\n");
    onAnswer?.(`Mes réponses au tableau « ${titre || "Tableau"} » :\n${details}`);
    setSent(true);
  }

  return (
    <BlockShell title={titre || "Tableau"}>
      <table className="w-full border-collapse" style={{ minWidth: 280 }}>
        <thead>
          <tr>
            {colonnes.map((c, i) => (
              <th
                key={i}
                className="px-2.5 py-2 text-left text-[13px] font-bold text-[#2A1F45] align-top"
                style={{ background: "#F5F3FF", border: "1px solid #DDD6FE" }}
              >
                <RichMathText text={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((row, ri) => (
            <tr key={ri} style={{ background: hot.has(ri) ? "#FEF9C3" : "transparent" }}>
              {row.map((cell, ci) => {
                const key = `${ri}-${ci}`;
                const editable = Boolean(onAnswer) && isBlank(cell);
                return (
                  <td
                    key={ci}
                    className="px-2.5 py-2 text-[13px] text-[#2A1F45] align-top"
                    style={{ border: "1px solid #DDD6FE" }}
                  >
                    {editable ? (
                      <input
                        value={values[key] || ""}
                        onChange={(e) => {
                          const next = e.target.value;
                          setValues((v) => ({ ...v, [key]: next }));
                          setSent(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") submit();
                        }}
                        placeholder="ta réponse"
                        aria-label={`${colonnes[ci] || "Réponse"} — ${String(row[0] ?? `ligne ${ri + 1}`)}`}
                        className="w-full min-w-[72px] rounded-lg border border-dashed border-violet-300 bg-white px-1.5 py-1 text-[13px] font-hand text-[#2A1F45] outline-none placeholder:text-violet-300 focus:border-violet-500"
                      />
                    ) : (
                      <RichMathText text={String(cell ?? "")} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {onAnswer && blanks.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            onClick={submit}
            disabled={filled === 0}
            className="flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#6D28D9] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" /> {sent ? "Réponses envoyées" : "Envoyer mes réponses"}
          </button>
          <span className="font-hand text-[11px] text-violet-500">
            {filled}/{blanks.length} {blanks.length > 1 ? "cases remplies" : "case remplie"} — clique dans une case pour répondre
          </span>
        </div>
      )}
    </BlockShell>
  );
}