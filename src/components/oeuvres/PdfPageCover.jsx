import { useEffect, useRef, useState } from "react";

const PDF_URL = "https://media.base44.com/files/public/6a379ec1a411bff27f067f2a/485ae02df_Prtemoitoncerveau_compressed.pdf";
const PDFJS_CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// Global pdf.js loading state
let pdfJsLoaded = false;
let pdfJsLoading = false;
let pdfJsCallbacks = [];
let pdfDocCache = null;
let pdfDocLoading = false;
let pdfDocCallbacks = [];

function loadPdfJs() {
  return new Promise((resolve) => {
    if (pdfJsLoaded) { resolve(window.pdfjsLib); return; }
    pdfJsCallbacks.push(resolve);
    if (pdfJsLoading) return;
    pdfJsLoading = true;
    const script = document.createElement("script");
    script.src = PDFJS_CDN;
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      pdfJsLoaded = true;
      pdfJsCallbacks.forEach(cb => cb(window.pdfjsLib));
      pdfJsCallbacks = [];
    };
    document.head.appendChild(script);
  });
}

function getPdfDocument() {
  return new Promise(async (resolve) => {
    if (pdfDocCache) { resolve(pdfDocCache); return; }
    pdfDocCallbacks.push(resolve);
    if (pdfDocLoading) return;
    pdfDocLoading = true;
    const lib = await loadPdfJs();
    const loadingTask = lib.getDocument(PDF_URL);
    const doc = await loadingTask.promise;
    pdfDocCache = doc;
    pdfDocCallbacks.forEach(cb => cb(doc));
    pdfDocCallbacks = [];
  });
}

export default function PdfPageCover({ pageNumber, className = "", style = {} }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | done | error

  useEffect(() => {
    if (!pageNumber) return;
    let cancelled = false;

    async function renderPage() {
      try {
        const doc = await getPdfDocument();
        if (cancelled) return;
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const viewport = page.getViewport({ scale: 1.5 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!cancelled) setStatus("done");
      } catch (e) {
        if (!cancelled) setStatus("error");
      }
    }

    renderPage();
    return () => { cancelled = true; };
  }, [pageNumber]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", ...style }}>
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
          <span className="text-2xl">📖</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: status === "error" ? "none" : "block",
        }}
      />
    </div>
  );
}