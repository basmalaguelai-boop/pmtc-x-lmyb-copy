import { highlightPage } from "@/lib/oeuvreTutorRag";

// Page de livre (repli quand le PDF n'est pas lisible) : papeterie, texte de la
// page réelle et citation surlignée en crème pastel #FFF3C4 — aucun avertissement
// technique affiché à l'élève.
export default function BookPageText({ title, author, pageNumber, location, label, text, quote, targetRef }) {
  const segments = highlightPage(text || "", quote || "");
  const hasText = Boolean(text && text.trim());

  return (
    <article
      ref={targetRef}
      className="relative rounded-[10px] px-5 pt-5 pb-9 mx-auto"
      style={{
        maxWidth: 400,
        background: "#FFFCF4",
        border: "1px solid #E8DFC9",
        boxShadow: "0 6px 18px rgba(80,60,40,0.07)",
        backgroundImage: "radial-gradient(circle at 20% 10%, #FFF9E9 0%, #FFFDF8 60%)",
      }}
    >
      <header className="mb-3 pb-2 flex items-center justify-between gap-2" style={{ borderBottom: "1px solid #EFE6D2" }}>
        <p className="font-playfair text-[10px] uppercase tracking-[0.14em] truncate" style={{ color: "#A2906F" }}>
          {title}
        </p>
        <p className="font-playfair text-[9.5px] italic truncate max-w-[45%]" style={{ color: "#B9A88A" }}>
          {author}
        </p>
      </header>

      {label && (
        <p className="font-playfair text-[11px] font-semibold mb-2" style={{ color: "#8B7A5B" }}>
          {label}
        </p>
      )}

      {hasText ? (
        <p className="font-ebgaramond text-[14px] leading-[1.75] whitespace-pre-wrap text-justify" style={{ color: "#3A3327" }}>
          {segments.map((seg, i) =>
            seg.hit ? (
              <mark key={i} style={{ background: "#FFF3C4", color: "#3A3327", borderRadius: 2, padding: "0 2px", boxDecorationBreak: "clone" }}>
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </p>
      ) : (
        <blockquote
          className="font-ebgaramond text-[14.5px] leading-[1.8] italic pl-4"
          style={{ color: "#3A3327", borderLeft: "3px solid #F1DD97" }}
        >
          « {quote || "Passage cité."} »
        </blockquote>
      )}

      <footer className="absolute bottom-3 left-0 right-0 text-center font-playfair text-[10px]" style={{ color: "#B9A88A" }}>
        — {pageNumber ? pageNumber : location || "•"} —
      </footer>
    </article>
  );
}