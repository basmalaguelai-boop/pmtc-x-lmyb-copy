// Banques de vocabulaire du « Duel du Vocabulaire ».
//
// Chaque entrée : [mot dans la langue étudiée, traduction / définition en
// français, thème]. Deux cycles par langue (collège / lycée) pour que le mot
// proposé soit du bon niveau, et un thème pour coller au chapitre quand il en a
// un. Les leurres sont tirés d'AUTRES mots de la même langue : le duel ne
// repose donc jamais sur une liste figée, et les mots changent à chaque partie.

const COLLEGE_LEVELS = ["6e", "5e", "4e", "3e"];

// ── Anglais ────────────────────────────────────────────────────────────────
const EN_BASIC = [
  ["mother", "La mère", "family"],
  ["father", "Le père", "family"],
  ["brother", "Le frère", "family"],
  ["sister", "La sœur", "family"],
  ["grandparents", "Les grands-parents", "family"],
  ["homework", "Les devoirs", "school"],
  ["teacher", "Le professeur", "school"],
  ["classroom", "La salle de classe", "school"],
  ["timetable", "L'emploi du temps", "school"],
  ["break", "La récréation", "school"],
  ["kitchen", "La cuisine", "house"],
  ["bedroom", "La chambre", "house"],
  ["garden", "Le jardin", "house"],
  ["furniture", "Les meubles", "house"],
  ["stairs", "L'escalier", "house"],
  ["breakfast", "Le petit-déjeuner", "daily"],
  ["to hurry", "Se dépêcher", "daily"],
  ["chores", "Les tâches ménagères", "daily"],
  ["to wake up", "Se réveiller", "daily"],
  ["neighbourhood", "Le quartier", "city"],
  ["underground", "Le métro", "city"],
  ["crowd", "La foule", "city"],
  ["skyscraper", "Le gratte-ciel", "city"],
  ["team", "L'équipe", "sports"],
  ["referee", "L'arbitre", "sports"],
  ["training", "L'entraînement", "sports"],
  ["to score", "Marquer un but", "sports"],
  ["gift", "Le cadeau", "festivals"],
  ["fireworks", "Le feu d'artifice", "festivals"],
  ["tradition", "La tradition", "festivals"],
  ["costume", "Le déguisement", "festivals"],
  ["witch", "La sorcière", "tales"],
  ["giant", "Le géant", "tales"],
  ["spell", "Le sortilège", "tales"],
  ["forest", "La forêt", "nature"],
  ["river", "La rivière", "nature"],
  ["storm", "L'orage", "nature"],
  ["wildlife", "La faune", "nature"],
];

const EN_ADVANCED = [
  ["disparity", "La disparité", "society"],
  ["empowerment", "L'autonomisation", "society"],
  ["prejudice", "Le préjugé", "society"],
  ["accountability", "La responsabilité", "society"],
  ["resilience", "La résilience", "society"],
  ["sustainable", "Durable", "environment"],
  ["renewable", "Renouvelable", "environment"],
  ["breakthrough", "Une avancée majeure", "environment"],
  ["widespread", "Répandu, généralisé", "environment"],
  ["to tackle", "S'attaquer à", "environment"],
  ["research", "La recherche", "science"],
  ["evidence", "La preuve", "science"],
  ["to prove", "Prouver", "science"],
  ["device", "L'appareil", "science"],
  ["data", "Les données", "science"],
  ["heritage", "Le patrimoine", "arts"],
  ["thought-provoking", "Qui fait réfléchir", "arts"],
  ["groundbreaking", "Novateur, révolutionnaire", "arts"],
  ["craftsmanship", "Le savoir-faire", "arts"],
  ["compelling", "Captivant, convaincant", "arts"],
  ["endeavour", "L'effort, l'entreprise", "work"],
  ["deadline", "La date limite", "work"],
  ["to achieve", "Accomplir, atteindre", "work"],
  ["grief", "Le chagrin", "feelings"],
  ["to overcome", "Surmonter", "feelings"],
];

