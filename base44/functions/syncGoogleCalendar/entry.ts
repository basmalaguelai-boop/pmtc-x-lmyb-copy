import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const CONNECTOR_ID = '6ac1cefcea2226c190a35cd7';
const CAL_API = 'https://www.googleapis.com/calendar/v3';
const PMTC_MARKER = { privateExtendedProperty: 'pmtc=1' };
const TIME_ZONE = 'Europe/Paris';

function toMinutes(t) {
  if (!t) return null;
  const m = String(t).match(/(\d{1,2}):(\d{2})/);
  return m ? parseInt(m[1]) * 60 + parseInt(m[2]) : null;
}
function durationMinutes(d) {
  const m = String(d || '').match(/(\d+)/);
  return m ? parseInt(m[1]) : 30;
}
function isoLocal(dateStr, minutes) {
  const h = Math.floor(minutes / 60);
  const mi = minutes % 60;
  return `${dateStr}T${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:00`;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'status';

    // Get the current app user's Google Calendar connection (throws if not connected).
    let connection;
    try {
      connection = await base44.asServiceRole.connectors.getCurrentAppUserConnection(CONNECTOR_ID);
    } catch {
      return Response.json({ connected: false, error: 'not_connected' }, { status: 200 });
    }
    const accessToken = connection.accessToken;
    const headers = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };

    // Use the primary calendar directly (the calendar.events scope can't read calendar metadata).
    const calId = 'primary';
    const eventsUrl = `${CAL_API}/calendars/${encodeURIComponent(calId)}/events`;

    // ── STATUS: count existing PMTC events to confirm connection ──
    if (action === 'status') {
      const r = await fetch(`${eventsUrl}?maxResults=1&singleEvents=true&${PMTC_MARKER.privateExtendedProperty}`, { headers });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        return Response.json({ connected: true, error: err.error?.message || 'api_error' }, { status: 502 });
      }
      const data = await r.json();
      return Response.json({ connected: true, calendarId: calId, existingCount: (data.items || []).length });
    }

    // ── SYNC: replace PMTC events in the plan's date range ──
    if (action !== 'sync') {
      return Response.json({ error: 'unknown_action' }, { status: 400 });
    }

    const plan = body.plan;
    if (!plan || !Array.isArray(plan.days)) {
      return Response.json({ error: 'missing_plan' }, { status: 400 });
    }

    // Flatten sessions into a date range.
    const sessions = [];
    for (const day of plan.days) {
      for (const s of (day.sessions || [])) {
        const startMin = toMinutes(s.time);
        if (startMin == null) continue;
        sessions.push({ ...s, date: day.date, startMin, durMin: durationMinutes(s.duration) });
      }
    }
    if (sessions.length === 0) {
      return Response.json({ connected: true, created: 0, deleted: 0, message: 'no_sessions' });
    }

    const dates = sessions.map(s => s.date).sort();
    const timeMin = `${dates[0]}T00:00:00Z`;
    const lastDate = new Date(dates[dates.length - 1] + 'T00:00:00');
    lastDate.setDate(lastDate.getDate() + 1);
    const timeMax = lastDate.toISOString();

    // 1. Delete existing PMTC events in range (idempotent re-sync).
    let deleted = 0;
    let pageToken = null;
    do {
      let listUrl = `${eventsUrl}?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&maxResults=250&${PMTC_MARKER.privateExtendedProperty}`;
      if (pageToken) listUrl += `&pageToken=${encodeURIComponent(pageToken)}`;
      const lr = await fetch(listUrl, { headers });
      if (!lr.ok) {
        const err = await lr.json().catch(() => ({}));
        return Response.json({ connected: true, error: err.error?.message || 'list_failed' }, { status: 502 });
      }
      const ldata = await lr.json();
      for (const ev of (ldata.items || [])) {
        await fetch(`${eventsUrl}/${encodeURIComponent(ev.id)}`, { method: 'DELETE', headers });
        deleted++;
      }
      pageToken = ldata.nextPageToken;
    } while (pageToken);

    // 2. Create fresh events for each session.
    let created = 0;
    let lastError = null;
    for (const s of sessions) {
      const start = isoLocal(s.date, s.startMin);
      const end = isoLocal(s.date, s.startMin + s.durMin);
      const summary = `${s.subject || 'Révision'} — ${s.task || 'Session'}`;
      const descParts = [];
      if (s.objective) descParts.push(`🎯 Objectif : ${s.objective}`);
      if (s.method) descParts.push(`📚 Méthode : ${s.method}`);
      if (s.reason) descParts.push(`💡 ${s.reason}`);
      descParts.push('Synchronisé depuis PMTC Planner.');
      const evBody = {
        summary,
        description: descParts.join('\n\n'),
        start: { dateTime: start, timeZone: TIME_ZONE },
        end: { dateTime: end, timeZone: TIME_ZONE },
        reminders: { useDefault: false, overrides: [
          { method: 'popup', minutes: 10 },
          { method: 'popup', minutes: 0 },
        ] },
        extendedProperties: { private: { pmtc: '1', source: 'pmtc-planner' } },
      };
      const cr = await fetch(eventsUrl, { method: 'POST', headers, body: JSON.stringify(evBody) });
      if (cr.ok) created++;
      else if (!lastError) lastError = (await cr.json().catch(() => ({}))).error?.message || `HTTP ${cr.status}`;
    }

    if (created === 0 && lastError) {
      return Response.json({ connected: true, created: 0, deleted, error: lastError }, { status: 502 });
    }
    return Response.json({ connected: true, created, deleted, calendarId: calId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}