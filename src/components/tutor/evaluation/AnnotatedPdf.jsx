import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { getPdfDocument } from "@/lib/pdfTextExtractor";
import AnnotationLayer from "@/components/tutor/evaluation/AnnotationLayer";

function PdfPage({ doc, pageNumber, annotations }) {
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(pageNumber);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      const width = Math.min(boxRef.current?.clientWidth || 640, 760);
      const viewport = page.getViewport({ scale: width / base.width });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; };
  }, [doc, pageNumber]);

  return (
    <div ref={boxRef} className="relative w-full overflow-hidden rounded-xl border-2 border-[#DCD6F7] bg-white">
      <canvas ref={canvasRef} className="block w-full h-auto" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#A685E2]" />
        </div>
      )}
      <AnnotationLayer annotations={annotations} />
    </div>
  );
}

// Copie PDF annotée : chaque page est rendue puis reçoit ses repères
// (rouge barré, vert, orange pointillé).
export default function AnnotatedPdf({ url, annotations = [] }) {
  const [doc, setDoc] = useState(null);
  const [pages, setPages] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDoc(null);
    setFailed(false);
    getPdfDocument(url)
      .then((d) => {
        if (cancelled) return;
        setDoc(d);
        setPages(Math.min(d.numPages || 1, 12));
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [url]);

  if (failed) {
    return <p className="text-[11px] font-body text-[#4B3F63]">Le PDF n'a pas pu s'afficher ici : la correction reste lisible exercice par exercice plus bas.</p>;
  }
  if (!doc) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#E5E0F0] bg-white px-3 py-3">
        <Loader2 className="w-4 h-4 animate-spin text-[#A685E2]" />
        <p className="text-[11px] font-body text-[#4B3F63]">J'affiche les pages de ta copie…</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <PdfPage
          key={n}
          doc={doc}
          pageNumber={n}
          annotations={annotations.filter((a) => (a.page || 1) === n)}
        />
      ))}
    </div>
  );
}