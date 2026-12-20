// Advanced language chapters with rich vocabulary, arguments & examples

export const LANGUAGES = [
  { id: "english", label: "Anglais", emoji: "🇬🇧", color: "#3B82F6" },
  { id: "spanish", label: "Espagnol", emoji: "🇪🇸", color: "#F59E0B" },
  { id: "german", label: "Allemand", emoji: "🇩🇪", color: "#10B981" },
  { id: "arabic", label: "Arabe", emoji: "🇸🇦", color: "#8B5CF6" },
];

export const LANGUAGE_CHAPTERS = {
  english: [
    {
      id: "env-tech",
      title: "Environment & Technology",
      vocabulary: [
        { word: "Sustainable", correct: "Durable / Viable", options: ["Durable / Viable", "Éphémère", "Polluant", "Dangereux"] },
        { word: "Breakthrough", correct: "Avancée majeure", options: ["Avancée majeure", "Échec", "Stagnation", "Recul"] },
        { word: "Renewable", correct: "Renouvelable", options: ["Renouvelable", "Épuisable", "Fossile", "Nucléaire"] },
        { word: "Overcome", correct: "Surmonter / Vaincre", options: ["Surmonter / Vaincre", "Abandonner", "Fuir", "Ignorer"] },
        { word: "Framework", correct: "Cadre / Structure", options: ["Cadre / Structure", "Désordre", "Chaos", "Vide"] },
        { word: "Widespread", correct: "Répandu / Généralisé", options: ["Répandu / Généralisé", "Rare", "Localisé", "Unique"] },
      ],
      arguments: [
        { point: "Technology can both help and harm the environment", example: "Solar panels reduce emissions but e-waste pollutes" },
        { point: "Social media shapes public opinion on climate", example: "Greta Thunberg's movement went viral globally" },
        { point: "Innovation must be guided by ethics", example: "AI development raises privacy and bias concerns" },
      ],
    },
    {
      id: "society",
      title: "Society & Inequality",
      vocabulary: [
        { word: "Disparity", correct: "Disparité / Écart", options: ["Disparité / Écart", "Égalité", "Uniformité", "Similitude"] },
        { word: "Empowerment", correct: "Autonomisation / Valorisation", options: ["Autonomisation / Valorisation", "Soumission", "Faiblesse", "Dépendance"] },
        { word: "Prejudice", correct: "Préjugé", options: ["Préjugé", "Ouverture", "Tolérance", "Objectivité"] },
        { word: "Endeavour", correct: "Entreprise / Effort", options: ["Entreprise / Effort", "Abandon", "Paresse", "Échec"] },
        { word: "Accountability", correct: "Responsabilité / Redevabilité", options: ["Responsabilité / Redevabilité", "Irresponsabilité", "Impunité", "Blâme"] },
        { word: "Resilience", correct: "Résilience / Capacité de rebond", options: ["Résilience / Capacité de rebond", "Fragilité", "Faiblesse", "Vulnérabilité"] },
      ],
      arguments: [
        { point: "Education is the key to reducing inequality", example: "Finland's free education system yields low disparity" },
        { point: "Representation matters in media and politics", example: "More diverse parliament leads to inclusive policies" },
        { point: "Social mobility depends on opportunity, not just effort", example: "Birth zip code still predicts income in many countries" },
      ],
    },
    {
      id: "arts-culture",
      title: "Arts & Culture",
      vocabulary: [
        { word: "Heritage", correct: "Patrimoine / Héritage", options: ["Patrimoine / Héritage", "Nouveauté", "Innovation", "Oubli"] },
        { word: "Thought-provoking", correct: "Qui fait réfléchir", options: ["Qui fait réfléchir", "Banal", "Superficiel", "Ennuyeux"] },
        { word: "Enduring", correct: "Durable / Pérenne", options: ["Durable / Pérenne", "Éphémère", "Fragile", "Temporaire"] },
        { word: "Groundbreaking", correct: "Novateur / Révolutionnaire", options: ["Novateur / Révolutionnaire", "Conventionnel", "Classique", "Ordinaire"] },
        { word: "Craftsmanship", correct: "Savoir-faire / Artisanat", options: ["Savoir-faire / Artisanat", "Industrialisation", "Production de masse", "Automatisation"] },
        { word: "Compelling", correct: "Captivant / Convaincant", options: ["Captivant / Convaincant", "Ennuyeux", "Faible", "Insignifiant"] },
      ],
      arguments: [
        { point: "Art challenges societal norms and provokes debate", example: "Banksy's street art critiques consumerism and war" },
        { point: "Cultural heritage must be preserved amid globalization", example: "UNESCO protects world heritage sites from destruction" },
        { point: "Art reflects the values and struggles of its time", example: "Picasso's Guernica denounces the horrors of war" },
      ],
    },
  ],
  spanish: [
    {
      id: "sociedad",
      title: "Sociedad & Medio Ambiente",
      vocabulary: [
        { word: "Sostenible", correct: "Durable", options: ["Durable", "Éphémère", "Polluant", "Dangereux"] },
        { word: "Desigualdad", correct: "Inégalité", options: ["Inégalité", "Égalité", "Justice", "Équité"] },
        { word: "Empoderamiento", correct: "Autonomisation", options: ["Autonomisation", "Soumission", "Faiblesse", "Dépendance"] },
        { word: "Superar", correct: "Surmonter", options: ["Surmonter", "Abandonner", "Fuir", "Ignorer"] },
        { word: "Resiliencia", correct: "Résilience", options: ["Résilience", "Fragilité", "Faiblesse", "Vulnérabilité"] },
        { word: "Patrimonio", correct: "Patrimoine", options: ["Patrimoine", "Nouveauté", "Oubli", "Déchet"] },
      ],
      arguments: [
        { point: "La educación reduce las desigualdades sociales", example: "Cuba tiene alta alfabetización pese a bloqueo económico" },
        { point: "El turismo masivo amenaza el patrimonio", example: "Barcelona limita el turismo en su centro histórico" },
      ],
    },
  ],
  german: [
    {
      id: "umwelt",
      title: "Umwelt & Gesellschaft",
      vocabulary: [
        { word: "Nachhaltig", correct: "Durable", options: ["Durable", "Éphémère", "Polluant", "Dangereux"] },
        { word: "Ungleichheit", correct: "Inégalité", options: ["Inégalité", "Égalité", "Justice", "Équité"] },
        { word: "Überwinden", correct: "Surmonter", options: ["Surmonter", "Abandonner", "Fuir", "Ignorer"] },
        { word: "Resilienz", correct: "Résilience", options: ["Résilience", "Fragilité", "Faiblesse", "Vulnérabilité"] },
        { word: "Erbe", correct: "Patrimoine / Héritage", options: ["Patrimoine / Héritage", "Nouveauté", "Oubli", "Déchet"] },
        { word: "Verantwortung", correct: "Responsabilité", options: ["Responsabilité", "Irresponsabilité", "Impunité", "Blâme"] },
      ],
      arguments: [
        { point: "Energiewende zeigt Deutschlands Engagement für die Umwelt", example: "Deutschland plant 80% erneuerbare Energien bis 2030" },
        { point: "Bildung ist der Schlüssel zur Gleichheit", example: "Kostenlose Bildung in Deutschland reduziert soziale Ungleichheit" },
      ],
    },
  ],
  arabic: [
    {
      id: "mujtamaa",
      title: "المجتمع و البيئة",
      vocabulary: [
        { word: "مستدام (Mustadam)", correct: "Durable", options: ["Durable", "Éphémère", "Polluant", "Dangereux"] },
        { word: "عدم المساواة (Adam al-musawat)", correct: "Inégalité", options: ["Inégalité", "Égalité", "Justice", "Équité"] },
        { word: "تجاوز (Tajawuz)", correct: "Surmonter", options: ["Surmonter", "Abandonner", "Fuir", "Ignorer"] },
        { word: "المرونة (Al-muruna)", correct: "Résilience", options: ["Résilience", "Fragilité", "Faiblesse", "Vulnérabilité"] },
        { word: "التراث (Al-turath)", correct: "Patrimoine / Héritage", options: ["Patrimoine / Héritage", "Nouveauté", "Oubli", "Déchet"] },
        { word: "المسؤولية (Al-masuliyya)", correct: "Responsabilité", options: ["Responsabilité", "Irresponsabilité", "Impunité", "Blâme"] },
      ],
      arguments: [
        { point: "التعليم هو مفتاح الحد من عدم المساواة", example: "تونس تستثمر في التعليم المجاني للحد من الفوارق" },
        { point: "التراث الثقافي يجب حمايته في عصر العولمة", example: "اليونسكو تحمي المواقع التراثية من التدمير" },
      ],
    },
  ],
};

