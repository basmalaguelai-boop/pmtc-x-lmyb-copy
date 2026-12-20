// Domain rejection screen — shown when a non-@mylfigp.org email tries to connect.
import { motion } from "framer-motion";
import { ShieldX, LogOut, Mail } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function DomainRejection({ email }) {
  const { logout } = useAuth();

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6" style={{ background: "linear-gradient(160deg, #fef2f2, #fff5f0, #faf5ff)" }}>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md text-center">
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-6xl mb-5">🛡️</motion.div>
        <div className="rounded-3xl bg-white shadow-xl border-2 border-rose-100 p-8">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
            <ShieldX className="w-7 h-7 text-rose-400" />
          </div>
          <h1 className="font-heading font-bold text-xl text-slate-800 mb-2">Accès réservé au LFIGP</h1>
          <p className="text-sm font-body text-slate-500 leading-relaxed mb-4">
            Cette application est exclusivement réservée aux élèves du Lycée Français International Georges Pompidou de Dubaï.
            <br /><br />
            Seuls les comptes <strong className="text-violet-600">@mylfigp.org</strong> sont autorisés à se connecter.
          </p>
          {email && (
            <div className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 border border-rose-100 text-xs font-body text-rose-500 mb-5">
              <Mail className="w-3.5 h-3.5" /> {email} — domaine non autorisé
            </div>
          )}
          <button onClick={() => logout(true)} className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
            <LogOut className="w-4 h-4" /> Changer de compte Google
          </button>
        </div>
      </motion.div>
    </div>
  );
}