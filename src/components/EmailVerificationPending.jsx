// État d'attente de vérification e-mail — bloqué tant que email_verified est false.
import { motion } from "framer-motion";
import { MailCheck, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function EmailVerificationPending({ email }) {
  const { logout } = useAuth();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-6 overflow-y-auto"
      style={{ background: "#F4D068" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md text-center py-8"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center"
        >
          <MailCheck className="w-8 h-8 text-violet-500" />
        </motion.div>

        <div className="bg-white shadow-2xl p-8" style={{ borderRadius: 20 }}>
          <h1 className="font-heading font-bold text-xl text-slate-800 mb-2">
            Vérifie ton e-mail
          </h1>
          <p className="text-sm font-body text-slate-500 leading-relaxed mb-6">
            Un e-mail de vérification a été envoyé sur ton adresse{" "}
            {email ? (
              <strong className="text-violet-600">{email}</strong>
            ) : (
              <strong className="text-violet-600">@mylfigp.org</strong>
            )}.{" "}
            Clique sur le lien dans ton mail pour débloquer ton accès !
          </p>
          <button
            onClick={() => logout(true)}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-bold text-sm text-violet-700 bg-violet-50 border-2 border-violet-200 transition hover:bg-violet-100 active:scale-95"
          >
            <LogOut className="w-4 h-4" /> Se déconnecter
          </button>
        </div>
      </motion.div>
    </div>
  );
}