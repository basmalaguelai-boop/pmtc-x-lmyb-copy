import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FRENCH_SEQUENCES } from "@/lib/matieresData";
import SequenceMindMap from "@/components/matieres/SequenceMindMap";
import { Brain, ChevronRight, ArrowLeft, BookOpen } from "lucide-react";
import { getMindMapData } from "@/lib/frenchMindMapData";
import { useNavigate } from "react-router-dom";

const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

const OBJET_ETUDE = {
  "Se raconter, se représenter": "Se chercher, se construire",
  "Dénoncer les travers de la société": "La fiction pour interroger le réel",
  "Visions poétiques du monde": "Regarder le monde, inventer des mondes",
  "Agir dans la cité : individu et pouvoir": "L'engagement individuel et collectif",
  "Le monstre, aux limites de l'humain": "Le monstre, aux limites de l'humain",
  "Héros, héroïnes et héroïsme": "Héros, héroïnes et héroïsme",
  "Récits d'aventures": "Récits d'aventures",
  "La lettre": "La lettre",
  "Le voyage et l'aventure": "Le voyage et l'aventure",
  "L'être humain est-il maître de la nature ?": "L'être humain est-il maître de la nature ?",
  "Récits de création": "Récits de création",
  "Dire l'amour": "Dire l'amour",
  "Individu et société : confrontation des personnages": "Individu et société",
  "Enjeux planétaires contemporains": "Enjeux planétaires contemporains",
  "Le roman et le récit du XVIIIe au XXIe siècle": "Le roman et le récit",
  "Le théâtre du XVIIe au XXIe siècle": "Le théâtre",
  "La poésie du XIXe au XXIe siècle": "La poésie",
  "La littérature d'idées et la presse du XIXe au XXIe siècle": "La littérature d'idées",
  "Personnages en marge, plaisirs du romanesque": "Le roman",
  "Émancipation créatrice": "La poésie",
  "Le théâtre de l'absurde": "Le théâtre",
  "Vivre et écrire aujourd'hui": "La littérature d'idées",
  "Le roman et le récit du Moyen Âge au XXIe siècle": "Le roman et le récit",
  "La littérature d'idées du XVIe au XVIIIe siècle": "La littérature d'idées",
};

const METRIC_CONFIG = [
  { key: "definition", label: "définition", color: "#6366F1" },
  { key: "context", label: "contexte", color: "#20B2AA" },
  { key: "outils", label: "outils", color: "#22C55E" },
  { key: "vocabulaire", label: "vocabulaire", color: "#F59E0B" },
  { key: "oeuvres", label: "oeuvres", color: "#F472B6" },
];

function getMetrics(seqName) {
  const data = getMindMapData(seqName);
  return {
    definition: data.definition?.items?.length || 0,
    context: data.context?.items?.length || 0,
    outils: (data.tools?.subCategories?.length || 0) + (data.tools?.method ? 1 : 0),
    vocabulaire: data.vocabulary?.lists ? Object.keys(data.vocabulary.lists).length : 0,
    oeuvres: data.works?.length || 0,
  };
}

export default function FrenchSequenceShelf({ onBack, level }) {
  const [activeLevel, setActiveLevel] = useState(level || "3ème");
  const [selectedSeq, setSelectedSeq] = useState(null);
  const navigate = useNavigate();

  // Sync with global level from MatieresPage
  useEffect(() => {
    if (level) setActiveLevel(level);
  }, [level]);

  const sequences = FRENCH_SEQUENCES[activeLevel] || [];

  if (selectedSeq) {
    return <SequenceMindMap sequenceName={selectedSeq} level={activeLevel} onBack={() => setSelectedSeq(null)} onBackToMatieres={onBack} />;
  }

  return (
    <div className="p-4 sm:p-6 rounded-2xl" style={{ background: "#f8faff" }}>
      {/* Sub-header */}
      <div className="mb-6">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-indigo-500 mb-3 hover:underline transition">
            <ArrowLeft className="w-4 h-4" /> Retour aux matières
          </button>
        )}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4" style={{ background: "#f4e6e9" }}>
          <span className="text-xs font-bold" style={{ color: "#a73a5a" }}>Français • Littérature</span>
        </div>
        <h1 className="font-heading text-2xl lg:text-3xl font-bold text-slate-800 mb-2">Cartes mentales des séquences 🧠</h1>
        <p className="text-sm text-slate-500 font-body max-w-2xl mb-4">
          Chaque séquence s'ouvre en carte mentale interactive : 5 branches, audio au clic, passerelle vers les œuvres.
        </p>
        <button
          onClick={() => navigate("/oeuvres-au-programme")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold transition hover:scale-105"
          style={{ borderColor: "#f4e6e9", color: "#a73a5a", background: "#fff" }}
        >
          <BookOpen className="w-4 h-4" /> Voir les étagères d'œuvres
        </button>
      </div>

      {/* Level filter pills */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            onClick={() => setActiveLevel(lvl)}
            className={`px-4 py-2 rounded-full text-xs font-heading font-bold whitespace-nowrap transition ${
              activeLevel === lvl
                ? "bg-indigo-500 text-white shadow-md"
                : "bg-white border border-slate-200 text-slate-500 hover:border-indigo-300"
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Card grid */}
      {sequences.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-4xl block mb-2">📚</span>
          <p className="text-sm text-slate-400 font-body">Séquences à venir pour ce niveau</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {sequences.map((seq, i) => {
            const metrics = getMetrics(seq);
            return (
              <motion.button
                key={i}
                onClick={() => setSelectedSeq(seq)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                className="group text-left bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-shadow p-5"
              >
                {/* Card header */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#6366F115" }}>
                    <Brain className="w-4 h-4 text-indigo-500" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{activeLevel}</span>
                </div>
                {/* Title */}
                <h3 className="font-heading font-bold text-base text-slate-800 mb-1 leading-tight">{seq}</h3>
                <p className="text-xs text-slate-400 font-body mb-3">Objet d'étude : {OBJET_ETUDE[seq] || "À définir"}</p>
                {/* Metric tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {METRIC_CONFIG.map((m) => (
                    <span key={m.key} className="text-[10px] font-bold px-2 py-1 rounded-full" style={{ background: `${m.color}12`, color: m.color }}>
                      {metrics[m.key]} • {m.label}
                    </span>
                  ))}
                </div>
                {/* Footer link */}
                <span className="text-xs font-bold text-indigo-500 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                  Ouvrir la carte mentale <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}