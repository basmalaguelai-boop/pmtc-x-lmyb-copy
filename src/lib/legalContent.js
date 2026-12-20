import { FileText, ShieldCheck, BookOpen } from "lucide-react";

// Contenu légal partagé — utilisé par le Footer et l'Onboarding (consentement CGU).
export const LEGAL_SECTIONS = {
  privacy: {
    icon: FileText,
    title: "Politique de Confidentialité",
    body: `PMTC protège les données personnelles des élèves et utilisateurs conformément au RGPD.

Données collectées : profil (prénom, niveau scolaire), progression d'apprentissage, messages échangés avec le tuteur IA, et résultats de quiz.

Finalité : personnaliser l'accompagnement pédagogique, suivre les progrès et améliorer l'expérience d'apprentissage.

Conservation : les données sont conservées le temps nécessaire au service scolaire, puis supprimées à la demande de l'utilisateur ou du responsable légal.

Vos droits : accès, rectification, suppression et opposition. Contactez l'établissement pour exercer ces droits.

Nous ne vendons ni ne louons jamais vos données à des tiers.`,
  },
  security: {
    icon: ShieldCheck,
    title: "Politique de Sécurité",
    body: `La sécurité de vos données est une priorité absolue.

Chiffrement : toutes les communications sont chiffrées (TLS/HTTPS) et les données sensibles sont stockées de manière sécurisée.

Contrôle d'accès : seuls les administrateurs autorisés peuvent accéder aux données sensibles. Chaque utilisateur n'accède qu'à ses propres données (sécurité par ligne — RLS).

Authentification : comptes protégés par vérification d'email et gestion de session sécurisée.

Surveillance : les accès sont journalisés et les activités suspectes détectées automatiquement.

Sauvegarde : sauvegardes régulières pour garantir la disponibilité du service.`,
  },
  terms: {
    icon: BookOpen,
    title: "Mentions Légales & CGU/CGV",
    body: `Conditions Générales d'Utilisation (CGU) :
L'utilisation de PMTC est réservée aux élèves et membres autorisés du Lycée Français International Georges Pompidou de Dubaï. Le contenu généré par IA est à but pédagogique et ne remplace pas l'enseignement dispensé en classe.

Conditions Générales de Vente (CGV) :
Les services premium (le cas échéant) sont facturés selon les tarifs en vigueur. Aucun remboursement n'est dû pour les services numériques consommés, sauf disposition légale contraire.

Propriété intellectuelle :
Les contenus pédagogiques, fiches et illustrations générées restent la propriété de PMTC et de ses contributeurs, dans le cadre d'un usage scolaire.

Responsabilité :
PMTC ne saurait être tenu responsable des erreurs ponctuelles de l'IA générative. Tout contenu inexact peut être signalé via le bouton de feedback intégré.`,
  },
};