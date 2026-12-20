// Écran de pré-accueil + authentification in-page (e-mail / mot de passe, OTP).
// Aucune redirection : le formulaire apparaît sur place dans la carte blanche.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogIn, UserPlus, GraduationCap, ShieldAlert, ArrowLeft, Loader2, MailCheck, RefreshCw, Clock,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { appParams } from "@/lib/app-params";

const LOGO_URL = "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/418198b4e_logo.png";
const DOMAIN = "@mylfigp.org";
const DOMAIN_MSG =
  "Oups ! Seules les adresses en @mylfigp.org sont autorisées à accéder à cette application. Merci d'utiliser votre e-mail élève.";

// Le contexte d'auth lit appParams.token (figé au chargement) ; on le rafraîchit
// depuis le stockage après login in-page pour éviter un reload.
function refreshAppToken() {
  try {
    const t = window.localStorage.getItem("base44_access_token");
    if (t) appParams.token = t;
  } catch { /* noop */ }
}

export default function LandingAuthPage({ onStartDemo, initialMode }) {
  const { checkAppState } = useAuth();

  async function completeAuth() {
    refreshAppToken();
    await checkAppState();
  }
  const [mode, setMode] = useState(initialMode || "menu"); // menu | login | signup | verify
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const domainValid = email.trim().toLowerCase().endsWith(DOMAIN);
  const showDomainError = email.trim().length > 0 && !domainValid;

  function goMenu() {
    setMode("menu");
    setError(null);
    setInfo(null);
    setOtp("");
  }

  async function submitLogin(e) {
    e?.preventDefault();
    setError(null);
    if (!domainValid) { setError(DOMAIN_MSG); return; }
    if (password.length < 1) { setError("Saisis ton mot de passe."); return; }
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      await completeAuth(); // rafraîchit le contexte → dashboard
    } catch (err) {
      setError(err?.message || "Connexion échouée. Vérifie tes identifiants.");
    } finally {
      setLoading(false);
    }
  }

  async function submitSignup(e) {
    e?.preventDefault();
    setError(null);
    if (!domainValid) { setError(DOMAIN_MSG); return; }
    if (password.length < 6) { setError("Choisis un mot de passe de 6 caractères minimum."); return; }
    setLoading(true);
    try {
      await base44.auth.register({ email: email.trim(), password });
      setInfo(`Un e-mail de vérification a été envoyé sur ${email.trim()}. Saisis le code à 6 chiffres reçu pour débloquer ton accès.`);
      setMode("verify");
    } catch (err) {
      setError(err?.message || "Inscription échouée. Ce compte existe peut-être déjà.");
    } finally {
      setLoading(false);
    }
  }

  async function submitVerify(e) {
    e?.preventDefault();
    setError(null);
    if (otp.trim().length < 4) { setError("Saisis le code reçu par e-mail."); return; }
    setLoading(true);
    try {
      await base44.auth.verifyOtp({ email: email.trim(), otpCode: otp.trim() });
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      await completeAuth();
    } catch (err) {
      setError(err?.message || "Code invalide ou expiré.");
    } finally {
      setLoading(false);
    }
  }

  async function resendOtp() {
    setError(null);
    try {
      await base44.auth.resendOtp(email.trim());
      setInfo("Nouveau code envoyé. Vérifie ta boîte mail.");
    } catch (err) {
      setError(err?.message || "Impossible de renvoyer le code.");
    }
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: "#F4D068" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md text-center py-8"
      >
        {/* Logo officiel */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
          className="mx-auto mb-6 select-none"
        >
          <img
            src={LOGO_URL}
            alt="Prête-moi ton cerveau — LFIGP"
            className="w-40 h-40 sm:w-48 sm:h-48 object-contain rounded-2xl mx-auto"
            style={{ filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.18))" }}
          />
        </motion.div>

        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-slate-800 mb-2 leading-tight">
          Prête-moi ton cerveau
        </h1>
        <p className="font-body text-sm sm:text-base text-slate-700/80 mb-7 max-w-sm mx-auto">
          Connecte-toi pour accéder à tes cours, ton planning et tes outils.
        </p>

        {/* Carte blanche flottante */}
        <div className="bg-white shadow-2xl p-6 sm:p-8 text-left" style={{ borderRadius: 20 }}>
          <AnimatePresence mode="wait">
            {/* MENU */}
            {mode === "menu" && (
              <motion.div
                key="menu"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center gap-2 mb-5 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
                  <GraduationCap className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <p className="text-xs font-body text-amber-700 leading-relaxed">
                    Réservé aux élèves du LFIGP — connecte-toi avec ton compte{" "}
                    <strong className="font-semibold">@mylfigp.org</strong>.
                  </p>
                </div>

                <button
                  onClick={() => { setMode("login"); setError(null); }}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] active:scale-95 mb-3"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
                >
                  <LogIn className="w-4 h-4" /> Se connecter
                </button>
                <button
                  onClick={() => { setMode("signup"); setError(null); }}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm text-violet-700 bg-violet-50 border-2 border-violet-200 transition hover:bg-violet-100 active:scale-95"
                >
                  <UserPlus className="w-4 h-4" /> S'inscrire
                </button>

                <button
                  onClick={onStartDemo}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-bold text-xs text-slate-500 hover:text-violet-700 transition mt-1"
                >
                  <Clock className="w-3.5 h-3.5" /> Mode Découverte (10 min)
                </button>

                <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-100 mt-5">
                  <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-body text-rose-500 leading-relaxed">{DOMAIN_MSG}</p>
                </div>
              </motion.div>
            )}

            {/* LOGIN / SIGNUP */}
            {(mode === "login" || mode === "signup") && (
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                onSubmit={mode === "login" ? submitLogin : submitSignup}
              >
                <button
                  type="button"
                  onClick={goMenu}
                  className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600 mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Retour
                </button>

                <p className="font-heading font-bold text-lg text-slate-800 mb-4">
                  {mode === "login" ? "Se connecter" : "Créer mon compte"}
                </p>

                {/* E-mail */}
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Adresse e-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom.nom@mylfigp.org"
                  autoComplete="email"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-body outline-none focus:border-violet-400 transition"
                />
                {showDomainError && (
                  <p className="text-[11px] font-body text-rose-500 mt-1.5 leading-snug">{DOMAIN_MSG}</p>
                )}

                {/* Mot de passe */}
                <label className="block text-xs font-bold text-slate-500 mb-1.5 mt-4">Mot de passe</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "6 caractères minimum" : "••••••••"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-body outline-none focus:border-violet-400 transition"
                />

                {error && (
                  <div className="mt-4 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-100">
                    <p className="text-xs font-body text-rose-500 leading-relaxed">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || showDomainError}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:opacity-50 mt-5"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "login" ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  {mode === "login" ? "Se connecter" : "S'inscrire"}
                </button>
              </motion.form>
            )}

            {/* VERIFY OTP */}
            {mode === "verify" && (
              <motion.form
                key="verify"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                onSubmit={submitVerify}
              >
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-50 mx-auto mb-4">
                  <MailCheck className="w-7 h-7 text-violet-500" />
                </div>
                <p className="text-sm font-body text-slate-600 leading-relaxed text-center mb-5">
                  {info || `Un e-mail de vérification a été envoyé sur ${email}. Saisis le code à 6 chiffres reçu pour débloquer ton accès.`}
                </p>

                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Code à 6 chiffres"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-center text-lg font-code tracking-[0.4em] outline-none focus:border-violet-400 transition"
                />

                {error && (
                  <div className="mt-4 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-100">
                    <p className="text-xs font-body text-rose-500 leading-relaxed">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:opacity-50 mt-5"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MailCheck className="w-4 h-4" />}
                  Vérifier & se connecter
                </button>

                <div className="flex items-center justify-between mt-4">
                  <button type="button" onClick={goMenu} className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600">
                    <ArrowLeft className="w-3.5 h-3.5" /> Retour
                  </button>
                  <button type="button" onClick={resendOtp} className="flex items-center gap-1 text-xs font-bold text-violet-500 hover:text-violet-700">
                    <RefreshCw className="w-3.5 h-3.5" /> Renvoyer le code
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}