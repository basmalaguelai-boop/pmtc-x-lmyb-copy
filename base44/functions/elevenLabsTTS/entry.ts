import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const VOICES = {
  // Voix du tuteur (choisie par l'élève) — clé "aurelie" conservée pour ne pas
  // casser les appels existants, l'ID pointe désormais vers la voix demandée.
  aurelie: "bm5UYAmfvpfXV2BVwCRY",
  anatole: "Jrq4GqCKqYpigdQsZRkP",
  yann:    "nr2EGJNe96rzn9FRlTId",
  lea:     "KSyQzmsYhFbuOhqj1Xxv",
  adina:   "FvmvwvObRqIHojkEGh5N",
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // `language` vient du réglage de traduction de l'application : quand l'élève
    // traduit tout (interface + explications) en anglais, la voix parle anglais.
    const { text, voice = "aurelie", language = "fr" } = await req.json();
    if (!text) {
      return Response.json({ error: 'Missing text' }, { status: 400 });
    }

    const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (!apiKey) {
      return Response.json({ error: 'Missing ELEVENLABS_API_KEY' }, { status: 500 });
    }

    const voiceId = VOICES[voice] || VOICES.aurelie;
    // eleven_multilingual_v2 prononce aussi bien le français que l'anglais :
    // c'est le texte (traduit ou non) qui décide de la langue parlée.
    const isEnglish = String(language || "").toLowerCase().startsWith("en");

    // Safety-net cleanup: strip any remaining LaTeX delimiters and backslash
    // commands that the frontend cleaner might have missed.
    // Les retours à la ligne sont CONSERVÉS : ce sont eux qui donnent à la voix
    // ses respirations. Les écraser produit un débit continu, sans pause.
    const cleaned = text
      .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
      .replace(/\$([^$]*?)\$/g, "$1")
      .replace(/\\([a-zA-Z]+)/g, "$1")
      .replace(/\\/g, "")
      .replace(/[{}\[\]]/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    // Coupure propre : jamais au milieu d'une phrase, sinon l'audio s'arrête
    // brutalement en plein raisonnement. On coupe sur la dernière ponctuation.
    const MAX_CHARS = 4800;
    let safeText = cleaned;
    if (safeText.length > MAX_CHARS) {
      const cut = safeText.slice(0, MAX_CHARS);
      const lastStop = Math.max(
        cut.lastIndexOf("."), cut.lastIndexOf("!"), cut.lastIndexOf("?"), cut.lastIndexOf("…"), cut.lastIndexOf("\n")
      );
      safeText = (lastStop > MAX_CHARS * 0.6 ? cut.slice(0, lastStop + 1) : cut).trim();
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
      },
      body: JSON.stringify({
        text: safeText,
        model_id: "eleven_multilingual_v2",
        ...(isEnglish ? { language_code: "en" } : {}),
        voice_settings: {
          // Stabilité plus basse = intonation qui suit le sens des phrases
          // (une voix de prof qui explique, pas une lecture monotone) ;
          // style modéré pour ne pas ajouter d'effets parasites.
          stability: 0.45,
          similarity_boost: 0.80,
          style: 0.25,
          use_speaker_boost: true,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return Response.json({ error: err }, { status: response.status });
    }

    const audioBuffer = await response.arrayBuffer();
    const uint8 = new Uint8Array(audioBuffer);
    // Efficient base64 encoding — avoids O(n²) string concatenation for large audio
    let binary = "";
    const chunkSize = 8192;
    for (let i = 0; i < uint8.length; i += chunkSize) {
      binary += String.fromCharCode(...uint8.subarray(i, i + chunkSize));
    }
    const base64 = btoa(binary);

    return Response.json({ audio_base64: base64 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});