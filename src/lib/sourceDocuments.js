import { base44 } from "@/api/base44Client";

// Ouvre un document officiel importé (stockage privé, réservé aux administrateurs).
// Le lien est signé au moment du clic : il n'est jamais conservé, donc il ne peut
// pas expirer entre l'affichage de la fiche et l'ouverture du document.
export async function openSourceDocument(fileUri) {
  if (!fileUri) return false;
  const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri, expires_in: 900 }).catch(() => null);
  const url = res?.signed_url || res?.data?.signed_url;
  if (!url) return false;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}