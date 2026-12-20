// Socle commun de l'espace de modération : PIN haché, session serveur,
// vérification du rôle admin et lecture paginée des entités.

const DEFAULT_PIN = "676767";
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;
const SESSION_HOURS = 8;

export async function sha256(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function getSettings(base44) {
  const rows = await base44.asServiceRole.entities.ModerationSetting.list("-created_date", 5);
  if (rows && rows.length) return rows[0];
  const salt = crypto.randomUUID();
  return await base44.asServiceRole.entities.ModerationSetting.create({
    pin_salt: salt,
    pin_hash: await sha256(`${DEFAULT_PIN}:${salt}`),
    failed_attempts: 0,
    pin_updated_at: new Date().toISOString(),
  });
}

export async function requireAdmin(base44) {
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user || user.role !== "admin") return null;
  return user;
}

export function lockState(settings) {
  const until = settings?.locked_until ? new Date(settings.locked_until) : null;
  if (until && until.getTime() > Date.now()) {
    return {
      locked: true,
      locked_until: settings.locked_until,
      minutes: Math.max(1, Math.ceil((until.getTime() - Date.now()) / 60000)),
    };
  }
  return { locked: false, locked_until: null, minutes: 0 };
}

export async function verifyPin(settings, pin) {
  if (!/^\d{6}$/.test(String(pin || ""))) return false;
  return (await sha256(`${pin}:${settings.pin_salt}`)) === settings.pin_hash;
}

export async function openSession(base44, user, settings) {
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);
  await base44.asServiceRole.entities.ModerationSetting.update(settings.id, {
    session_token_hash: await sha256(token),
    session_expires: expires.toISOString(),
    failed_attempts: 0,
    locked_until: "",
    updated_by: user.email,
  });
  return { token, expires: expires.toISOString() };
}

export async function checkSession(settings, token) {
  if (!token || !settings?.session_token_hash || !settings?.session_expires) return false;
  if (new Date(settings.session_expires).getTime() < Date.now()) return false;
  return (await sha256(token)) === settings.session_token_hash;
}

// Lecture paginée bornée : les statistiques restent agrégées et maîtrisées.
export async function fetchAll(entity, query = {}, max = 3000) {
  let items = [];
  let cursor = null;
  while (items.length < max) {
    const page = await entity.filter(query, {
      sort: "-created_date",
      limit: 200,
      ...(cursor ? { cursor } : {}),
    });
    const batch = (page && page.items) || [];
    items = items.concat(batch);
    cursor = page && page.next_cursor;
    if (!batch.length || !cursor) break;
  }
  return items;
}