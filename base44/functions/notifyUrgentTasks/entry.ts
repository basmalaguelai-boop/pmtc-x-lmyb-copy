import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Fonction exécutée par le workflow planifié : envoie un email à chaque utilisateur
// ayant des devoirs urgents non terminés (priorité haute OU échéance ≤ 3 jours).
// Aucun utilisateur connecté — tourne via le service role (bypass RLS).

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const svc = base44.asServiceRole;

    // 1. Récupère tous les devoirs non terminés (service role = bypass RLS).
    const allTasks = await svc.entities.StudyTask.filter({ completed: false });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 2. Filtre les devoirs urgents : priorité haute OU échéance dans ≤ 3 jours (et non passée).
    const urgent = allTasks.filter(t => {
      if (t.completed) return false;
      if (t.priority === "haute") return true;
      if (t.due_date) {
        const days = getDaysUntil(t.due_date);
        return days !== null && days >= 0 && days <= 3;
      }
      return false;
    });

    if (urgent.length === 0) {
      return Response.json({ sent: 0, message: "Aucun devoir urgent non terminé." });
    }

    // 3. Récupère les utilisateurs pour mapper created_by_id -> email.
    const users = await svc.entities.User.list();
    const emailById = {};
    users.forEach(u => { if (u.email) emailById[u.id] = u.email; });

    // 4. Groupe les devoirs urgents par utilisateur.
    const byUser = {};
    urgent.forEach(t => {
      const uid = t.created_by_id;
      if (!uid || !emailById[uid]) return;
      if (!byUser[uid]) byUser[uid] = { email: emailById[uid], tasks: [] };
      byUser[uid].tasks.push(t);
    });

    // 5. Envoie un email à chaque utilisateur concerné.
    let sent = 0;
    for (const uid of Object.keys(byUser)) {
      const { email, tasks } = byUser[uid];
      const lines = tasks.map(t => {
        const days = t.due_date ? getDaysUntil(t.due_date) : null;
        const dueLabel = days === null ? "sans date" : days === 0 ? "à rendre aujourd'hui" : days === 1 ? "à rendre demain" : `à rendre dans ${days} jours (${t.due_date})`;
        const prio = t.priority === "haute" ? "🔴 Haute" : "🟠 Urgent";
        return `• ${prio} — ${t.title} (${t.subject || "Matière"}) — ${dueLabel}`;
      }).join("\n");

      const subject = "⏰ Rappel : tu as des devoirs urgents sur PMTC";
      const body = `Coucou !\n\nVoici un petit rappel de tes devoirs urgents non terminés :\n\n${lines}\n\nConnecte-toi à PMTC pour les cocher quand c'est fait. Tu peux le faire directement dans ton planning.\n\nBonne révision ! 🌸\nL'équipe PMTC`;

      try {
        await svc.integrations.Core.SendEmail({ to: email, subject, body });
        sent++;
      } catch (err) {
        console.error("Email échoué pour", email, err);
      }

      // 6. Envoie aussi une notification push native (iOS/Android) si l'app mobile est publiée.
      const pushTitle = "⏰ Devoirs urgents sur PMTC";
      const pushContent = tasks.length === 1
        ? `« ${tasks[0].title} » (${tasks[0].subject || "Matière"}) — à rendre ${tasks[0].due_date || "bientôt"}`
        : `${tasks.length} devoirs urgents t'attendent. Ouvre PMTC pour les voir !`;
      try {
        await svc.integrations.Core.SendPushNotification({
          user_id: uid,
          title: pushTitle,
          content: pushContent,
          action_label: "Ouvrir le planning",
          action_url: "/planner",
        });
      } catch (err) {
        // La notification push nécessite un build natif mobile — ignore si non configuré.
        console.error("Push échoué pour", uid, err);
      }
    }

    return Response.json({ sent, totalUrgent: urgent.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}