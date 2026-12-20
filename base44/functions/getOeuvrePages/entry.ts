import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Convertit un lien Google Drive "preview" en lien de téléchargement direct.
function toDirectUrl(url) {
  const m = String(url || '').match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (m) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
  return String(url || '');
}

// Extrait le texte page par page d'un PDF d'œuvre : sert de source unique
// aux citations [p. X] du Tuteur IA (le PDF est hébergé hors CORS côté client).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const pdfUrl = body.pdfUrl;
    const maxPages = Math.min(Number(body.maxPages) || 60, 120);
    if (!pdfUrl) return Response.json({ error: 'pdfUrl is required' }, { status: 400 });

    const res = await fetch(toDirectUrl(pdfUrl), {
      signal: AbortSignal.timeout(45000),
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) {
      return Response.json({ available: false, reason: `HTTP ${res.status}`, pages: [] });
    }

    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes[0] !== 0x25 || bytes[1] !== 0x50) {
      return Response.json({ available: false, reason: 'not_pdf', pages: [] });
    }

    // mode "pdf" : le fichier lui-même, pour que le lecteur affiche les VRAIES
    // pages du livre (le PDF est hébergé hors CORS côté navigateur).
    if (body.mode === 'pdf') {
      if (bytes.length > 9000000) {
        return Response.json({ available: false, reason: 'too_large', pages: [] });
      }
      const CHUNK = 0x8000;
      let binary = '';
      for (let i = 0; i < bytes.length; i += CHUNK) {
        binary += Array.from(bytes.subarray(i, i + CHUNK)).map((b) => String.fromCharCode(b)).join('');
      }
      return Response.json({ available: true, numPages: null, bytes: bytes.length, data: btoa(binary) });
    }

    const { extractText, getDocumentProxy } = await import('npm:unpdf@0.12.1');
    const pdf = await getDocumentProxy(bytes);
    const numPages = pdf.numPages;
    const { text } = await extractText(pdf, { mergePages: false });

    const pages = [];
    let chars = 0;
    for (let i = 0; i < Math.min(numPages, maxPages); i++) {
      const t = String(text[i] || '').replace(/\s+/g, ' ').trim();
      if (t.length < 20) continue;
      if (chars + t.length > 260000) break;
      chars += t.length;
      pages.push({ pageNumber: i + 1, text: t });
    }

    return Response.json({ available: pages.length > 0, numPages, pages });
  } catch (error) {
    return Response.json({ available: false, error: error.message, pages: [] }, { status: 500 });
  }
}