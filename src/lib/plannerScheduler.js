// ════════════════════════════════════════════════════════════
//  Planning AI — Rétro-Planning Universel
//  Toute tâche est découpée et distribuée RÉTROSPECTIVEMENT depuis
//  sa date d'échéance (T_fin) jusqu'à aujourd'hui (T_0).
//  RÈGLE ABSOLUE : aucune accumulation sur la semaine courante.
// ════════════════════════════════════════════════════════════

const DAY_MS = 86400000;
// Local date string (YYYY-MM-DD) WITHOUT UTC conversion — avoids timezone shifts
// where toISOString() would move a local midnight to the previous day in UTC+ timezones.
const isoDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// ── 1. Évaluation et Classification du Niveau de Charge ──
// D = durée disponible en jours entre T_0 (aujourd'hui) et T_fin (deadline).
// Retourne: "court" (D ≤ 7j) | "moyen" (7j < D ≤ 28j) | "long" (D > 28j).
export function classifyDuration(daysRemaining) {
  if (daysRemaining <= 7) return "court";
  if (daysRemaining <= 28) return "moyen";
  return "long";
}

// ── Volume de travail estimé (V) ──
// V = durée de la tâche × coefficient de priorité.
function estimateVolume(task) {
  const base = task.duration_minutes || 30;
  const mult = task.priority === "haute" ? 1.5 : task.priority === "basse" ? 0.7 : 1;
  return base * mult;
}

// ── 2. Nombre de sessions selon classification et priorité ──
export function recommendedSessions(task, daysRemaining) {
  const cat = classifyDuration(daysRemaining);
  const boost = task.priority === "haute" ? 1 : task.priority === "basse" ? -1 : 0;
  let base;
  switch (cat) {
    case "court":
      base = Math.min(4, Math.max(2, Math.ceil(daysRemaining / 2) + 1));
      break;
    case "moyen":
      base = Math.min(8, Math.max(4, Math.ceil(daysRemaining / 3)));
      break;
    case "long":
      base = Math.min(12, Math.max(6, Math.ceil(daysRemaining / 5)));
      break;
  }
  return Math.max(2, base + boost);
}

// ── Horizon dynamique ──
export function computeHorizonDays(tasks, today, maxDays = 90) {
  let furthest = 0;
  tasks.forEach((t) => {
    if (t.due_date) {
      const d = Math.ceil((new Date(t.due_date) - today) / DAY_MS);
      if (d > furthest) furthest = d;
    }
  });
  return Math.max(7, Math.min(maxDays, furthest + 1));
}

// ── 2. Règles de Découpage Temporel Spatial ──
// Génère les offsets (jours depuis T_0) avec rétro-planning.
// Retourne [{ day, phase }] où phase = nom de la phase (long terme) ou null.
function generateRetroOffsets(n, daysRemaining, category) {
  if (n <= 0 || daysRemaining <= 0) return [];

  // Tampon de sécurité avant la deadline (sauf court terme).
  const buffer = category === "court" ? 0 : category === "moyen" ? 1 : 2;
  const effectiveDays = Math.max(1, daysRemaining - buffer);

  const offsets = [];

  if (category === "long") {
    // ── Projets long terme (D > 4 semaines) : 4 phases chronologiques ──
    // Interdiction d'exécution concentrée sur la première ou la dernière semaine.
    // Distribution uniforme sur tout le calendrier avec sous-échéance hebdomadaire.
    const phases = [
      { name: "Recherche/Cadrage", pct: 0.25, sessions: Math.max(1, Math.round(n * 0.25)) },
      { name: "Production/Rédaction", pct: 0.35, sessions: Math.max(1, Math.round(n * 0.35)) },
      { name: "Relecture/Ajustements", pct: 0.25, sessions: Math.max(1, Math.round(n * 0.25)) },
      { name: "Révision finale", pct: 0.15, sessions: Math.max(1, Math.round(n * 0.15)) },
    ];
    let cursor = 0;
    for (const phase of phases) {
      const phaseDays = Math.round(effectiveDays * phase.pct);
      const step = phase.sessions > 1 ? phaseDays / (phase.sessions - 1) : 0;
      for (let i = 0; i < phase.sessions; i++) {
        const day = Math.min(cursor + Math.round(step * i), effectiveDays - 1);
        offsets.push({ day: Math.max(0, day), phase: phase.name });
      }
      cursor += phaseDays;
    }
  } else if (category === "moyen") {
    // ── Projets moyen terme (1 sem < D ≤ 4 sem) ──
    // Blocs de sessions régulières espacées d'un intervalle fixe de jours de repos.
    // Répétition espacée : augmentation progressive de l'espacement des révisions.
    const intervals = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      if (i > 0) {
        // Espacement croissant: 2, 3, 4, 5... puis stabilisation (répétition espacée)
        const gap = Math.max(2, Math.min(5, 2 + Math.floor(i / 2)));
        acc += gap;
      }
      intervals.push(acc);
    }
    const maxInt = intervals[intervals.length - 1] || 1;
    for (let i = 0; i < n; i++) {
      const day = Math.round((intervals[i] / maxInt) * effectiveDays);
      offsets.push({ day: Math.min(day, effectiveDays - 1), phase: null });
    }
  } else {
    // ── Devoirs court terme (D ≤ 1 semaine) ──
    // Répartition sur les jours ouvrables restants, volume quotidien maximal limité.
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : i / (n - 1);
      const day = Math.round(effectiveDays * f);
      offsets.push({ day: Math.min(day, effectiveDays - 1), phase: null });
    }
  }

  // Dédoublonnage par jour (conserve la première phase rencontrée)
  const seen = new Map();
  for (const o of offsets) {
    if (!seen.has(o.day)) seen.set(o.day, o);
  }
  return [...seen.values()].sort((a, b) => a.day - b.day);
}

