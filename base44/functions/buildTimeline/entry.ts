import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Frise chronologique personnelle : l'élève saisit ses dates (et un thème
// facultatif), le modèle identifie l'événement exact de chaque date, puis le
// code serveur contrôle les années avant de renvoyer la frise triée.
// La date affichée ne contredit jamais la saisie de l'élève : en cas d'écart,
// l'événement est marqué « à vérifier » et garde la date saisie.

const MAX_DATES = 10;

const SCHEMA = {
  type: "object",
  properties: {
    events: {
      type: "array",
      items: {
        type: "object",
        properties: {
          input_date: { type: "string" },
          date_label: { type: "string" },
          year: { type: "number" },
          title: { type: "string" },
          description: { type: "string" },
          emoji: { type: "string" },
          confidence: { type: "string" },
        },
        required: ["input_date", "date_label", "year", "title", "description", "emoji", "confidence"],
      },
    },
  },
  required: ["events"],
};

// L'année d'une date écrite en français : "14 juillet 1789" → 1789
// (le jour vient avant l'année, on prend donc le premier nombre d'au moins 3 chiffres).
const SECTIONS_SCHEMA = {
  type: "object",
  properties: {
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          indices: { type: "array", items: { type: "number" } },
        },
        required: ["title", "indices"],
      },
    },
  },
  required: ["sections"],
};

const SIMPLIFY_SCHEMA = {
  type: "object",
  properties: {
    entries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          index: { type: "number" },
          text: { type: "string" },
        },
        required: ["index", "text"],
      },
    },
  },
  required: ["entries"],
};

const MNEMONIC_SCHEMA = {
  type: "object",
  properties: {
    mnemonics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          text: { type: "string" },
          dates: { type: "array", items: { type: "string" } },
        },
        required: ["title", "text", "dates"],
      },
    },
  },
  required: ["mnemonics"],
};

function yearOf(text) {
  const matches = String(text || "").match(/-?\d{1,4}/g) || [];
  if (!matches.length) return null;
  const years = matches.filter((m) => m.replace("-", "").length >= 3);
  return parseInt(years[0] || matches[matches.length - 1], 10);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const mode = String(body?.mode || "generate");
    const entries = (Array.isArray(body?.entries) ? body.entries : [])
      .map((e) => ({ date: String(e?.date || "").trim().slice(0, 60), text: String(e?.text || "").trim().slice(0, 700) }))
      .filter((e) => e.date)
      .slice(0, 150);
    const dates = (Array.isArray(body?.dates) ? body.dates : [])
      .map((d) => String(d || "").trim())
      .filter(Boolean)
      .slice(0, MAX_DATES);
    const topic = String(body?.topic || "").trim().slice(0, 140);
    const level = String(body?.level || "").trim().slice(0, 40);

    // ── Regroupement par section : le modèle ne choisit que des numéros,
    //    le contenu renvoyé reste exactement celui de l'élève. ──
    if (mode === "sections") {
      if (!entries.length) return Response.json({ error: 'entries is required' }, { status: 400 });

      const listing = entries
        .map((e, i) => `[${i}] ${e.date} — ${e.text || "(sans description)"}`)
        .join("\n");
      const prompt = `Tu organises la frise chronologique d'un élève sans jamais réécrire son contenu.
${topic ? `Thème de la frise : « ${topic} ».` : ""}
Entrées numérotées :
${listing}

Regroupe ces ${entries.length} entrées en 2 à 6 sections chronologiques ou thématiques${topic ? " cohérentes avec le thème" : ""}.
Pour chaque section : un titre court (2 à 5 mots) et la liste des numéros des entrées les PLUS IMPORTANTES de cette section (2 à 5 jalons qui structurent la période).
Contraintes strictes :
- tu ne cites que des numéros présents dans la liste ;
- un même numéro n'apparaît que dans une seule section ;
- tu ne réécris aucun texte et tu n'inventes aucun événement ;
- mieux vaut moins de jalons que des jalons inventés.
Réponds uniquement en JSON.`;

      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: SECTIONS_SCHEMA,
      });

      const used = new Set();
      const sections = (Array.isArray(res?.sections) ? res.sections : [])
        .map((s) => {
          const title = String(s?.title || "").trim();
          const idx = (Array.isArray(s?.indices) ? s.indices : [])
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 0 && n < entries.length)
            .sort((a, b) => a - b)
            .filter((n) => {
              if (used.has(n)) return false;
              used.add(n);
              return true;
            });
          return { title, entries: idx.map((n) => entries[n]) };
        })
        .filter((s) => s.entries.length);

      return Response.json({ mode, sections });
    }

    // ── Version simplifiée : même dates, texte réécrit court et simple. ──
    if (mode === "simplify") {
      if (!entries.length) return Response.json({ error: 'entries is required' }, { status: 400 });

      const listing = entries
        .map((e, i) => `[${i}] ${e.date} — ${e.text || "(sans description)"}`)
        .join("\n");
      const prompt = `Tu simplifies des repères chronologiques pour un élève qui doit les mémoriser.
Entrées numérotées :
${listing}

Pour CHAQUE entrée, réécris la description en français simple et très court (15 mots maximum), comprise du premier coup.
Règles strictes :
- garde les faits, les noms propres et les chiffres EXACTS, n'ajoute aucune information ;
- ne change jamais la date, tu ne renvoies que le texte, et tu ne répètes pas la date au début ;
- une entrée de la liste = une entrée de ta réponse, même numéro ;
- pas de phrase d'introduction, pas de jugement.
Réponds uniquement en JSON.`;

      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: SIMPLIFY_SCHEMA,
      });

      const simplified = entries.map((e, i) => {
        const hit = (Array.isArray(res?.entries) ? res.entries : []).find((r) => Number(r?.index) === i);
        let text = String(hit?.text || "").trim();
        // La date est déjà affichée à côté : on retire un éventuel rappel en tête.
        if (text.toLowerCase().startsWith(e.date.toLowerCase())) {
          text = text.slice(e.date.length).replace(/^\s*[:–-]\s*/, "").trim();
        }
        return { date: e.date, text: text.slice(0, 220) || e.text };
      });

      return Response.json({ mode, entries: simplified });
    }

    // ── Moyens mnémotechniques construits sur les dates de l'élève. ──
    if (mode === "mnemonics") {
      if (!entries.length) return Response.json({ error: 'entries is required' }, { status: 400 });

      const listing = entries
        .map((e, i) => `[${i}] ${e.date} — ${e.text || "(sans description)"}`)
        .join("\n");
      const prompt = `Tu es professeur d'histoire et spécialiste de la mémorisation.
L'élève doit retenir ces repères chronologiques :
${listing}
${topic ? `\nThème : « ${topic} ».` : ""}

Propose 4 moyens mnémotechniques VARIÉS et efficaces (acronyme, phrase-rimée, association d'idées, petite histoire) pour retenir l'ordre et les dates.
Règles strictes :
- appuie-toi uniquement sur les dates et les faits de la liste, n'invente aucune date ;
- chaque moyen : un titre court (2 à 5 mots), le moyen lui-même en 2 phrases maximum, et la liste des dates qu'il aide à retenir ;
- le moyen doit être prononçable à voix haute et facile à répéter.
Réponds uniquement en JSON.`;

      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: MNEMONIC_SCHEMA,
      });

      const known = new Set(entries.map((e) => e.date));
      const mnemonics = (Array.isArray(res?.mnemonics) ? res.mnemonics : [])
        .map((m) => ({
          title: String(m?.title || "").trim().slice(0, 80),
          text: String(m?.text || "").trim().slice(0, 400),
          dates: (Array.isArray(m?.dates) ? m.dates : [])
            .map((d) => String(d || "").trim())
            .filter((d) => known.has(d))
            .slice(0, 8),
        }))
        .filter((m) => m.title && m.text)
        .slice(0, 6);

      return Response.json({ mode, mnemonics });
    }

    if (!dates.length) return Response.json({ error: 'dates is required' }, { status: 400 });

    const prompt = `Tu es professeur d'histoire-géographie, rigoureux et vérifiable.
L'élève construit une frise chronologique. Dates saisies par l'élève : ${dates.join(" · ")}.
${topic ? `Thème choisi par l'élève : « ${topic} ».` : "Aucun thème : prends l'événement historique le plus important de chaque date."}
${level ? `Classe de l'élève : ${level}.` : ""}

