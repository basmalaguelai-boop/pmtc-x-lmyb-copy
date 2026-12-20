// carnetStorage.js — Persistance des carnets de lecture en BDD (entity Carnet) avec cache localStorage.
// Toutes les opérations sont async. RLS côté serveur garantit que chaque utilisateur n'accède
// qu'à ses propres carnets (created_by_id === user.id). En cas d'échec réseau, fallback localStorage.

import { base44 } from "@/api/base44Client";
import { LAYOUTS, CARNET_THEMES } from "@/components/oeuvres/carnet/CarnetThemes";
import { enqueuePendingSave, resyncPendingCarnets, isOnline } from "@/lib/offlineQueue";

const PAGE_COUNT = 6;

const LIST_KEY = (bookId) => `carnet_list_${bookId || "default"}`;
const DATA_KEY = (bookId, carnetId) => `carnet_data_${bookId || "default"}_${carnetId}`;
const OLD_KEY = (bookId) => `carnet_${bookId || "default"}`;

function cloneLayouts(style) {
  return Array.from({ length: PAGE_COUNT }, (_, i) =>
    JSON.parse(JSON.stringify(LAYOUTS[style]?.[i] || []))
  );
}

export function initDefaultPages(book) {
  return [
    { titre: book?.title || "", auteur: book?.author || "", annee: String(book?.year || ""), siecle: "", edition: "", eleve: "", note: 0 },
    { resume: book?.summary?.slice(0, 300) || "", events: Array(7).fill(""), eventsView: "list", lineStyle: "feutre" },
    { personnages: Array(4).fill(null).map(() => ({ nom: "", role: "", desc: "" })) },
    { axes: Array(3).fill(null).map(() => ({ axe: "", idee: "", exemple: "" })) },
    { citations: Array(3).fill(null).map(() => ({ citation: "", page: "", analyse: "" })) },
    { moment: "", emotions: "", critique: "", noteFinale: 0 },
  ];
}

export function initCarnetData(book) {
  return {
    pages: initDefaultPages(book),
    themeId: null,
    stickersList: Array(PAGE_COUNT).fill(null).map(() => []),
    blockLayouts: cloneLayouts(CARNET_THEMES[0].layoutStyle),
    customFont: null,
    customTitleFont: null,
  };
}

// Migration des carnets localStorage vers la BDD (une seule fois)
async function migrateLocalCarnets(bookId) {
  try {
    const dbCarnets = await base44.entities.Carnet.filter({ book_id: bookId || "default" });
    if (dbCarnets.length > 0) return; // déjà migré

    const localList = JSON.parse(localStorage.getItem(LIST_KEY(bookId)) || "[]");
    if (localList.length > 0) {
      for (const c of localList) {
        const localData = localStorage.getItem(DATA_KEY(bookId, c.id));
        if (localData) {
          await base44.entities.Carnet.create({
            book_id: bookId || "default",
            name: c.name || "Mon Carnet",
            data: JSON.parse(localData),
          });
        }
      }
    } else {
      // Ancien format single-carnet
      const oldData = localStorage.getItem(OLD_KEY(bookId));
      if (oldData) {
        await base44.entities.Carnet.create({
          book_id: bookId || "default",
          name: "Mon Carnet",
          data: JSON.parse(oldData),
        });
        localStorage.removeItem(OLD_KEY(bookId));
      }
    }
  } catch (err) {
    console.error("Migration error", err);
  }
}

// Liste tous les carnets d'une œuvre depuis la BDD (RLS filtre par user côté serveur)
export async function listCarnets(bookId) {
  try {
    await migrateLocalCarnets(bookId);
    const carnets = await base44.entities.Carnet.filter({ book_id: bookId || "default" }, "created_date", 50);
    const list = carnets.map(c => ({ id: c.id, name: c.name, createdAt: c.created_date }));
    try { localStorage.setItem(LIST_KEY(bookId), JSON.stringify(list)); } catch {}
    return list;
  } catch (err) {
    // Fallback localStorage
    try {
      const list = JSON.parse(localStorage.getItem(LIST_KEY(bookId)) || "[]");
      return list.length > 0 ? list : [];
    } catch {
      return [];
    }
  }
}