// ── 3. Algorithme de Lissage de la Charge Quotidienne (Plafonnement) ──
// H_max = capMinutes. Si l'ajout d'une sous-tâche dépasse H_max sur une journée,
// décale automatiquement vers les jours ANTÉRIEURS disponibles (rétro-planning).
// Priorise les échéances proches tout en maintenant le lissage long terme.
function placeWithSmoothing(targetOffset, today, dueDate, dayLoad, dayCount, capMinutes, perDaySessionCap, duration) {
  const tryOff = (off) => {
    if (off < 0) return null;
    const target = new Date(today);
    target.setDate(target.getDate() + off);
    target.setHours(0, 0, 0, 0);
    if (target > dueDate) return null;
    const k = isoDate(target);
    const currentLoad = dayLoad[k] || 0;
    const currentCount = dayCount[k] || 0;
    // Si la session elle-même dépasse le plafond quotidien, on la place
    // sur une journée vide (la tâche nécessite ce temps).
    if (duration > capMinutes) {
      if (currentLoad === 0 && currentCount < perDaySessionCap) {
        dayLoad[k] = duration;
        dayCount[k] = currentCount + 1;
        return k;
      }
      return null;
    }
    if (currentLoad + duration <= capMinutes && currentCount < perDaySessionCap) {
      dayLoad[k] = currentLoad + duration;
      dayCount[k] = currentCount + 1;
      return k;
    }
    return null;
  };

  // Jour cible
  let res = tryOff(targetOffset);
  if (res) return res;

  // Recherche : PRIORITÉ aux jours antérieurs (rétro-planning), puis postérieurs
  for (let delta = 1; delta <= 30; delta++) {
    res = tryOff(targetOffset - delta);
    if (res) return res;
    res = tryOff(targetOffset + delta);
    if (res) return res;
  }
  return null;
}

// ── 4. Génération Dynamique du Planning ──
// Calcule pour chaque tâche: dates de sessions, stratégie, phases, jalons.
// Intègre des jours de marge (tampons de sécurité) avant la date de rendu.
export function computeDistribution(tasks, today, maxStudyPerDayHours) {
  const capMinutes = (maxStudyPerDayHours ? parseFloat(maxStudyPerDayHours) : 2) * 60;
  const perDaySessionCap = 4;
  const dayLoad = {};
  const dayCount = {};

  // Tri par urgence : deadline la plus proche d'abord (priorise les urgences).
  const sorted = [...tasks].sort((a, b) => {
    const da = a.due_date ? new Date(a.due_date) : new Date(today.getTime() + 14 * DAY_MS);
    const db = b.due_date ? new Date(b.due_date) : new Date(today.getTime() + 14 * DAY_MS);
    return da - db;
  });

  const perTask = [];
  for (const task of sorted) {
    const due = task.due_date ? new Date(task.due_date) : new Date(today.getTime() + 14 * DAY_MS);
    due.setHours(0, 0, 0, 0);
    const daysRemaining = Math.max(1, Math.ceil((due - today) / DAY_MS));
    const category = classifyDuration(daysRemaining);
    const n = recommendedSessions(task, daysRemaining);
    const volume = estimateVolume(task);
    const intensity = volume / daysRemaining; // E = V / D (intensité quotidienne)

    let strategy;
    switch (category) {
      case "long":
        strategy = `long terme — 4 phases (Recherche → Production → Relecture → Révision) étalées sur ${daysRemaining}j`;
        break;
      case "moyen":
        strategy = `moyen terme — sessions espacées avec répétition espacée sur ${daysRemaining}j`;
        break;
      default:
        strategy = `court terme — répartition sur ${daysRemaining}j restants`;
    }

    const offsets = generateRetroOffsets(n, daysRemaining, category);
    const totalDuration = task.duration_minutes || 30;
    // Durée par session = durée totale ÷ nombre de sessions (plafonnée à 60 min,
    // minimum 15 min). Évite qu'une tâche de 300 min avec 4 sessions tente
    // de placer 4 × 300 min et soit silencieusement supprimée par le plafond.
    const duration = Math.min(60, Math.max(15, Math.ceil(totalDuration / Math.max(1, n))));

    const dates = [];
    const phases = [];
    for (const off of offsets) {
      const placed = placeWithSmoothing(off.day, today, due, dayLoad, dayCount, capMinutes, perDaySessionCap, duration);
      if (placed) {
        dates.push(placed);
        phases.push(off.phase);
      }
    }

    perTask.push({
      title: task.title,
      subject: task.subject,
      due_date: task.due_date,
      daysRemaining,
      sessions: n,
      strategy,
      category,
      volume,
      intensity,
      currentWeekCap: category !== "court",
      dates,
      phases,
      perSessionDuration: duration,
    });
  }
  return perTask;
}