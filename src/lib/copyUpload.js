import { base44 } from "@/api/base44Client";

// Une page de copie est stockée privément : le modèle ne reçoit qu'un lien
// signé temporaire, jamais un fichier public. On renvoie aussi le file_uri
// pour pouvoir réafficher la copie depuis l'historique des corrections.
export async function uploadCopyImage(image) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: image });
  const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 900 }).catch(() => null);
  const signed = s?.signed_url || s?.data?.signed_url || "";
  if (!signed) throw new Error("LIEN_INDISPONIBLE");
  return { url: signed, uri: file_uri };
}