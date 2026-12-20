// BrainMascot — the brain companion.
// Uses OFFICIAL transparent GIF assets directly. No SVG, no motion.
// Each mood maps to its own pre-made GIF. Image is static (no floating/bobbing).
//
// Mood keys use the French names: neutre, content, reflechit, inquiet, endormi, surpris, victoire
// English aliases are accepted for backward compatibility with other components.
//
// Props:
//   mood: "neutre" | "content" | "reflechit" | "inquiet" | "endormi" | "surpris" | "victoire"
//   size: pixel size (default 120)
//   speaking, lookingAt, float — accepted for API compatibility, no visual effect

const MOOD_GIFS = {
  neutre:    "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ae289dae5_mascottewinkmalicieux.gif",
  content:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/6f04fa81b_mascottethumbsup.gif",
  reflechit: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/0237e95ac_MASCOTTEREVISION.gif",
  inquiet:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/d038c77e4_Mascottesurchauffe.gif",
  endormi:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/26a3173fb_mascottemeditation.gif",
  surpris:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/21e80c5cf_mascotteidee.gif",
  victoire:  "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/9c17e3aac_mascootereussite.gif",
};

// Backward compatibility — English mood names → French
const EN_TO_FR = {
  neutral: "neutre",
  happy: "content",
  thinking: "reflechit",
  worried: "inquiet",
  sleeping: "endormi",
  surprised: "surpris",
  victory: "victoire",
};

export default function BrainMascot({
  mood = "neutre",
  size = 120,
  speaking = false,
  lookingAt,
  float = true,
}) {
  const frMood = MOOD_GIFS[mood] ? mood : (EN_TO_FR[mood] || "neutre");
  const src = MOOD_GIFS[frMood];

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={src}
        alt="Mascotte Cerveau"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
          userSelect: "none",
        }}
        draggable={false}
      />
    </div>
  );
}