Pour CHAQUE date saisie, renvoie exactement un événement historique réel et documenté qui correspond à cette date${topic ? " et au thème" : ""}.
Règles de fiabilité, non négociables :
- N'invente aucun événement. Si tu n'es pas sûr, garde l'événement le plus sûr de cette année-là et baisse "confidence".
- "input_date" : recopie MOT POUR MOT la date saisie correspondante.
- "year" : l'année de début en nombre (négatif avant J.-C.), identique à l'année de "input_date".
- "date_label" : la date exacte et vérifiée, au format le plus précis dont tu es sûr ("14 juillet 1789", "1914-1918", "mai 1968", "1789"). Si le jour est incertain, écris seulement l'année.
- "title" : 2 à 6 mots, factuel.
- "description" : UNE phrase courte, exacte et vérifiable.
- "emoji" : un seul emoji pertinent.
- "confidence" : "haute" si la date et l'événement sont certains, "moyenne" si seule l'année est sûre, "faible" si l'événement est incertain.
- Une seule entrée par date saisie, dans le même ordre. Aucun commentaire, aucun texte hors JSON.`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "gemini_3_8_flash",
      add_context_from_internet: true,
      response_json_schema: SCHEMA,
    });

    const raw = Array.isArray(res?.events) ? res.events : [];
    const events = [];
    const missing = [];

    dates.forEach((input, i) => {
      const hit = raw.find((e) => String(e?.input_date || "").trim() === input) || raw[i];
      const title = String(hit?.title || "").trim();
      if (!hit || !title) { missing.push(input); return; }

      const inputYear = yearOf(input);
      const aiYear = Number.isFinite(Number(hit?.year)) ? Math.round(Number(hit.year)) : yearOf(hit?.date_label);
      const mismatch = inputYear !== null && aiYear !== null && inputYear !== aiYear;

      events.push({
        date: mismatch ? input : String(hit?.date_label || "").trim() || input,
        year: aiYear ?? inputYear ?? 0,
        title,
        description: String(hit?.description || "").trim(),
        emoji: String(hit?.emoji || "📜").slice(0, 4),
        // Seul un désaccord d'année, contrôlé ici et non par le modèle, marque la date.
        verified: !mismatch,
      });
    });

    events.sort((a, b) => a.year - b.year);

    return Response.json({ topic, events, missing });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}