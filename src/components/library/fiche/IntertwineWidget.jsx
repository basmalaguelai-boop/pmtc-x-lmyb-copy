import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Link2 } from "lucide-react";
import WidgetShell from "./WidgetShell";
import { PHILO_NOTIONS } from "@/lib/philoNotionsData";

// ── IntertwineWidget — affiche les notions complémentaires liées à la notion courante ──
// Données : data.relatedNotions (string[]) généré par l'IA + fallback statique
// Cliquer une notion navigue vers sa fiche dans la bibliothèque.
export default function IntertwineWidget({ data, card, accent, editable, updateField }) {
  const navigate = useNavigate();

  // Merge AI-generated relatedNotions with static fallback
  const aiNotions = data.relatedNotions || [];
  const staticNotions = PHILO_NOTIONS.find((n) => n.label === card?.chapter)?.relatedNotions || [];
  const allNotions = [...new Set([...aiNotions, ...staticNotions])].filter(Boolean);

  if (!editable && allNotions.length === 0) return null;

  function handleNotionClick(notionLabel) {
    navigate("/library", { state: { subject: "Philosophie", chapter: notionLabel } });
  }

  function addNotion() {
    updateField("relatedNotions", [...aiNotions, ""]);
  }
  function updateNotion(i, val) {
    updateField("relatedNotions", aiNotions.map((n, idx) => (idx === i ? val : n)));
  }
  function removeNotion(i) {
    updateField("relatedNotions", aiNotions.filter((_, idx) => idx !== i));
  }

  return (
    <WidgetShell title="Notions liées" icon="🔗" accent={accent} span="full">
      <div className="flex flex-col items-center gap-3">
        {/* Central notion node */}
        <div className="flex items-center gap-2">
          <div
            className="rounded-full px-5 py-2.5 text-white font-bold text-sm shadow-lg"
            style={{ background: accent }}
          >
            {card?.chapter || "Notion"}
          </div>
        </div>

        {/* Connection lines + related notion badges */}
        <div className="flex flex-wrap gap-2 justify-center max-w-lg">
          {allNotions.map((notion, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 20 }}
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => !editable && handleNotionClick(notion)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition shadow-sm"
              style={{
                background: `${accent}12`,
                border: `1.5px solid ${accent}40`,
                color: accent,
                cursor: editable ? "default" : "pointer",
              }}
            >
              <Link2 className="w-3 h-3 flex-shrink-0" />
              {editable ? (
                <input
                  value={notion}
                  onChange={(e) => updateNotion(i, e.target.value)}
                  placeholder="Notion liée…"
                  className="bg-transparent outline-none text-xs font-bold w-24"
                  style={{ color: accent }}
                />
              ) : (
                <span>{notion}</span>
              )}
              {editable && (
                <button onClick={() => removeNotion(i)} className="text-slate-400 hover:text-red-500 ml-0.5">✕</button>
              )}
            </motion.button>
          ))}
        </div>

        {editable && (
          <button
            onClick={addNotion}
            className="text-xs font-bold px-3 py-1.5 rounded-lg transition"
            style={{ background: `${accent}10`, color: accent, border: `1px dashed ${accent}40` }}
          >
            + Ajouter une notion liée
          </button>
        )}

        {!editable && allNotions.length > 0 && (
          <p className="text-[10px] text-slate-400 font-body text-center mt-1">
            Clique sur une notion pour explorer sa fiche →
          </p>
        )}
      </div>
    </WidgetShell>
  );
}