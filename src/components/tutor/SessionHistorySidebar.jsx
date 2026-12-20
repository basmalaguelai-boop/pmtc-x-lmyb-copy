import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, Loader2, MessageSquare, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

export default function SessionHistorySidebar({ currentSessionId, onSelectSession, onClose }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.TutorSession.list("-updated_date", 30)
      .then((res) => setSessions(res || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="absolute inset-y-0 right-0 w-80 bg-white shadow-2xl z-50 flex flex-col border-l border-violet-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600">
          <p className="font-heading font-bold text-white text-sm">📚 Mes sessions</p>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
            </div>
          )}
          {!loading && sessions.length === 0 && (
            <p className="text-center text-slate-400 text-sm font-body py-8">Aucune session sauvegardée</p>
          )}
          {sessions.map((s) => {
            const isActive = s.id === currentSessionId;
            const msgCount = s.messages?.length || 0;
            const timeAgo = formatDistanceToNow(new Date(s.updated_date || s.created_date), {
              addSuffix: true,
              locale: fr,
            });
            return (
              <button
                key={s.id}
                onClick={() => onSelectSession(s)}
                className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                  isActive
                    ? "border-violet-400 bg-violet-50"
                    : "border-slate-100 bg-slate-50 hover:border-violet-200 hover:bg-violet-50/50"
                }`}
              >
                <p className="font-semibold text-sm text-slate-700 font-heading truncate">
                  {s.title || "Session sans titre"}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-slate-400 font-body">
                    <MessageSquare className="w-3 h-3" />
                    {msgCount} messages
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-400 font-body">
                    <Clock className="w-3 h-3" />
                    {timeAgo}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}