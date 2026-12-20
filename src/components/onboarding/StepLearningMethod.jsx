import { motion } from "framer-motion";
import { Eye, Brain, Hand, MessageCircle } from "lucide-react";

const OPTIONS = [
  { id: "visuel",       icon: Eye },
  { id: "schemas",      icon: Brain },
  { id: "exercices",    icon: Hand },
  { id: "explications", icon: MessageCircle },
];

const TEXTS = {
  french: {
    title: "Comment tu apprends le mieux ? 🧠",
    subtitle: "Choisis ta méthode préférée — j'adapterai mes explications.",
    labels: {
      visuel: { label: "Visuel", desc: "Images, schémas, couleurs" },
      schemas: { label: "Schémas", desc: "Diagrammes, cartes mentales" },
      exercices: { label: "Exercices pratiques", desc: "Faire, manipuler, pratiquer" },
      explications: { label: "Explications simples", desc: "Texte clair, exemples concrets" },
    },
  },
  american: {
    title: "How do you learn best? 🧠",
    subtitle: "Pick your preferred method — I'll adapt my explanations.",
    labels: {
      visuel: { label: "Visual", desc: "Images, diagrams, colors" },
      schemas: { label: "Diagrams", desc: "Diagrams, mind maps" },
      exercices: { label: "Hands-on practice", desc: "Doing, manipulating, practicing" },
      explications: { label: "Simple explanations", desc: "Clear text, concrete examples" },
    },
  },
};

export default function StepLearningMethod({ value, onChange, system = "french" }) {
  const L = TEXTS[system] || TEXTS.french;
  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-sm text-muted-foreground font-body mb-4">{L.subtitle}</p>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((o) => {
          const selected = value === o.id;
          const lbl = L.labels[o.id];
          return (
            <motion.button
              key={o.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onChange(o.id)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition text-center ${
                selected ? "border-primary bg-primary/10 shadow-md" : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                <o.icon className="w-5 h-5" />
              </div>
              <span className={`font-heading font-bold text-sm ${selected ? "text-primary" : "text-foreground"}`}>{lbl.label}</span>
              <span className="text-xs text-muted-foreground font-body">{lbl.desc}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}