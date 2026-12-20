import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, Delete, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Fenêtre de saisie du PIN : six cases individuelles, collage pris en charge,
// effacement à la demande et verrouillage temporaire après cinq échecs.
export default function ModerationGate({ onUnlock, attemptsLeft, lockInfo, error, busy, pinIsDefault }) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [localError, setLocalError] = useState("");
  const refs = useRef([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (error) setLocalError(error);
  }, [error]);

  useEffect(() => {
    if (lockInfo?.locked) {
      setDigits(["", "", "", "", "", ""]);
      setLocalError(`Espace verrouillé pendant ${lockInfo.minutes} minute(s).`);
    }
  }, [lockInfo?.locked, lockInfo?.minutes]);

  function setDigit(index, value) {
    if (!/^\d?$/.test(value)) return;
    const next = [...digits];
    next[index] = value;
    setDigits(next);
    setLocalError("");
    if (value && index < 5) refs.current[index + 1]?.focus();
    if (value && index === 5 && next.every((d) => d)) submit(next.join(""));
  }

  function onKeyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) refs.current[index - 1]?.focus();
    if (e.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 5) refs.current[index + 1]?.focus();
  }

  function onPaste(e) {
    const text = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = text.split("");
    while (next.length < 6) next.push("");
    setDigits(next);
    refs.current[Math.min(text.length, 5)]?.focus();
    if (text.length === 6) submit(text);
  }

  async function submit(pin) {
    if (lockInfo?.locked || busy) return;
    const res = await onUnlock(pin);
    if (!res?.ok) {
      setDigits(["", "", "", "", "", ""]);
      refs.current[0]?.focus();
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center p-4 sm:p-6" style={{ background: "#FDF2F8" }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="rounded-3xl bg-white border border-pink-100 shadow-xl p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-400 to-violet-400 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-heading text-xl font-bold text-pink-950">Espace de modération</h1>
          <p className="text-xs text-pink-900/60 mt-1 mb-5">
            Saisis le PIN à six chiffres. Vérification serveur, session limitée à 8 heures.
          </p>

          <div className="flex justify-center gap-2 mb-3" onPaste={onPaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => onKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label={`Chiffre ${i + 1}`}
                disabled={lockInfo?.locked}
                className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-xl border-2 border-pink-200 bg-pink-50/40 text-pink-950 outline-none focus:border-violet-400 focus:bg-white disabled:opacity-50"
                style={{ height: 52 }}
              />
            ))}
          </div>

          {localError && (
            <p className="text-xs font-semibold text-rose-600 mb-2" role="alert">
              {localError}
            </p>
          )}
          {!localError && attemptsLeft < 5 && !lockInfo?.locked && (
            <p className="text-[11px] text-amber-600 mb-2">{attemptsLeft} tentative(s) restante(s) avant verrouillage.</p>
          )}

          <div className="flex items-center justify-center gap-2 mt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDigits(["", "", "", "", "", ""]);
                refs.current[0]?.focus();
              }}
              className="text-pink-900/60 gap-1"
            >
              <Delete className="w-4 h-4" /> Effacer
            </Button>
            <Button
              size="sm"
              onClick={() => submit(digits.join(""))}
              disabled={digits.some((d) => !d) || busy || lockInfo?.locked}
              className="gap-1 bg-violet-500 hover:bg-violet-600"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Déverrouiller
            </Button>
          </div>

          {pinIsDefault && (
            <p className="text-[10px] text-pink-900/40 mt-4">
              PIN initial actif : change-le depuis l'onglet « Paramètres de sécurité » après la première connexion.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}