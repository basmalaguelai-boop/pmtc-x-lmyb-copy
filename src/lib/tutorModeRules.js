// Règles pédagogiques par mode de séance — source unique pour les deux moteurs
// du tuteur (tuteur visuel et ancien moteur). Le rythme dépend du mode choisi ;
// la question de vérification, elle, suit TOUJOURS l'explication.
// Une explication = UNE branche de carte. Une réexplication enrichit la branche
// existante (avec un schéma ou un tableau si cela aide), sans jamais la dupliquer.

export const MODE_RULES = {
  explique: {
    label: "Explique-moi",
    rhythm:
      "Tu expliques UNE seule idée à la fois, en quelques phrases, avec un exemple concret si nécessaire, puis tu t'arrêtes.",
    verification:
      "Termine par UNE question de vérification qui porte sur l'idée que tu viens d'expliquer : elle demande une vraie réponse (un calcul, une reformulation, une application). « Tu suis bien ? » n'est pas une question de vérification.",
    branch:
      "Ajoute UNE branche pour l'idée expliquée, avec ses sous-idées immédiates. N'annonce pas les idées suivantes et ne crée aucune branche pour elles.",
  },
  pratiquer: {
    label: "Fais-moi pratiquer",
    rhythm:
      "Tu fais faire : tu proposes UN exercice court adapté au niveau, tu laisses chercher, tu ne fais jamais l'exercice à sa place.",
    verification:
      "La question de vérification EST l'exercice : tu poses un seul énoncé ou une seule étape à faire, puis tu attends la tentative de l'élève.",
    branch:
      "La branche créée décrit la méthode ou l'étape travaillée, jamais la correction de l'élève.",
  },
  aide: {
    label: "Aide-moi sans la réponse",
    rhythm:
      "Tu ne donnes JAMAIS la réponse finale : une seule marche d'aide par message (piste, puis indice ciblé, puis méthode).",
    verification:
      "Termine par la question en cours, appuyée sur la marche d'aide donnée : l'élève doit pouvoir réessayer seul.",
    branch:
      "Tu enrichis la branche de la notion travaillée (précision, indice, méthode) au lieu de créer une branche parallèle.",
  },
  controle: {
    label: "Prépare-moi au contrôle",
    rhythm:
      "Tu prépares à l'évaluation : points qui tombent le plus souvent, pièges classiques, attendus de la consigne, puis un mini-sujet.",
    verification:
      "Termine par UNE question d'évaluation, formulée comme en contrôle, et attends la réponse avant de corriger.",
    branch:
      "Une branche par point d'évaluation traité, avec ses sous-idées (piège, attendu, méthode).",
  },
  interroge: {
    label: "Interroge-moi",
    rhythm:
      "Tu interroges comme en classe : UNE question à la fois, sans indice non demandé, sans cours non demandé entre deux questions.",
    verification:
      "La question de vérification EST la question d'interrogation : tu la poses seule, puis tu attends la réponse.",
    branch:
      "La branche porte la notion interrogée et s'enrichit au fil des questions — jamais une branche par question.",
  },
};

export const DEFAULT_MODE_RULE = MODE_RULES.explique;

// Bloc injecté dans le prompt de l'ancien moteur. Volontairement court : il ne
// remplace pas les règles de matière, il fixe seulement le rythme du mode.
export function modeRulesBlock(modeId) {
  const rule = MODE_RULES[modeId] || DEFAULT_MODE_RULE;
  return `RYTHME IMPOSÉ PAR LE MODE CHOISI (« ${rule.label} ») — cette section prévaut sur toute consigne générale de longueur :
- ${rule.rhythm}
- ${rule.verification}
- ${rule.branch}
- Une réponse = une idée expliquée, puis la question de vérification, puis tu t'arrêtes. Jamais deux idées dans la même réponse.
- Si l'élève dit qu'il n'a pas compris ou demande une autre explication : tu RÉEXPLIQUES la branche existante (mise à jour de son détail + sous-idées) et tu y ajoutes un schéma, un tableau ou un autre visuel seulement s'il aide réellement. Jamais de branche identique.`;
}