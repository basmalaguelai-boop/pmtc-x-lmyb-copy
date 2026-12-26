// Langues vivantes choisies par l'élève au profilage.
// Le profil ne stocke pas de champ « langues » dédié : les langues choisies
// apparaissent dans les options et dans les matières fortes/faibles. Sans choix
// enregistré, on retombe sur l'anglais (LV1 par défaut dans tous les niveaux).

export const KNOWN_LANGUAGES = ["Anglais", "Espagnol", "Allemand", "Arabe", "Italien", "Chinois", "Portugais"];

export function getStudentLanguages(profile) {
  if (!profile) return ["Anglais"];
  const picked = [
    ...(profile.options || []),
    ...(profile.strong_subjects || []),
    ...(profile.weak_subjects || []),
  ].filter((s) => KNOWN_LANGUAGES.includes(s));
  const unique = [...new Set(picked)];
  return unique.length ? unique : ["Anglais"];
}