import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  checkSession,
  getSettings,
  lockState,
  openSession,
  requireAdmin,
  sha256,
  verifyPin,
} from '../../shared/moderationCore.ts';

// Accès à l'espace de modération : PIN à 6 chiffres vérifié côté serveur,
// session à durée limitée, limitation des tentatives et changement de PIN.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireAdmin(base44);
    if (!user) {
      return Response.json(
        { ok: false, code: 'forbidden', message: 'Accès réservé aux administrateurs.' },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'status';
    const settings = await getSettings(base44);
    const lock = lockState(settings);

    if (action === 'status') {
      const sessionValid = await checkSession(settings, body.token);
      return Response.json({
        ok: true,
        session_valid: sessionValid,
        pin_is_default: await verifyPin(settings, '676767'),
        attempts_left: lock.locked ? 0 : Math.max(0, 5 - (settings.failed_attempts || 0)),
        locked: lock.locked,
        locked_until: lock.locked_until,
        minutes: lock.minutes,
        pin_updated_at: settings.pin_updated_at || null,
        admin: { email: user.email, name: user.full_name || user.email },
      });
    }

    if (action === 'unlock') {
      if (lock.locked) {
        return Response.json({
          ok: false,
          code: 'locked',
          message: `Trop de tentatives. Réessaie dans ${lock.minutes} min.`,
          locked: true,
          locked_until: lock.locked_until,
          minutes: lock.minutes,
          attempts_left: 0,
        });
      }
      if (!(await verifyPin(settings, body.pin))) {
        const attempts = (settings.failed_attempts || 0) + 1;
        const patch = { failed_attempts: attempts, updated_by: user.email };
        const willLock = attempts >= 5;
        if (willLock) {
          patch.failed_attempts = 0;
          patch.locked_until = new Date(Date.now() + 15 * 60000).toISOString();
        }
        await base44.asServiceRole.entities.ModerationSetting.update(settings.id, patch);
        return Response.json({
          ok: false,
          code: willLock ? 'locked' : 'invalid_pin',
          message: willLock
            ? 'Cinq tentatives incorrectes : espace verrouillé 15 minutes.'
            : 'PIN incorrect.',
          attempts_left: willLock ? 0 : 5 - attempts,
          locked: willLock,
          locked_until: patch.locked_until || null,
          minutes: willLock ? 15 : 0,
        });
      }
      const session = await openSession(base44, user, settings);
      return Response.json({ ok: true, ...session });
    }

    if (action === 'lock') {
      await base44.asServiceRole.entities.ModerationSetting.update(settings.id, {
        session_token_hash: '',
        session_expires: '',
      });
      return Response.json({ ok: true });
    }

    if (action === 'change_pin') {
      if (!(await checkSession(settings, body.token))) {
        return Response.json(
          { ok: false, code: 'no_session', message: 'Session expirée, reconnecte-toi.' },
          { status: 401 }
        );
      }
      if (!(await verifyPin(settings, body.current_pin))) {
        return Response.json({ ok: false, code: 'invalid_pin', message: 'PIN actuel incorrect.' });
      }
      if (!/^\d{6}$/.test(String(body.new_pin || ''))) {
        return Response.json({
          ok: false,
          code: 'bad_pin',
          message: 'Le nouveau PIN doit contenir exactement 6 chiffres.',
        });
      }
      const salt = crypto.randomUUID();
      await base44.asServiceRole.entities.ModerationSetting.update(settings.id, {
        pin_salt: salt,
        pin_hash: await sha256(`${body.new_pin}:${salt}`),
        pin_updated_at: new Date().toISOString(),
        updated_by: user.email,
        session_token_hash: '',
        session_expires: '',
      });
      return Response.json({ ok: true, session_closed: true });
    }

    return Response.json({ ok: false, message: 'Action inconnue.' }, { status: 400 });
  } catch (error) {
    return Response.json({ ok: false, message: error.message }, { status: 500 });
  }
}