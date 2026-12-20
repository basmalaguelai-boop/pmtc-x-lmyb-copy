import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, Loader2, X } from "lucide-react";
import ProfileFacts from "./ProfileFacts";
import ObservationsSection from "./ObservationsSection";
import AssumptionsSection from "./AssumptionsSection";
import PreferenceSection from "./PreferenceSection";

// Panneau « Mon profil d'apprentissage » : le tuteur montre ce qu'il sait, ce
// qu'il a observé et ce qu'il suppose — et Ikhlas peut corriger toute
// supposition. Aucune écriture n'a lieu ici sur la carte ni sur le Tableau.
export default function LearnerProfilePanel({ open, onClose, profile }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("tutorLearnerProfile", { action: "read" });
      if (res?.data?.error) setError(res.data.error);
      else setData(res?.data || null);
    } catch (e) {
      setError("Impossible de charger le profil pour le moment.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  async function confirm(assumption) {
    await base44.functions.invoke("tutorLearnerProfile", {
      action: "confirm",
      key: assumption.key,
      statement: assumption.statement,
      basis: assumption.basis,
    });
    load();
  }

  async function correct(assumption, note) {
    await base44.functions.invoke("tutorLearnerProfile", {
      action: "correct",
      key: assumption.key,
      statement: assumption.statement,
      basis: assumption.basis,
      note,
    });
    load();
  }

  async function addPreference(statement) {
    await base44.functions.invoke("tutorLearnerProfile", { action: "add_preference", statement });
    load();
  }

  async function removePreference(id) {
    await base44.functions.invoke("tutorLearnerProfile", { action: "remove_preference", id });
    setData((prev) => (prev ? { ...prev, preferences: (prev.preferences || []).filter((p) => p.id !== id) } : prev));
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex justify-end bg-black/40"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: 460 }}
            animate={{ x: 0 }}
            exit={{ x: 460 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[#EDE4F3] bg-[#F5F0FF] px-4 py-3">
              <Brain className="h-4 w-4 text-[#A685E2]" />
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-bold text-[#2A1F45]">Mon profil d'apprentissage</p>
                <p className="font-body text-[10.5px] text-[#6B6480]">
                  Ce que le tuteur sait, observe et suppose — tout est corrigeable.
                </p>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-[#2A1F45]/70 hover:bg-white/70" aria-label="Fermer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="merci-scroll flex-1 space-y-5 overflow-y-auto px-4 py-4">
              <ProfileFacts profile={profile} />

              {loading && !data ? (
                <div className="flex items-center justify-center gap-2 py-8 text-[11.5px] font-body text-[#6B6480]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#A685E2]" /> Lecture de ton parcours…
                </div>
              ) : error ? (
                <p className="rounded-xl border border-[#F3D6DC] bg-[#FDF1F4] px-3 py-2 text-[11.5px] font-body text-[#B4234A]">
                  {error}
                </p>
              ) : (
                <>
                  <ObservationsSection history={data?.history} />
                  <AssumptionsSection
                    assumptions={data?.assumptions}
                    onConfirm={confirm}
                    onCorrect={correct}
                  />
                  <PreferenceSection
                    preferences={data?.preferences}
                    onAdd={addPreference}
                    onRemove={removePreference}
                  />
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}