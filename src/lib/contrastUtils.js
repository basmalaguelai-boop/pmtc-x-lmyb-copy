// WCAG contrast utilities — ensures text remains readable across all themes.
// Calculates relative luminance and contrast ratio per WCAG 2.1 spec.

// Parse "#RRGGBB" hex → {r,g,b}
function hexToRgb(hex) {
  if (!hex) return null;
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null;
}

// Parse "H S% L%" (CSS variable format) → {r,g,b}
export function hslToRgb(h, s, l) {
  s = s / 100;
  l = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

// WCAG relative luminance (0 = black, 1 = white)
export function relativeLuminance({ r, g, b }) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// Contrast ratio between two luminances (1 = no contrast, 21 = max)
export function contrastRatio(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Given a background color (hex or HSL triple), return the best readable text color.
// Returns a dark purple (#2A1F45) for light backgrounds, white (#FFFFFF) for dark ones.
export function getReadableText(bg) {
  let rgb;
  if (typeof bg === "string" && bg.startsWith("#")) {
    rgb = hexToRgb(bg);
  } else if (typeof bg === "object" && "h" in bg) {
    rgb = hslToRgb(bg.h, bg.s, bg.l);
  } else {
    return "#2A1F45"; // safe default
  }
  if (!rgb) return "#2A1F45";
  const lum = relativeLuminance(rgb);
  return lum > 0.45 ? "#2A1F45" : "#FFFFFF";
}

// Given a desired text color and a background, return the text color if it
// passes WCAG AA (4.5:1), otherwise return a readable alternative.
export function ensureReadable(textHex, bgHex, minRatio = 4.5) {
  const tRgb = hexToRgb(textHex);
  const bRgb = hexToRgb(bgHex);
  if (!tRgb || !bRgb) return textHex;
  const ratio = contrastRatio(relativeLuminance(tRgb), relativeLuminance(bRgb));
  if (ratio >= minRatio) return textHex;
  // Fall back to the auto-computed readable color
  return getReadableText(bgHex);
}

// Check if a color is "light" (luminance > 0.45) — useful for deciding
// whether to show dark or light text/icons on a dynamic background.
export function isLightColor(color) {
  let rgb;
  if (typeof color === "string" && color.startsWith("#")) {
    rgb = hexToRgb(color);
  } else if (typeof color === "object" && "h" in color) {
    rgb = hslToRgb(color.h, color.s, color.l);
  } else {
    return true;
  }
  if (!rgb) return true;
  return relativeLuminance(rgb) > 0.45;
}