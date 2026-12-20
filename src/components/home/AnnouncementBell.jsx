import { useEffect, useState } from "react";
import { Bell, X, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Boîte de réception des annonces et décisions adressées à l'élève connecté.
// Les annonces programmées n'apparaissent qu'à leur heure d'envoi.
export default function AnnouncementBell() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  async function load() {
    const me = await base44.auth.me().catch(() => null);
    if (!me) return;
    const rows = await base44.entities.StudentNotification.filter(
      { recipient_id: me.id },
      { sort: "-created_date", limit: 30 }
    );
    const list = (rows.items || []).filter((n) => !n.scheduled_for || new Date(n.scheduled_for).getTime() <= Date.now());
    setItems(list);
  }

  useEffect(() => {
    load();
    const timer = setInterval(load, 120000);
    return () => clearInterval(timer);
  }, []);

  const unread = items.filter((n) => !n.read_at);

  async function markRead(item) {
    if (item.read_at) return;
    await base44.entities.StudentNotification.update(item.id, { read_at: new Date().toISOString() });
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n)));
  }

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div className="w-80 max-h-96 overflow-y-auto rounded-2xl bg-white border border-pink-100 shadow-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="font-heading font-bold text-sm text-pink-950">Notifications</p>
            <button onClick={() => setOpen(false)} className="text-pink-900/40 hover:text-pink-900">
              <X className="w-4 h-4" />
            </button>
          </div>
          <ul className="space-y-2">
            {items.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl border p-2.5 ${n.read_at ? "border-pink-50 bg-white" : "border-violet-100 bg-violet-50/50"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold text-pink-950">{n.title}</p>
                  {!n.read_at && (
                    <button onClick={() => markRead(n)} className="text-emerald-600 shrink-0" title="Marquer comme lu">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-pink-900/70 mt-0.5 whitespace-pre-wrap">{n.body}</p>
                <p className="text-[9px] text-pink-900/30 mt-1">
                  {new Date(n.created_date).toLocaleDateString("fr-FR")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative w-11 h-11 rounded-full bg-violet-500 text-white shadow-lg flex items-center justify-center hover:bg-violet-600 transition"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread.length}
          </span>
        )}
      </button>
    </div>
  );
}