// ── Espagnol ───────────────────────────────────────────────────────────────
const ES_BASIC = [
  ["madre", "La mère", "family"],
  ["padre", "Le père", "family"],
  ["hermano", "Le frère", "family"],
  ["abuela", "La grand-mère", "family"],
  ["primo", "Le cousin", "family"],
  ["deberes", "Les devoirs", "school"],
  ["aula", "La salle de classe", "school"],
  ["profesor", "Le professeur", "school"],
  ["horario", "L'emploi du temps", "school"],
  ["examen", "L'examen", "school"],
  ["cocina", "La cuisine", "house"],
  ["dormitorio", "La chambre", "house"],
  ["jardín", "Le jardin", "house"],
  ["muebles", "Les meubles", "house"],
  ["escalera", "L'escalier", "house"],
  ["desayuno", "Le petit-déjeuner", "daily"],
  ["madrugar", "Se lever tôt", "daily"],
  ["prisa", "La hâte", "daily"],
  ["tareas", "Les tâches ménagères", "daily"],
  ["barrio", "Le quartier", "city"],
  ["metro", "Le métro", "city"],
  ["multitud", "La foule", "city"],
  ["rascacielos", "Le gratte-ciel", "city"],
  ["equipo", "L'équipe", "sports"],
  ["árbitro", "L'arbitre", "sports"],
  ["entrenamiento", "L'entraînement", "sports"],
  ["ganar", "Gagner", "sports"],
  ["regalo", "Le cadeau", "festivals"],
  ["fuegos artificiales", "Le feu d'artifice", "festivals"],
  ["tradición", "La tradition", "festivals"],
  ["disfraz", "Le déguisement", "festivals"],
  ["bosque", "La forêt", "nature"],
  ["río", "La rivière", "nature"],
  ["tormenta", "L'orage", "nature"],
  ["medio ambiente", "L'environnement", "nature"],
  ["animales", "Les animaux", "nature"],
];

const ES_ADVANCED = [
  ["desigualdad", "L'inégalité", "society"],
  ["empoderamiento", "L'autonomisation", "society"],
  ["prejuicio", "Le préjugé", "society"],
  ["responsabilidad", "La responsabilité", "society"],
  ["resiliencia", "La résilience", "society"],
  ["sostenible", "Durable", "environment"],
  ["renovable", "Renouvelable", "environment"],
  ["contaminación", "La pollution", "environment"],
  ["reciclar", "Recycler", "environment"],
  ["sequía", "La sécheresse", "environment"],
  ["investigación", "La recherche", "science"],
  ["prueba", "La preuve", "science"],
  ["avance", "L'avancée", "science"],
  ["dispositivo", "L'appareil", "science"],
  ["datos", "Les données", "science"],
  ["patrimonio", "Le patrimoine", "arts"],
  ["obra maestra", "Le chef-d'œuvre", "arts"],
  ["artesanía", "L'artisanat", "arts"],
  ["innovador", "Novateur", "arts"],
  ["inquietante", "Troublant, qui inquiète", "arts"],
  ["esfuerzo", "L'effort", "work"],
  ["plazo", "Le délai", "work"],
  ["lograr", "Réussir, obtenir", "work"],
  ["reto", "Le défi", "work"],
  ["sueño", "Le rêve", "work"],
];

// ── Allemand ───────────────────────────────────────────────────────────────
const DE_BASIC = [
  ["Mutter", "La mère", "family"],
  ["Vater", "Le père", "family"],
  ["Bruder", "Le frère", "family"],
  ["Schwester", "La sœur", "family"],
  ["Großeltern", "Les grands-parents", "family"],
  ["Hausaufgaben", "Les devoirs", "school"],
  ["Klassenzimmer", "La salle de classe", "school"],
  ["Lehrer", "Le professeur", "school"],
  ["Stundenplan", "L'emploi du temps", "school"],
  ["Pause", "La récréation", "school"],
  ["Küche", "La cuisine", "house"],
  ["Schlafzimmer", "La chambre", "house"],
  ["Garten", "Le jardin", "house"],
  ["Möbel", "Les meubles", "house"],
  ["Treppe", "L'escalier", "house"],
  ["Frühstück", "Le petit-déjeuner", "daily"],
  ["aufwachen", "Se réveiller", "daily"],
  ["sich beeilen", "Se dépêcher", "daily"],
  ["Hausarbeit", "Les tâches ménagères", "daily"],
  ["Stadtviertel", "Le quartier", "city"],
  ["U-Bahn", "Le métro", "city"],
  ["Menschenmenge", "La foule", "city"],
  ["Wolkenkratzer", "Le gratte-ciel", "city"],
  ["Mannschaft", "L'équipe", "sports"],
  ["Schiedsrichter", "L'arbitre", "sports"],
  ["Training", "L'entraînement", "sports"],
  ["gewinnen", "Gagner", "sports"],
  ["Geschenk", "Le cadeau", "festivals"],
  ["Feuerwerk", "Le feu d'artifice", "festivals"],
  ["Tradition", "La tradition", "festivals"],
  ["Kostüm", "Le déguisement", "festivals"],
  ["Wald", "La forêt", "nature"],
  ["Fluss", "La rivière", "nature"],
  ["Gewitter", "L'orage", "nature"],
  ["Umwelt", "L'environnement", "nature"],
  ["Tiere", "Les animaux", "nature"],
];

