// Mascot mood presets — each mood maps to animation values.
// The body (BrainBody) is NEVER modified by presets — only expressive layers change.
// Mouth paths are handled internally by BrainMouth based on the mood prop.

export const MASCOT_PRESETS = {
  neutral: {
    armLeft: 0,
    armRight: 0,
    eyeOffset: { x: 0, y: 0 },
    floatY: [0, -6, 0],
    floatDuration: 3,
  },
  happy: {
    armLeft: -20,
    armRight: 20,
    eyeOffset: { x: 0, y: 2 },
    floatY: [0, -8, 0],
    floatDuration: 2,
  },
  thinking: {
    armLeft: 35,
    armRight: 0,
    eyeOffset: { x: 0, y: -3 },
    floatY: [0, -4, 0],
    floatDuration: 4,
  },
  worried: {
    armLeft: 5,
    armRight: -5,
    eyeOffset: { x: 0, y: 2 },
    sweat: true,
    floatY: [0, 2, 0],
    floatDuration: 3.5,
  },
  sleeping: {
    eyesClosed: true,
    armLeft: 0,
    armRight: 0,
    eyeOffset: { x: 0, y: 0 },
    zz: true,
    floatY: [0, 2, 0],
    floatDuration: 4,
    breathScale: [1, 1.03, 1],
  },
  surprised: {
    armLeft: -15,
    armRight: 15,
    eyeOffset: { x: 0, y: 0 },
    floatY: [0, -10, 0],
    floatDuration: 0.8,
  },
  victory: {
    armLeft: -65,
    armRight: 65,
    eyeOffset: { x: 0, y: 0 },
    floatY: [0, -14, 0],
    floatDuration: 0.6,
  },
};

export const MASCOT_MOODS = [
  "neutre",
  "content",
  "reflechit",
  "inquiet",
  "endormi",
  "surpris",
  "victoire",
];