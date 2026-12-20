import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const TOKEN_KEY = "pmtc_moderation_token";

// Session de modération : le jeton est délivré par le serveur après vérification
// du PIN, puis exigé pour chaque lecture de statistiques ou action sensible.
export default function useModeration() {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || "";
    } catch {
      return "";
    }
  });
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [lockInfo, setLockInfo] = useState({ locked: false, minutes: 0 });
  const [pinIsDefault, setPinIsDefault] = useState(false);
  const [pinUpdatedAt, setPinUpdatedAt] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    base44.functions
      .invoke("moderationAuth", { action: "status", token })
      .then((res) => {
        if (cancelled) return;
        const d = res.data || {};
        setAdmin(d.admin || null);
        setAttemptsLeft(d.attempts_left ?? 5);
        setLockInfo({ locked: !!d.locked, minutes: d.minutes || 0 });
        setPinIsDefault(!!d.pin_is_default);
        setPinUpdatedAt(d.pin_updated_at || null);
        setUnlocked(!!d.session_valid);
        if (d.code === "forbidden") setError(d.message || "Accès refusé.");
      })
      .catch((e) => {
        if (!cancelled) setError(e?.response?.data?.message || "Impossible de contacter le serveur.");
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unlock = useCallback(async (pin) => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("moderationAuth", { action: "unlock", pin });
      const d = res.data || {};
      if (d.ok) {
        setToken(d.token);
        try {
          sessionStorage.setItem(TOKEN_KEY, d.token);
        } catch {
          /* stockage indisponible */
        }
        setUnlocked(true);
        setAttemptsLeft(5);
        setLockInfo({ locked: false, minutes: 0 });
        return { ok: true };
      }
      setAttemptsLeft(d.attempts_left ?? 0);
      if (d.locked) setLockInfo({ locked: true, minutes: d.minutes || 15 });
      setError(d.message || "PIN incorrect.");
      return { ok: false, message: d.message };
    } catch (e) {
      const message = e?.response?.data?.message || "Erreur de vérification.";
      setError(message);
      return { ok: false, message };
    } finally {
      setBusy(false);
    }
  }, []);

  const closeLocalSession = useCallback(() => {
    setToken("");
    setUnlocked(false);
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const lock = useCallback(async () => {
    try {
      await base44.functions.invoke("moderationAuth", { action: "lock", token });
    } catch {
      /* la session locale est fermée dans tous les cas */
    }
    closeLocalSession();
  }, [token, closeLocalSession]);

  const changePin = useCallback(
    async (currentPin, newPin) => {
      let d = {};
      try {
        const res = await base44.functions.invoke("moderationAuth", {
          action: "change_pin",
          token,
          current_pin: currentPin,
          new_pin: newPin,
        });
        d = res.data || {};
      } catch (e) {
        const data = e?.response?.data || {};
        const status = e?.response?.status;
        // Réponse perdue ou session close : le serveur a pu changer le PIN
        // ET fermer la session. On ne garde jamais un jeton devenu invalide.
        if (!e?.response || status === 401 || data.code === "no_session") {
          closeLocalSession();
        }
        return {
          ok: false,
          code: data.code || (e?.response ? "http_error" : "unknown_state"),
          message:
            data.message ||
            "Réponse du serveur incertaine. Reconnecte-toi pour vérifier ton PIN.",
        };
      }
      if (d.ok) {
        setPinIsDefault(false);
        setPinUpdatedAt(new Date().toISOString());
        closeLocalSession();
      }
      return d;
    },
    [token, closeLocalSession]
  );

  const call = useCallback(
    async (action, payload = {}) => {
      let d = {};
      try {
        const res = await base44.functions.invoke("moderationAdmin", {
          action,
          token,
          ...payload,
        });
        d = res.data || {};
      } catch (e) {
        const data = e?.response?.data || {};
        const status = e?.response?.status;
        // R3 : seule une session réellement close ferme la session locale.
        // Une panne réseau ordinaire ne prouve rien sur l'état du serveur.
        if (status === 401 || data.code === "no_session") {
          closeLocalSession();
          return {
            ok: false,
            code: "no_session",
            message: data.message || "Session de modération expirée.",
          };
        }
        return {
          ok: false,
          code: data.code || (e?.response ? "http_error" : "unknown_state"),
          message: data.message || "Connexion au serveur interrompue.",
        };
      }
      if (d.code === "no_session") closeLocalSession();
      return d;
    },
    [token, closeLocalSession]
  );

  return {
    ready,
    admin,
    unlocked,
    token,
    attemptsLeft,
    lockInfo,
    pinIsDefault,
    pinUpdatedAt,
    error,
    busy,
    unlock,
    lock,
    changePin,
    call,
  };
}