const DE_ADVANCED = [
  ["Ungleichheit", "L'inégalité", "society"],
  ["Vorurteil", "Le préjugé", "society"],
  ["Verantwortung", "La responsabilité", "society"],
  ["Resilienz", "La résilience", "society"],
  ["Teilhabe", "La participation", "society"],
  ["nachhaltig", "Durable", "environment"],
  ["erneuerbar", "Renouvelable", "environment"],
  ["Verschmutzung", "La pollution", "environment"],
  ["recyceln", "Recycler", "environment"],
  ["Klimawandel", "Le changement climatique", "environment"],
  ["Forschung", "La recherche", "science"],
  ["Beweis", "La preuve", "science"],
  ["Durchbruch", "L'avancée décisive", "science"],
  ["Gerät", "L'appareil", "science"],
  ["Daten", "Les données", "science"],
  ["Erbe", "Le patrimoine", "arts"],
  ["Meisterwerk", "Le chef-d'œuvre", "arts"],
  ["Handwerk", "L'artisanat", "arts"],
  ["bahnbrechend", "Novateur", "arts"],
  ["fesselnd", "Captivant", "arts"],
  ["Anstrengung", "L'effort", "work"],
  ["Frist", "Le délai", "work"],
  ["erreichen", "Atteindre", "work"],
  ["Herausforderung", "Le défi", "work"],
  ["Traum", "Le rêve", "work"],
];

// ── Arabe ──────────────────────────────────────────────────────────────────
const AR_BASIC = [
  ["أم (umm)", "La mère", "family"],
  ["أب (ab)", "Le père", "family"],
  ["أخ (akh)", "Le frère", "family"],
  ["أخت (ukht)", "La sœur", "family"],
  ["جد (jadd)", "Le grand-père", "family"],
  ["واجب (wajib)", "Le devoir", "school"],
  ["قسم (qism)", "La salle de classe", "school"],
  ["أستاذ (ustadh)", "Le professeur", "school"],
  ["جدول (jadwal)", "L'emploi du temps", "school"],
  ["امتحان (imtihan)", "L'examen", "school"],
  ["مطبخ (matbakh)", "La cuisine", "house"],
  ["غرفة (ghurfa)", "La chambre", "house"],
  ["حديقة (hadiqa)", "Le jardin", "house"],
  ["أثاث (athath)", "Les meubles", "house"],
  ["درج (daraj)", "L'escalier", "house"],
  ["فطور (futur)", "Le petit-déjeuner", "daily"],
  ["استيقظ (istayqaza)", "Se réveiller", "daily"],
  ["عجل (ajila)", "Se dépêcher", "daily"],
  ["أعمال (a'mal)", "Les tâches ménagères", "daily"],
  ["حي (hayy)", "Le quartier", "city"],
  ["مترو (metro)", "Le métro", "city"],
  ["حشد (hashd)", "La foule", "city"],
  ["ناطحة سحاب (natihat sahab)", "Le gratte-ciel", "city"],
  ["فريق (fariq)", "L'équipe", "sports"],
  ["حكم (hakam)", "L'arbitre", "sports"],
  ["تدريب (tadrib)", "L'entraînement", "sports"],
  ["يفوز (yafuz)", "Gagner", "sports"],
  ["هدية (hadiyya)", "Le cadeau", "festivals"],
  ["ألعاب نارية (al'ab nariyya)", "Le feu d'artifice", "festivals"],
  ["تقليد (taqlid)", "La tradition", "festivals"],
  ["زي (ziyy)", "Le déguisement", "festivals"],
  ["غابة (ghaba)", "La forêt", "nature"],
  ["نهر (nahr)", "La rivière", "nature"],
  ["عاصفة ('asifa)", "L'orage", "nature"],
  ["بيئة (bi'a)", "L'environnement", "nature"],
  ["حيوانات (hayawanat)", "Les animaux", "nature"],
];

