// ════════════════════════════════════════════════════════════
//  Planning AI — Background Engine
//  Logique pure de priorisation, catégorisation, rappels & checklist.
//  Aucune dépendance UI — réutilisable par tout composant dédié au Planning.
//  Ne modifie aucune surface UI existante.
// ════════════════════════════════════════════════════════════

// ── Mapping Importance (coefficient d'impact) ──
// Le champ `priority` de StudyTask (haute / moyenne / basse) → poids numérique.
const PRIORITY_WEIGHT = {
  haute: 3,
  moyenne: 2,
  basse: 1,
};

const DEFAULT_DURATION_MIN = 20;

// ── Jours restants avant échéance ──
// Retourne un entier (peut être négatif si en retard, Infinity si pas de date).
export function daysRemaining(task, now = new Date()) {
  if (!task?.due_date) return Infinity;
  const due = new Date(task.due_date);
  if (isNaN(due.getTime())) return Infinity;
  const dueMidnight = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = dueMidnight - nowMidnight;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// ── Score de priorité = (Importance × 2) / (Jours Restants) ──
// Plus le score est élevé, plus la tâche est prioritaire.
// Tâches en retard : score boosté (×3) pour qu'elles remontent en tête.
export function computePriorityScore(task, now = new Date()) {
  const importance = PRIORITY_WEIGHT[task?.priority] || 1;
  const days = daysRemaining(task, now);
  if (days === Infinity) return 0;
  if (days <= 0) {
    return ((importance * 2) / Math.max(1, Math.abs(days))) * 3;
  }
  return (importance * 2) / days;
}

// ── Catégorisation automatique ──
// Retourne 3 listes triées par score décroissant :
//   - todoToday : "À faire aujourd'hui" (échéance aujourd'hui + en retard)
//   - upcoming  : "À venir" (échéance future)
//   - overdue   : "En retard" (sous-ensemble explicite de todoToday)
export function categorizeTasks(tasks, now = new Date()) {
  const active = (tasks || []).filter((t) => !t.completed);
  const byScore = (a, b) => computePriorityScore(b, now) - computePriorityScore(a, now);

  const overdue = active.filter((t) => daysRemaining(t, now) < 0).sort(byScore);
  const dueToday = active.filter((t) => daysRemaining(t, now) === 0).sort(byScore);
  const todoToday = [...overdue, ...dueToday].sort(byScore);
  const upcoming = active
    .filter((t) => daysRemaining(t, now) > 0)
    .sort(byScore);

  return { todoToday, upcoming, overdue };
}

// ── Indicateur d'urgence (couleur) — spec UI pour futures cartes ──
// rouge = en retard, orange = imminent (≤2j), jaune = proche (≤7j), vert = lointain.
export function getUrgencyLevel(task, now = new Date()) {
  const days = daysRemaining(task, now);
  if (days < 0) return "red";
  if (days <= 2) return "orange";
  if (days <= 7) return "yellow";
  return "green";
}

// ── Génération de rappels automatiques (Service en arrière-plan) ──
// Produit une liste de messages de rappel triés par sévérité puis score.
export function generateReminders(tasks, now = new Date()) {
  const sevRank = { critical: 0, high: 1, medium: 2, low: 3 };
  const reminders = [];

  for (const task of tasks || []) {
    if (task.completed) continue;
    const days = daysRemaining(task, now);
    const mins = task.duration_minutes || DEFAULT_DURATION_MIN;

    if (days < 0) {
      reminders.push({
        task_id: task.id,
        type: "overdue",
        severity: "critical",
        message: `⚠️ En retard : « ${task.title} » (${task.subject}) — depuis ${Math.abs(days)} jour(s). Rattrape-le vite !`,
      });
    } else if (days === 0) {
      reminders.push({
        task_id: task.id,
        type: "due_today",
        severity: "high",
        message: `🔥 À faire aujourd'hui : « ${task.title} » (${task.subject}). ${mins} min prévues.`,
      });
    } else if (days <= 2) {
      reminders.push({
        task_id: task.id,
        type: "soon",
        severity: "medium",
        message: `🔔 Contrôle de ${task.subject} dans ${days} jour(s) : ${mins} min de révision recommandées aujourd'hui !`,
      });
    } else if (days <= 7) {
      reminders.push({
        task_id: task.id,
        type: "upcoming",
        severity: "low",
        message: `📅 « ${task.title} » (${task.subject}) à venir dans ${days} jours. Anticipe !`,
      });
    }
  }

  return reminders.sort((a, b) => {
    const ra = sevRank[a.severity];
    const rb = sevRank[b.severity];
    if (ra !== rb) return ra - rb;
    const ta = tasks.find((t) => t.id === a.task_id);
    const tb = tasks.find((t) => t.id === b.task_id);
    return computePriorityScore(tb, now) - computePriorityScore(ta, now);
  });
}

// ── Checklist quotidienne du matin ──
// Événement déclencheur : à appeler au démarrage matinal de l'app.
// Retourne la liste ordonnée des tâches du jour + durée totale estimée.
export function getDailyChecklist(tasks, now = new Date()) {
  const { todoToday } = categorizeTasks(tasks, now);
  const totalMinutes = todoToday.reduce(
    (sum, t) => sum + (t.duration_minutes || DEFAULT_DURATION_MIN),
    0
  );

  return {
    date: now.toISOString().slice(0, 10),
    tasks: todoToday.map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject,
      duration_minutes: t.duration_minutes || DEFAULT_DURATION_MIN,
      priority: t.priority,
      urgency: getUrgencyLevel(t, now),
      score: computePriorityScore(t, now),
    })),
    total_estimated_minutes: totalMinutes,
    count: todoToday.length,
  };
}

// ── Statistiques de charge (pour futurs widgets de stats) ──
export function getWorkloadStats(tasks, now = new Date()) {
  const { todoToday, upcoming, overdue } = categorizeTasks(tasks, now);
  const todayMinutes = todoToday.reduce(
    (s, t) => s + (t.duration_minutes || DEFAULT_DURATION_MIN),
    0
  );
  const weekMinutes = [...todoToday, ...upcoming.filter((t) => daysRemaining(t, now) <= 7)].reduce(
    (s, t) => s + (t.duration_minutes || DEFAULT_DURATION_MIN),
    0
  );
  return {
    today_count: todoToday.length,
    today_minutes: todayMinutes,
    upcoming_count: upcoming.length,
    overdue_count: overdue.length,
    week_minutes: weekMinutes,
  };
}