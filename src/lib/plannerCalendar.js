// Helpers de calendrier du planning intelligent : dates locales (sans décalage UTC),
// vacances confirmées, examens, progression hebdomadaire et stratégie par classe.

export const DAY_NAMES = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
export const DAY_SHORT = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
export const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromDateStr(s) {
  if (!s) return null;
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysStr(dateStr, n) {
  const d = fromDateStr(dateStr);
  if (!d) return dateStr;
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

// Nombre de jours de a vers b (b - a)
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((fromDateStr(b) - fromDateStr(a)) / 86400000);
}

export const todayStr = () => toDateStr(new Date());

export function parseHM(t) {
  if (!t) return null;
  const m = String(t).match(/(\d{1,2})\s*[:hH]\s*(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function fmtHM(mins) {
  const m = Math.max(0, Math.round(mins));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function formatDayLabel(dateStr) {
  const d = fromDateStr(dateStr);
  if (!d) return "";
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

export function formatLongDate(dateStr) {
  const d = fromDateStr(dateStr);
  if (!d) return "";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// Lundi de la semaine contenant dateStr
export function getMondayStr(dateStr) {
  const d = fromDateStr(dateStr);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return toDateStr(d);
}

// Grille mensuelle (42 cases, commence un lundi)
export function monthGrid(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, monthIndex, 1 - offset);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ date: toDateStr(d), inMonth: d.getMonth() === monthIndex, day: d.getDate() });
  }
  return cells;
}

// ── Vacances scolaires ────────────────────────────────────────────────
// Une entrée est prise en compte dès qu'elle n'est pas explicitement "à confirmer".
export function isConfirmedHoliday(h) {
  return !!h && h.confirmed !== false && !!h.from && !!h.to;
}

export function holidayFor(dateStr, holidays = []) {
  if (!dateStr) return null;
  return (holidays || []).find((h) => isConfirmedHoliday(h) && dateStr >= h.from && dateStr <= h.to) || null;
}

export function holidayStatus(today, holidays = []) {
  const active = holidayFor(today, holidays);
  const upcoming = (holidays || [])
    .filter((h) => isConfirmedHoliday(h) && h.from > today)
    .sort((a, b) => a.from.localeCompare(b.from))[0] || null;
  return {
    active,
    daysRemaining: active ? Math.max(1, (daysBetween(today, active.to) ?? 0) + 1) : 0,
    next: upcoming,
    daysToNext: upcoming ? daysBetween(today, upcoming.from) : null,
    unconfirmed: (holidays || []).filter((h) => h && h.confirmed === false).length,
  };
}

export function academicMode(dateStr, holidays = []) {
  return holidayFor(dateStr, holidays) ? "holiday" : "school";
}

// ── Examens ───────────────────────────────────────────────────────────
export function nextExam(exams = [], today = todayStr()) {
  const list = (exams || [])
    .filter((e) => e && e.date && e.date >= today && e.confirmed !== false)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) return null;
  return { ...list[0], days: daysBetween(today, list[0].date) };
}

// ── Intelligence par niveau ───────────────────────────────────────────
export function gradeStrategy(level) {
  const l = String(level || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (l.includes("terminale") || /\btle\b/.test(l)) {
    return {
      key: "terminale",
      label: "Terminale",
      exam: "Baccalauréat",
      focus: [
        "Préparation du baccalauréat (écrit et oral)",
        "Spécialités de Terminale",
        "Philosophie",
        "Grand Oral",
        "Bacs blancs et sujets en temps limité",
        "Annales et sujets type bac",
        "Parcoursup et candidatures (France ou international) si applicable",
        "Options suivies (Maths expertes, etc.)",
        "Révision cumulative des chapitres déjà étudiés",
      ],
    };
  }
  if (l.includes("premiere") || l.includes("1ere") || l.includes("1ère")) {
    return {
      key: "premiere",
      label: "Première",
      exam: "Épreuves de français (EAF)",
      focus: [
        "Préparation du baccalauréat de français (écrit et oral)",
        "Entraînement à l'oral : lecture expressive et question de grammaire",
        "Spécialités de Première",
        "Épreuves anticipées de mathématiques si la spécialité est suivie",
        "Contrôle continu : consolidation régulière",
      ],
    };
  }
  if (l.includes("seconde") || l.includes("2nde")) {
    return {
      key: "seconde",
      label: "Seconde",
      exam: null,
      focus: [
        "Acquisition des fondamentaux de Seconde",
        "Consolidation régulière (méthodes, calcul, rédaction)",
        "Préparation de l'orientation et du choix des spécialités",
        "Test de positionnement et attendus de Première",
      ],
    };
  }
  if (l.includes("3eme") || l.includes("3e")) {
    return {
      key: "troisieme",
      label: "Troisième",
      exam: "Brevet",
      focus: [
        "Préparation du Brevet (écrit et oral)",
        "Préparation de l'oral du Brevet",
        "Révision cumulative de tout le cycle 4",
        "Entraînement sur sujets d'annales du Brevet",
      ],
    };
  }
  if (l.includes("6eme") || l.includes("5eme") || l.includes("4eme") || l.includes("6e") || l.includes("5e") || l.includes("4e")) {
    return {
      key: "college",
      label: level || "Collège",
      exam: null,
      focus: ["Consolidation des fondamentaux", "Révisions régulières et actives", "Méthodes de mémorisation"],
    };
  }
  return {
    key: "generic",
    label: level || "",
    exam: null,
    focus: ["Consolider les bases", "Révisions régulières et actives", "Entraînement par exercices"],
  };
}

// ── Plan ──────────────────────────────────────────────────────────────
export function sessionDuration(s) {
  const n = Number(s?.duration_minutes);
  if (Number.isFinite(n) && n > 0) return n;
  const m = String(s?.duration || "").match(/(\d+)/);
  return m ? Number(m[1]) : 30;
}

export function planDay(plan, dateStr) {
  return (plan?.days || []).find((d) => d.date === dateStr) || null;
}

// Garantit un identifiant stable et une durée numérique pour chaque session
// (les plans créés avant cette version n'en avaient pas).
export function ensureSessionIds(plan) {
  if (!plan?.days) return plan;
  return {
    ...plan,
    days: plan.days.map((d) => ({
      ...d,
      sessions: (d.sessions || []).map((s, i) => ({
        ...s,
        id: s.id || `${d.date}__${i}`,
        duration_minutes: s.duration_minutes || sessionDuration(s),
      })),
    })),
  };
}

export function daySessions(plan, dateStr) {
  return planDay(plan, dateStr)?.sessions || [];
}

export function dayWorkloadMinutes(plan, dateStr) {
  return daySessions(plan, dateStr).reduce((acc, s) => acc + sessionDuration(s), 0);
}

export function weekProgress(plan, mondayStr) {
  const end = addDaysStr(mondayStr, 6);
  let total = 0;
  let done = 0;
  (plan?.days || []).forEach((d) => {
    if (d.date >= mondayStr && d.date <= end) {
      (d.sessions || []).forEach((s) => {
        total++;
        if (s.completed) done++;
      });
    }
  });
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

// Chapitres à retravailler : révision due ou maîtrise fragile.
export function chaptersNeedingAttention(chapters = [], today = todayStr(), limit = 4) {
  const rank = { non_vu: 3, fragile: 2, en_cours: 1, solide: 0, maitrise: 0 };
  return [...(chapters || [])]
    .filter((c) => c && (c.mastery_level === "fragile" || c.mastery_level === "non_vu" || (c.next_revision && c.next_revision <= today)))
    .sort((a, b) => {
      const ra = rank[a.mastery_level] ?? 0;
      const rb = rank[b.mastery_level] ?? 0;
      if (ra !== rb) return rb - ra;
      return String(a.next_revision || "").localeCompare(String(b.next_revision || ""));
    })
    .slice(0, limit);
}