// ── Curriculum par niveau (ancrages culturels et thématiques officiels) ──
// Cycle 3 (6e) → Cycle 4 (5e/4e/3e) — identique pour toutes les langues,
// le vocabulaire spécifique est généré par l'IA ou hérité des chap existants.
export const LANGUAGE_CURRICULUM = {
  "6e": [
    { id: "6l1", title: "Se présenter et la famille" },
    { id: "6l2", title: "L'école et les animaux familiers" },
    { id: "6l3", title: "La maison" },
    { id: "6l4", title: "Fêtes et traditions du monde anglophone/hispanique" },
  ],
  "5e": [
    { id: "5l1", title: "La vie quotidienne" },
    { id: "5l2", title: "La ville et les voyages" },
    { id: "5l3", title: "Les loisirs et sports" },
    { id: "5l4", title: "Contes et légendes" },
  ],
  "4e": [
    { id: "4l1", title: "Voyages et découvertes historiques" },
    { id: "4l2", title: "La société et le mode de vie" },
    { id: "4l3", title: "Héros et figures historiques" },
    { id: "4l4", title: "La nature et l'environnement" },
  ],
  "3e": [
    { id: "3l1", title: "Progrès et science" },
    { id: "3l2", title: "Imaginaire et création artistique" },
    { id: "3l3", title: "Renommée et engagement citoyen" },
    { id: "3l4", title: "Diversité culturelle et repères géographiques" },
  ],
};

export function getLanguageChapters(langId, level) {
  // Collège : chapitres par niveau (ancrages culturels officiels)
  if (level && LANGUAGE_CURRICULUM[level]) {
    return LANGUAGE_CURRICULUM[level].map(c => ({ ...c, topics: [c.title] }));
  }
  // Lycée : chapitres riches avec vocabulaire/arguments par langue
  return LANGUAGE_CHAPTERS[langId] || [];
}