// Charge un carnet depuis la BDD (RLS valide l'appartenance côté serveur)
export async function loadCarnet(bookId, carnetId) {
  if (!carnetId) return null;
  try {
    const carnet = await base44.entities.Carnet.get(carnetId);
    if (carnet?.data) {
      try { localStorage.setItem(DATA_KEY(bookId, carnetId), JSON.stringify(carnet.data)); } catch {}
      return carnet.data;
    }
    return null;
  } catch (err) {
    // Fallback localStorage
    try {
      const data = localStorage.getItem(DATA_KEY(bookId, carnetId));
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }
}

// Sauvegarde en BDD + cache localStorage. RLS garantit que seul le propriétaire peut modifier.
// En cas de coupure réseau, la donnée est mise en file d'attente locale (offline fallback)
// et sera resynchronisée automatiquement dès le retour de la connexion.
export async function saveCarnet(bookId, carnetId, data) {
  // Cache local immédiat — garantit qu'aucune modification n'est perdue
  try { localStorage.setItem(DATA_KEY(bookId, carnetId), JSON.stringify(data)); } catch {}

  // Si hors-ligne, on met en file et on lève pas d'erreur — resync auto au retour réseau
  if (!isOnline()) {
    enqueuePendingSave(bookId, carnetId, data);
    return carnetId;
  }

  try {
    await base44.entities.Carnet.update(carnetId, { data });
    return carnetId;
  } catch (err) {
    // Échec réseau (micro-coupure) — on préserve la donnée en file locale
    enqueuePendingSave(bookId, carnetId, data);
    throw err;
  }
}

// Resynchronise les carnets en attente (appelé au montage + sur l'événement online)
export async function syncPendingCarnets() {
  return resyncPendingCarnets();
}

// Crée un nouveau carnet en BDD
export async function createCarnet(bookId, name) {
  try {
    const carnet = await base44.entities.Carnet.create({
      book_id: bookId || "default",
      name: name || "Nouveau Carnet",
      data: initCarnetData(),
    });
    return carnet.id;
  } catch (err) {
    console.error("Create carnet error", err);
    throw err;
  }
}

// Supprime un carnet en BDD (RLS garantit que seul le propriétaire peut supprimer)
export async function deleteCarnet(bookId, carnetId) {
  // Nettoyage du cache local
  try {
    localStorage.removeItem(DATA_KEY(bookId, carnetId));
    const list = JSON.parse(localStorage.getItem(LIST_KEY(bookId)) || "[]");
    localStorage.setItem(LIST_KEY(bookId), JSON.stringify(list.filter((c) => c.id !== carnetId)));
  } catch {}

  await base44.entities.Carnet.delete(carnetId);
  return true;
}

// Ajoute un sticker citation à un carnet existant (charge → modifie → sauve)
export async function addCitationToCarnet(bookId, carnetId, citation, pageIndex, book) {
  let data = await loadCarnet(bookId, carnetId);
  if (!data) {
    data = initCarnetData(book);
  }
  if (!data.stickersList) data.stickersList = Array(PAGE_COUNT).fill(null).map(() => []);
  while (data.stickersList.length <= pageIndex) data.stickersList.push([]);

  const sticker = {
    isCitation: true,
    citation: {
      text: citation.text || "",
      page: citation.page || "",
      bookTitle: citation.bookTitle || "",
      author: citation.author || "",
      analysis: "",
      color: citation.color || "#7C3AED",
    },
    x: 30 + Math.random() * 180,
    y: 40 + Math.random() * 180,
    size: 260,
    rotation: 0,
  };
  data.stickersList[pageIndex].push(sticker);

  await saveCarnet(bookId, carnetId, data);
  return true;
}