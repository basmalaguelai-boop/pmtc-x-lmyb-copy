// GoogleCalendarSync — lets each student connect their own Google Calendar and
// sync the current AI plan so sessions show up as phone notifications.
// After OAuth completes, we auto-sync immediately so events appear without an
// extra manual step.
import { useEffect, useState, useRef } from "react";
import { CalendarPlus, Loader2, Check, RefreshCw, Unlink } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useLanguage } from "@/lib/LanguageContext";

const CONNECTOR_ID = "6ac1cefcea2226c190a35cd7";

export default function GoogleCalendarSync({ plan }) {
  const { t } = useLanguage();
  const [connected, setConnected] = useState(null); // null = unknown, true/false once checked
  const [busy, setBusy] = useState(false); // checking or syncing
  const [lastSync, setLastSync] = useState(null);
  const [justConnected, setJustConnected] = useState(false);
  const popupRef = useRef(null);

  // Reusable: call the backend. action = "status" | "sync".
  async function callBackend(action, payload = {}) {
    try {
      const res = await base44.functions.invoke("syncGoogleCalendar", { action, ...payload });
      return res.data;
    } catch {
      return null;
    }
  }

  async function checkStatus() {
    const data = await callBackend("status");
    setConnected(!!data?.connected);
    return !!data?.connected;
  }

  async function syncPlan() {
    if (!plan?.days) {
      toast.error(t("pl.gcalFirstGenerate"));
      return false;
    }
    setBusy(true);
    const data = await callBackend("sync", { plan });
    setBusy(false);
    if (!data) {
      toast.error(t("pl.gcalSyncFailed"));
      return false;
    }
    if (data.connected === false) {
      setConnected(false);
      toast.info(t("pl.gcalConnectFirst"));
      return false;
    }
    setConnected(true);
    setLastSync({ created: data.created, deleted: data.deleted });
    toast.success(t("pl.gcalSynced", { n: data.created }));
    return true;
  }

  // Initial connection check on mount.
  useEffect(() => {
    checkStatus();
  }, []);

  async function handleConnect() {
    try {
      const url = await base44.connectors.connectAppUser(CONNECTOR_ID);
      const popup = window.open(url, "_blank");
      popupRef.current = popup;
      // Poll for popup close, then verify connection + auto-sync.
      const timer = setInterval(async () => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          setBusy(true);
          const isConn = await checkStatus();
          setBusy(false);
          if (isConn) {
            setJustConnected(true);
            toast.success(t("pl.gcalConnectedSyncing"));
            await syncPlan();
          } else {
            toast.error(t("pl.gcalNotDetected"));
          }
        }
      }, 600);
    } catch {
      toast.error(t("pl.gcalConnectFailed"));
    }
  }

  async function handleDisconnect() {
    try {
      await base44.connectors.disconnectAppUser(CONNECTOR_ID);
      setConnected(false);
      setLastSync(null);
      setJustConnected(false);
      toast.success(t("pl.gcalDisconnected"));
    } catch {
      toast.error(t("pl.gcalDisconnectFailed"));
    }
  }

  const showSpinner = busy || connected === null;

  return (
    <div className="mb-4 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 border-2 border-sky-200 p-4 flex items-center gap-3 flex-wrap">
      <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md shrink-0">
        <CalendarPlus className="w-5 h-5 text-sky-600" />
      </motion.div>
      <div className="flex-1 min-w-0">
        <p className="font-heading font-bold text-sky-900 text-sm flex items-center gap-1.5">
          {t("pl.gcalTitle")}
          {connected && <Check className="w-4 h-4 text-emerald-600" />}
        </p>
        <p className="text-xs text-sky-700 font-body">
          {showSpinner && connected === null
            ? t("pl.gcalChecking")
            : connected
              ? lastSync
                ? t("pl.gcalSent", { n: lastSync.created })
                : justConnected
                  ? t("pl.gcalConnectedSyncingNow")
                  : t("pl.gcalConnectedReady")
              : t("pl.gcalConnectHint")}
        </p>
      </div>
      {connected ? (
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={syncPlan}
            disabled={busy}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition shadow-sm disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {busy ? t("pl.gcalSync") : t("pl.gcalSyncBtn")}
          </button>
          <button
            onClick={handleDisconnect}
            className="p-2 rounded-xl bg-white hover:bg-red-50 text-red-500 border border-sky-200 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            aria-label={t("pl.gcalDisconnect")}
            title={t("pl.gcalDisconnectShort")}
          >
            <Unlink className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          disabled={showSpinner}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition shadow-sm disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {showSpinner ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CalendarPlus className="w-3.5 h-3.5" />}
          {showSpinner ? t("pl.gcalVerifying") : t("pl.gcalConnect")}
        </button>
      )}
    </div>
  );
}