// useUrgentNotifications — affiche des notifications navigateur (laptop/tablette/web)
// quand des devoirs urgents non terminés sont détectés.
// Complète le workflow serveur (email + push natif mobile) pour le web.
import { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { daysRemaining, categorizeTasks } from "@/lib/planningEngine";

const STORAGE_KEY = "pmtc_notified_task_ids";
const CHECK_INTERVAL_MS = 10 * 60 * 1000; // vérifie toutes les 10 min

function getNotifiedIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveNotifiedIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids].slice(-200)));
  } catch { /* ignore */ }
}

export default function useUrgentNotifications(enabled = true) {
  const initialized = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    // Demande la permission de notification au premier geste utilisateur (clic/tap).
    // Les navigateurs exigent une interaction avant d'afficher la boîte de permission.
    let permissionRequested = false;
    function requestOnFirstInteraction() {
      if (permissionRequested) return;
      if (!("Notification" in window) || Notification.permission !== "default") return;
      permissionRequested = true;
      Notification.requestPermission();
      document.removeEventListener("click", requestOnFirstInteraction);
      document.removeEventListener("touchstart", requestOnFirstInteraction);
    }
    document.addEventListener("click", requestOnFirstInteraction, { once: false });
    document.addEventListener("touchstart", requestOnFirstInteraction, { once: false });

    async function checkAndNotify() {
      if (!("Notification" in window)) return;
      if (Notification.permission !== "granted") return;

      try {
        const { items } = await base44.entities.StudyTask.filter(
          { completed: false },
          { sort: "-due_date", limit: 100, fields: ["title", "subject", "due_date", "priority", "completed"] }
        );
        const { overdue, todoToday } = categorizeTasks(items);
        // Urgents = en retard + à rendre aujourd'hui + échéance ≤ 3 jours
        const soon = items.filter(t => {
          if (t.completed) return false;
          const d = daysRemaining(t);
          return d >= 0 && d <= 3;
        });
        const urgent = [...overdue, ...todoToday.filter(t => !overdue.includes(t)), ...soon];
        const unique = [...new Map(urgent.map(t => [t.id, t])).values()];

        if (unique.length === 0) return;

        const notified = getNotifiedIds();
        const newTasks = unique.filter(t => !notified.has(t.id));
        if (newTasks.length === 0) return;

        const body = newTasks.length === 1
          ? `« ${newTasks[0].title} » (${newTasks[0].subject || "Matière"})`
          : `${newTasks.length} devoirs urgents t'attendent sur PMTC !`;

        const n = new Notification("⏰ PMTC — Rappel devoirs", {
          body,
          icon: "/favicon.ico",
          tag: "pmtc-urgent",
        });
        n.onclick = () => { window.focus(); n.close(); };

        newTasks.forEach(t => notified.add(t.id));
        saveNotifiedIds(notified);
      } catch (e) {
        console.error("Notification check failed", e);
      }
    }

    // Première vérification après un court délai (laisse l'app se charger)
    const initialTimer = setTimeout(() => {
      if (!initialized.current) {
        initialized.current = true;
        checkAndNotify();
      }
    }, 5000);

    // Vérifications périodiques tant que l'app est ouverte
    const interval = setInterval(checkAndNotify, CHECK_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      document.removeEventListener("click", requestOnFirstInteraction);
      document.removeEventListener("touchstart", requestOnFirstInteraction);
    };
  }, [enabled]);
}