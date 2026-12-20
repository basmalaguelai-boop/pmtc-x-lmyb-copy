import { typesetBlock, typesetInline } from "@/lib/evaluationDocument";

// Le document d'un exercice — tableau, texte à lire ou schéma à compléter.
// Il est rendu tel que le générateur l'a fourni : sans lui, l'énoncé parlerait
// d'un document que l'élève ne voit pas.
export default function ExerciseDocument({ doc }) {
  if (!doc) return null;
  return (
    <div className="mt-2 rounded-lg border border-slate-300 bg-[#FBFAFE] px-3 py-2.5">
      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B5B95]">
        {doc.titre || (doc.type === "schema" ? "Schéma à compléter" : "Document")}
      </p>

      {doc.type === "tableau" && (
        <div className="mt-1.5 overflow-x-auto">
          <table className="w-full border-collapse text-[11.5px] text-slate-800 font-body">
            <thead>
              <tr>
                {doc.entetes.map((h, i) => (
                  <th
                    key={i}
                    className="border border-slate-300 bg-[#F1EDF9] px-2 py-1 text-left font-bold"
                    dangerouslySetInnerHTML={{ __html: typesetInline(h) }}
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {doc.lignes.map((r, ri) => (
                <tr key={ri}>
                  {doc.entetes.map((_, ci) => (
                    <td
                      key={ci}
                      className="border border-slate-300 px-2 py-1 align-top"
                      dangerouslySetInnerHTML={{ __html: typesetInline(r[ci] || "") }}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {doc.type === "texte" && (
        <div
          className="mt-1 text-[12px] leading-relaxed text-slate-800 font-body [&_p]:mb-1"
          dangerouslySetInnerHTML={{ __html: typesetBlock(doc.contenu) }}
        />
      )}

      {doc.type === "schema" && (
        <>
          {doc.contenu && <p className="mt-1 text-[11.5px] leading-snug text-slate-700 font-body">{doc.contenu}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {doc.legende.map((_, i) => (
              <div
                key={i}
                className="flex h-12 w-16 items-center justify-center rounded-md border-2 border-dashed border-slate-400 bg-white"
              >
                <span className="text-[11px] font-bold text-slate-400">{i + 1}</span>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-700 font-body">
            <strong>Étiquettes à placer :</strong>{" "}
            {doc.legende.map((l, i) => `${String.fromCharCode(97 + i)}) ${l}`).join(" · ")}
          </p>
        </>
      )}
    </div>
  );
}