const AR_ADVANCED = [
  ["عدم المساواة ('adam al-musawat)", "L'inégalité", "society"],
  ["تمكين (tamkin)", "L'autonomisation", "society"],
  ["تحيّز (tahayyuz)", "Le préjugé", "society"],
  ["مسؤولية (mas'uliyya)", "La responsabilité", "society"],
  ["مرونة (muruna)", "La résilience", "society"],
  ["مستدام (mustadam)", "Durable", "environment"],
  ["متجدد (mutajaddid)", "Renouvelable", "environment"],
  ["تلوث (talawwuth)", "La pollution", "environment"],
  ["إعادة التدوير (i'adat al-tadwir)", "Le recyclage", "environment"],
  ["جفاف (jafaf)", "La sécheresse", "environment"],
  ["بحث (bahth)", "La recherche", "science"],
  ["دليل (dalil)", "La preuve", "science"],
  ["اختراق علمي (ikhtiraq 'ilmi)", "Une avancée scientifique", "science"],
  ["جهاز (jihaz)", "L'appareil", "science"],
  ["بيانات (bayyanat)", "Les données", "science"],
  ["تراث (turath)", "Le patrimoine", "arts"],
  ["تحفة (tuhfa)", "Le chef-d'œuvre", "arts"],
  ["حرفة (hirfa)", "L'artisanat", "arts"],
  ["مبتكر (mubtakir)", "Novateur", "arts"],
  ["مؤثر (mu'aththir)", "Touchant, marquant", "arts"],
  ["جهد (juhd)", "L'effort", "work"],
  ["موعد نهائي (maw'id niha'i)", "La date limite", "work"],
  ["يحقق (yuhaqqiq)", "Réaliser", "work"],
  ["تحدٍ (tahaddin)", "Le défi", "work"],
  ["حلم (hulm)", "Le rêve", "work"],
];

// ── Français (vocabulaire et notions littéraires) ──────────────────────────
const FR_BASIC = [
  ["éphémère", "Qui dure peu de temps", "sens"],
  ["loquace", "Qui parle beaucoup", "sens"],
  ["bienveillant", "Qui fait preuve de bonté", "sens"],
  ["persévérant", "Qui ne renonce pas", "sens"],
  ["ingénieux", "Habile, inventif", "sens"],
  ["mélancolique", "Triste, nostalgique", "sens"],
  ["fastidieux", "Long et ennuyeux", "sens"],
  ["véhément", "Emporté, passionné", "sens"],
  ["concis", "Court et précis", "sens"],
  ["inébranlable", "Que rien ne peut ébranler", "sens"],
  ["prolixe", "Qui parle avec abondance", "sens"],
  ["sagace", "Perspicace, pénétrant", "sens"],
  ["vaillant", "Courageux au combat", "sens"],
  ["sournois", "Qui agit en cachette", "sens"],
  ["jovial", "D'une gaieté franche", "sens"],
  ["austère", "Sévère, sans ornement", "sens"],
  ["paisible", "Calme et tranquille", "sens"],
  ["rugueux", "Rêche au toucher", "sens"],
  ["limpide", "Clair, transparent", "sens"],
  ["audacieux", "Qui ose, hardi", "sens"],
  ["loyal", "Fidèle et honnête", "sens"],
  ["fragile", "Qui peut se briser", "sens"],
  ["tenace", "Qui ne lâche pas prise", "sens"],
  ["discret", "Qui se fait peu remarquer", "sens"],
];

