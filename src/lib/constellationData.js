// constellationData — shared layout & styling for the Knowledge Constellation.
// Positions bubbles as stars grouped by subject, with connecting lines.

export const SUBJECT_CENTERS = {
  Maths: { x: 0.2, y: 0.25 },
  SVT: { x: 0.75, y: 0.2 },
  Français: { x: 0.15, y: 0.7 },
  Physique: { x: 0.8, y: 0.65 },
  Histoire: { x: 0.5, y: 0.45 },
  Anglais: { x: 0.65, y: 0.82 },
};

export const SUBJECT_COLORS = {
  Maths: "#60A5FA",
  SVT: "#34D399",
  Français: "#F472B6",
  Physique: "#A78BFA",
  Histoire: "#FBBF24",
  Anglais: "#22D3EE",
};

export function getStarState(strength) {
  if (strength > 80) return "mastered";
  if (strength >= 50) return "fragile";
  return "critical";
}

export const STAR_STYLES = {
  mastered: { fill: "#FCD34D", glow: "#FBBF24", size: 4 },
  fragile: { fill: "#FB923C", glow: "#F97316", size: 3 },
  critical: { fill: "#475569", glow: "#334155", size: 2.5 },
};

// Position bubbles as stars grouped by subject constellations
export function buildConstellation(bubbles, width, height) {
  const bySubject = {};
  bubbles.forEach((b) => {
    const key = b.subject || "Autre";
    if (!bySubject[key]) bySubject[key] = [];
    bySubject[key].push(b);
  });

  const knownSubjects = Object.keys(SUBJECT_CENTERS);
  const unknownSubjects = Object.keys(bySubject).filter((s) => !knownSubjects.includes(s));

  const allCenters = { ...SUBJECT_CENTERS };
  unknownSubjects.forEach((s, i) => {
    const angle = (i / Math.max(unknownSubjects.length, 1)) * Math.PI * 2;
    allCenters[s] = { x: 0.5 + Math.cos(angle) * 0.3, y: 0.5 + Math.sin(angle) * 0.3 };
  });

  const stars = [];
  const lines = [];
  const subjectGroups = [];

  Object.entries(bySubject).forEach(([subject, subs]) => {
    const center = allCenters[subject] || { x: 0.5, y: 0.5 };
    const cx = center.x * width;
    const cy = center.y * height;
    const color = SUBJECT_COLORS[subject] || "#94A3B8";

    const positionedSubs = subs.map((bubble, i) => {
      const angle = (i / Math.max(subs.length, 1)) * Math.PI * 2 - Math.PI / 2;
      const radius = subs.length > 1 ? 22 + (i % 2) * 14 : 0;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      return { ...bubble, x, y, subjectColor: color };
    });

    // Connect stars in a chain
    for (let i = 0; i < positionedSubs.length - 1; i++) {
      lines.push({
        x1: positionedSubs[i].x,
        y1: positionedSubs[i].y,
        x2: positionedSubs[i + 1].x,
        y2: positionedSubs[i + 1].y,
        color,
      });
    }

    stars.push(...positionedSubs);
    subjectGroups.push({ subject, x: cx, y: cy, color, count: subs.length });
  });

  return { stars, lines, subjectGroups };
}

// 4-point sparkle star path (✦ shape), centered at origin
export function starPath(size) {
  const s = size;
  return `M 0,${-s} L ${s * 0.25},${-s * 0.25} L ${s},0 L ${s * 0.25},${s * 0.25} L 0,${s} L ${-s * 0.25},${s * 0.25} L ${-s},0 L ${-s * 0.25},${-s * 0.25} Z`;
}

// Generate decorative background stars (deterministic via seed)
export function generateBackgroundStars(count, width, height, seed = 42) {
  const stars = [];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand() * width,
      y: rand() * height,
      size: rand() * 1.2 + 0.3,
      delay: rand() * 3,
      duration: 2 + rand() * 3,
    });
  }
  return stars;
}