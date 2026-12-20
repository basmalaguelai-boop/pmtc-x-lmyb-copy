// Cours de l'élève, quel que soit le format : texte collé, photo, PDF, fichier
// texte ou lien (page, PDF en ligne, vidéo). Tout est ramené à UN texte de
// cours, seule forme que le générateur d'évaluation sait utiliser.
//
// Rien n'est inventé : un fichier est transcrit page par page, un lien est lu
// tel quel — et quand une vidéo ne peut pas être lue, on le dit dans le texte.

import { base44 } from "@/api/base44Client";
import { fileToCopyImages } from "@/lib/copyImages";

const TEXT_FILE = /\.(txt|md|markdown|csv)$/i;
// Formats qu'aucun lecteur de l'app ne sait ouvrir : on le dit au lieu de
// rendre un cours vide.
const OPAQUE_FILE = /\.(pptx?|docx?|key|odp|odt|rtf|xlsx?)$/i;

const TRANSCRIBE_PROMPT = `Tu lis le support de cours d'un élève. Ton travail : le TRANSCRIRE fidèlement.

- Recopie ce qui est réellement écrit : titres, définitions, propriétés, théorèmes, formules, méthodes, exemples, remarques.
- Conserve les notations mathématiques et scientifiques à l'identique.
- N'ajoute AUCUNE connaissance extérieure, n'explique rien, ne corrige rien, ne complète pas une phrase coupée.
- Une zone illisible s'écrit [illisible].
- Si plusieurs pages se suivent, sépare-les par une ligne vide.

Réponds uniquement par le texte du cours, sans commentaire.`;

const LINK_PROMPT = (url) => `Un élève me donne ce lien comme support de cours : ${url}

Restitue ce que ce support contient réellement : le thème, les notions, les définitions, les formules et les exemples qui y figurent.

- Si c'est une vidéo ou une page dont tu ne peux pas lire le contenu, donne seulement son titre, son thème et les notions annoncées, puis termine par « (contenu non lisible) ».
- N'invente jamais un contenu que tu n'as pas pu lire.

Réponds en français, en texte suivi.`;

async function signedUrlFor(file) {
  const up = await base44.integrations.Core.UploadPrivateFile({ file });
  if (!up?.file_uri) return "";
  const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: up.file_uri, expires_in: 900 }).catch(() => null);
  return s?.signed_url || s?.data?.signed_url || "";
}

// Fichier déposé → texte du cours.
export async function readCourseFile(file) {
  if (!file) throw new Error("Aucun fichier.");
  const name = file.name || "";

  if (TEXT_FILE.test(name) || /^text\//i.test(file.type || "")) {
    const text = (await file.text()).slice(0, 20000).trim();
    if (!text) throw new Error("Ce fichier texte est vide.");
    return text;
  }
  if (OPAQUE_FILE.test(name)) {
    throw new Error("Ce format n'est pas lisible ici. Exporte-le en PDF et dépose-le à la place.");
  }

  // Photos et PDF : une image JPEG par page, exactement ce que le modèle sait lire.
  const images = (await fileToCopyImages(file)).slice(0, 6);
  const urls = [];
  for (const image of images) {
    const url = await signedUrlFor(image);
    if (url) urls.push(url);
  }
  if (!urls.length) throw new Error("Je n'arrive pas à ouvrir ce fichier.");

  const res = await base44.integrations.Core.InvokeLLM({ prompt: TRANSCRIBE_PROMPT, file_urls: urls });
  const text = String(res || "").trim();
  if (text.length < 80) throw new Error("Je ne lis presque rien dans ce fichier. Reprends la photo nette ou exporte-le en PDF.");
  return text;
}

// Lien (page web, PDF en ligne, vidéo) → texte du cours.
export async function readCourseLink(url) {
  const link = String(url || "").trim();
  if (!/^https?:\/\//i.test(link)) throw new Error("Ce lien n'est pas valide (il doit commencer par https://).");

  const res = await base44.integrations.Core.InvokeLLM({
    model: "gemini_3_flash",
    add_context_from_internet: true,
    prompt: LINK_PROMPT(link),
  });
  const text = String(res || "").trim();
  if (text.length < 60) throw new Error("Je n'arrive pas à lire ce lien. Dépose le fichier ou colle le texte du cours.");
  return text;
}