const FR_ADVANCED = [
  ["prosopopée", "Figure qui fait parler un absent", "figures"],
  ["litote", "Dire moins pour suggérer plus", "figures"],
  ["oxymore", "Deux mots contradictoires réunis", "figures"],
  ["anaphore", "Répétition en début de phrase", "figures"],
  ["chiasme", "Structure croisée de deux éléments", "figures"],
  ["périphrase", "Dire en plusieurs mots ce qu'un seul désigne", "figures"],
  ["allégorie", "Image qui incarne une idée abstraite", "figures"],
  ["hyperbole", "Exagération volontaire", "figures"],
  ["euphémisme", "Adoucir une idée brutale", "figures"],
  ["antithèse", "Opposition de deux idées", "figures"],
  ["métaphore", "Image sans outil de comparaison", "figures"],
  ["gradation", "Progression croissante ou décroissante", "figures"],
  ["sagacité", "Pénétration d'esprit", "notions"],
  ["aporie", "Impasse du raisonnement", "notions"],
  ["prégnance", "Force d'une image qui s'impose", "notions"],
  ["ataraxie", "Tranquillité de l'âme", "notions"],
  ["déréliction", "Abandon, solitude profonde", "notions"],
  ["acédie", "Paresse spirituelle", "notions"],
  ["dithyrambique", "D'un éloge exagéré", "notions"],
  ["obséquieux", "Excessivement flatteur", "notions"],
  ["vaticination", "Prophétie obscure", "notions"],
  ["subreptice", "Fait de façon dissimulée", "notions"],
  ["sibyllin", "Obscur, énigmatique", "notions"],
  ["caduque", "Déclinant, frappé d'obsolescence", "notions"],
];

export const VOCAB_BANK = {
  english: { basic: EN_BASIC, advanced: EN_ADVANCED },
  spanish: { basic: ES_BASIC, advanced: ES_ADVANCED },
  german: { basic: DE_BASIC, advanced: DE_ADVANCED },
  arabic: { basic: AR_BASIC, advanced: AR_ADVANCED },
  french: { basic: FR_BASIC, advanced: FR_ADVANCED },
};

// Thème de chaque chapitre (collège : ancrages, lycée : axes).
const CHAPTER_THEMES = {
  "6l1": "family",
  "6l2": "school",
  "6l3": "house",
  "6l4": "festivals",
  "5l1": "daily",
  "5l2": "city",
  "5l3": "sports",
  "5l4": "tales",
  "4l1": "city",
  "4l2": "society",
  "4l3": "festivals",
  "4l4": "nature",
  "3l1": "science",
  "3l2": "arts",
  "3l3": "society",
  "3l4": "festivals",
  "env-tech": "environment",
  society: "society",
  "arts-culture": "arts",
  sociedad: "society",
  umwelt: "environment",
  mujtamaa: "society",
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Trois leurres pris dans les AUTRES mots de la même langue, jamais une
// traduction déjà attendue ailleurs dans la partie.
function distractorsFor(meaning, pool, taken, count = 3) {
  const out = [];
  for (const entry of shuffle(pool)) {
    if (out.length >= count) break;
    const candidate = entry[1];
    if (candidate === meaning || taken.has(candidate) || out.includes(candidate)) continue;
    out.push(candidate);
  }
  return out;
}

/**
 * Prépare une partie : des mots de la langue étudiée, du bon cycle, d'abord
 * ceux du chapitre (thème), puis le reste de la banque — tirés au sort à
 * chaque fois, donc jamais la même liste.
 */
export function buildVocabQuestions({ language = null, chapter = null, level = "", count = 10 }) {
  const lang = VOCAB_BANK[language] ? language : "french";
  const tier = COLLEGE_LEVELS.includes(level) ? "basic" : "advanced";
  const pool = VOCAB_BANK[lang][tier] || VOCAB_BANK[lang].advanced;
  const theme = CHAPTER_THEMES[chapter?.id] || null;

  const questions = [];
  const taken = new Set();

  // Mots fournis par le chapitre (lycée) : ils ouvrent la partie.
  for (const v of chapter?.vocabulary || []) {
    if (questions.length >= count || !v?.word || !v?.correct) continue;
    const options = Array.isArray(v.options) && v.options.length >= 4
      ? v.options
      : [v.correct, ...(v.distractors || []), ...distractorsFor(v.correct, pool, taken)];
    taken.add(v.correct);
    questions.push({ word: v.word, correct: v.correct, options: shuffle(Array.from(new Set(options)).slice(0, 4)) });
  }

  const themed = shuffle(theme ? pool.filter((e) => e[2] === theme) : pool);
  const rest = shuffle(pool.filter((e) => !themed.includes(e)));
  for (const [word, meaning] of [...themed, ...rest]) {
    if (questions.length >= count) break;
    if (taken.has(meaning)) continue;
    taken.add(meaning);
    questions.push({
      word,
      correct: meaning,
      options: shuffle([meaning, ...distractorsFor(meaning, pool, taken)]),
    });
  }

  return shuffle(questions).slice(0, count);
}