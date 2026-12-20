// offlineQueue.js — Gestion du mode déconnecté (offline fallback) pour les carnets.
// - Détection online/offline du navigateur
// - File d'attente locale (localStorage) des sauvegardes échouées
// - Resynchronisation automatique dès que la connexion est rétablie
// - Hook React useOnlineStatus pour réagir aux changements de réseau

import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const QUEUE_KEY = "carnet_offline_queue";

// ── État réseau ──
export function isOnline() {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

// Hook React — retourne true/false selon l'état réseau, avec mise à jour live
export function useOnlineStatus() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    function handleOnline() {
      setOnline(true);
      // Tenter la resync dès qu'on revient online
      resyncPendingCarnets().catch(() => {});
    }
    function handleOffline() {
      setOnline(false);
    }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return online;
}

// ── File d'attente locale ──
function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

function setQueue(queue) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {}
}

// Ajoute une sauvegarde échouée à la file d'attente locale
export function enqueuePendingSave(bookId, carnetId, data) {
  const queue = getQueue();
  // Remplace une entrée existante pour le même carnet (garde la version la plus récente)
  const filtered = queue.filter((e) => e.carnetId !== carnetId);
  filtered.push({ bookId, carnetId, data, queuedAt: Date.now() });
  setQueue(filtered);
}

// Retire une entrée de la file une fois resynchronisée avec succès
function dequeue(carnetId) {
  const queue = getQueue().filter((e) => e.carnetId !== carnetId);
  setQueue(queue);
}

export function getPendingCount() {
  return getQueue().length;
}

// ── Resynchronisation ──
// Renvoie toutes les sauvegardes en attente vers la BDD.
// Appelée automatiquement sur l'événement "online" + au montage du studio.
// Retourne le nombre de carnets resynchronisés avec succès.
export async function resyncPendingCarnets() {
  const queue = getQueue();
  if (queue.length === 0) return 0;

  let synced = 0;
  for (const entry of queue) {
    try {
      await base44.entities.Carnet.update(entry.carnetId, { data: entry.data });
      dequeue(entry.carnetId);
      synced++;
    } catch (err) {
      // Si l'échec persiste (ex: RLS, carnet supprimé), on laisse en file pour le prochain essai
      console.warn("Resync failed for carnet", entry.carnetId, err);
    }
  }
  return synced;
}