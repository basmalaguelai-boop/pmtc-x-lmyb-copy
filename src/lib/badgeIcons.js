// Central registry for custom badge icon assets.
// To swap an icon, just replace the URL here — all components update automatically.
// If a badgeId is missing from this map, BadgeIcon falls back to the emoji.

const ICON_URLS = {
  sprout:    "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ef6eb3774_1.png",
  flame:     "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/924338b6a_2.png",
  lightning: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/a8ac27a7b_3.png",
  trophy:    "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/af6f38b71_4.png",
  diamond:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/27fba0a5e_5.png",
  crown:     "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/3734ea2cd_6.png",
};

export const BADGE_ICONS = {
  // BadgeRow IDs
  first:   ICON_URLS.sprout,
  five:    ICON_URLS.flame,
  ten:     ICON_URLS.lightning,
  twenty:  ICON_URLS.trophy,
  fifty:   ICON_URLS.diamond,
  hundred: ICON_URLS.crown,
  // BadgesSection IDs (same icons, different keys)
  first_task:   ICON_URLS.sprout,
  five_tasks:   ICON_URLS.flame,
  ten_tasks:    ICON_URLS.lightning,
  twenty_tasks: ICON_URLS.trophy,
  fifty_tasks:  ICON_URLS.diamond,
  // perfect_week has no custom icon — falls back to emoji 🎯
};