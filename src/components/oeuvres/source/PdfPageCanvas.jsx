import { useEffect, useRef, useState } from "react";
import { getPdfDocument } from "@/lib/pdfTextExtractor";

// Normalisation commune à la page ET à la citation : minuscules, sans accents,
// ponctuation réduite à des espaces et césures de fin de ligne recollées. Les
// deux côtés passent par la même fonction, la comparaison reste donc fidèle.
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])-\s*\n?\s*([a-z0-9])/g, "$1$2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Rend UNE page réelle du PDF et surligne DIRECTEMENT sur le document le passage
// cité, en jaune pastel #FFF275 (opacité 0.4), du premier au dernier mot de la
// citation. `onError` n'est appelé que si le document entier est illisible.
export default function PdfPageCanvas({ url, pdfDoc, pageNumber, quote = "", onError, targetRef }) {
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const [marks, setMarks] = useState([]);
  const [height, setHeight] = useState(0);
  const [absente, setAbsente] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setMarks([]);
    setAbsente(false);

    (async () => {
      let doc;
      try {
        doc = pdfDoc || await getPdfDocument(url);
      } catch {
        if (!cancelled) onError?.();
        return;
      }
      if (cancelled) return;
      if (pageNumber > doc.numPages) { setAbsente(true); return; }

      const page = await doc.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const width = Math.min(boxRef.current?.clientWidth || 380, 640);
      const scale = width / base.width;
      const viewport = page.getViewport({ scale });
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      setHeight(canvas.height);
      const ctx = canvas.getContext("2d");
      await page.render({ canvasContext: ctx, viewport }).promise;
      if (cancelled || !quote) return;

      // Fragments de texte de la page, positionnés à l'écran.
      const content = await page.getTextContent();
      const items = content.items
        .filter((it) => it.str && it.str.trim())
        .map((it) => {
          const tx = window.pdfjsLib.Util.transform(viewport.transform, it.transform);
          const h = Math.hypot(tx[2], tx[3]);
          return { raw: it.str, x: tx[4], y: tx[5] - h, w: it.width * scale, h: h * 1.2 };
        })
        .filter((it) => norm(it.raw));

      // Texte continu de la page + table caractère → fragment (et longueur de chaque fragment).
      let acc = "";
      const map = [];
      const counts = [];
      let prevRaw = "";
      items.forEach((it, idx) => {
        const t = norm(it.raw);
        counts[idx] = t.length;
        const glue = acc && !/[-–—]$/.test(prevRaw) && !/^[-–—]/.test(it.raw) ? " " : "";
        if (glue) { acc += " "; map.push(-1); }
        for (let k = 0; k < t.length; k += 1) { acc += t[k]; map.push(idx); }
        prevRaw = it.raw;
      });

      const wanted = norm(quote);
      if (!wanted) return;

      // On cherche la citation ENTIÈRE ; si la page la donne un peu autrement
      // (césure, coquille), on garde le plus long préfixe exact trouvé.
      let needle = wanted;
      let pos = acc.indexOf(needle);
      const words = wanted.split(" ").filter(Boolean);
      for (let n = words.length - 1; n >= 4 && pos < 0; n -= 1) {
        needle = words.slice(0, n).join(" ");
        pos = acc.indexOf(needle);
      }
      if (pos < 0) return;

      while (pos < map.length && map[pos] === -1) pos += 1;
      let end = Math.min(pos + needle.length - 1, map.length - 1);
      while (end > pos && map[end] === -1) end -= 1;

      const fromItem = map[pos];
      const toItem = map[end];
      if (fromItem === undefined || toItem === undefined) return;

      let before = 0;
      for (let j = pos - 1; j >= 0 && map[j] === fromItem; j -= 1) before += 1;
      let after = 0;
      for (let j = end + 1; j < map.length && map[j] === toItem; j += 1) after += 1;

      const rects = [];
      for (let idx = fromItem; idx <= toItem; idx += 1) {
        const it = items[idx];
        const len = counts[idx] || 1;
        const startCut = idx === fromItem ? before : 0;
        const included = idx === toItem ? len - after : len;
        if (included <= startCut) continue;
        rects.push({
          x: it.x + it.w * (startCut / len),
          y: it.y,
          w: Math.max(2, it.w * ((included - startCut) / len)),
          h: it.h,
        });
      }
      if (!cancelled) setMarks(rects);
    })();

    return () => { cancelled = true; };
  }, [url, pdfDoc, pageNumber, quote, onError]);

  if (absente) return null;

  return (
    <div ref={boxRef} className="relative mx-auto w-full" style={{ maxWidth: 640 }} data-pdf-page={pageNumber}>
      <div ref={targetRef} className="relative rounded-[6px] overflow-hidden" style={{ background: "#FFFFFF", boxShadow: "0 6px 18px rgba(60,40,80,0.12)", minHeight: height || 240 }}>
        <canvas ref={canvasRef} className="block w-full h-auto" />
        {marks.map((m, i) => (
          <span
            key={i}
            data-quote-mark={i === 0 ? "1" : undefined}
            className="absolute rounded-[2px]"
            style={{ left: m.x, top: m.y, width: m.w, height: m.h, background: "#FFF275", opacity: 0.4 }}
          />
        ))}
        {!height && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 border-[3px] rounded-full animate-spin" style={{ borderColor: "#EADFF9", borderTopColor: "#A483E2" }} />
          </div>
        )}
      </div>
      <p className="text-center font-playfair text-[10px] mt-1.5" style={{ color: "#B9A88A" }}>— {pageNumber} —</p>
    </div>
  );
}