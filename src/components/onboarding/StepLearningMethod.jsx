import { motion } from "framer-motion";
import { Eye, Brain, Hand, MessageCircle, Check } from "lucide-react";

const OPTIONS = [
  { id: "visuel",       icon: Eye },
  { id: "schemas",      icon: Brain },
  { id: "exercices",    icon: Hand },
  { id: "explications", icon: MessageCircle },
];

const TEXTS = {
  french: {
    title: "Comment tu apprends le mieux ? 🧠",
    subtitle: "Choisis une ou plusieurs méthodes — j'adapterai mes explications.",
    labels: {
      visuel: { label: "Visuel", desc: "Images, schémas, couleurs" },
      schemas: { label: "Schémas", desc: "Diagrammes, cartes mentales" },
      exercices: { label: "Exercices pratiques", desc: "Faire, manipuler, pratiquer" },
      explications: { label: "Explications simples", desc: "Texte clair, exemples concrets" },
    },
  },
  american: {
    title: "How do you learn best? 🧠",
    subtitle: "Pick one or more methods — I'll adapt my explanations.",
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
  const selected = Array.isArray(value) ? value : value ? [value] : [];

  function toggle(id) {
    if (selected.includes(id)) onChange(selected.filter((x) => x !== id));
    else onChange([...selected, id]);
  }

  return (
    <div>
      <h2 className="font-heading text-lg font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-xs text-muted-foreground font-body mb-3">{L.subtitle}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {OPTIONS.map((o) => {
          const isOn = selected.includes(o.id);
          const lbl = L.labels[o.id];
          return (
            <motion.button
              key={o.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => toggle(o.id)}
              aria-pressed={isOn}
              className={`relative flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition text-center ${
                isOn ? "border-primary bg-primary/10 shadow-md" : "border-border bg-card hover:border-primary/40"
              }`}
            >
              {isOn && (
                <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" strokeWidth={3} />
                </span>
              )}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isOn ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                <o.icon className="w-4 h-4" />
              </div>
              <span className={`font-heading font-bold text-xs ${isOn ? "text-primary" : "text-foreground"}`}>{lbl.label}</span>
              <span className="text-[10px] text-muted-foreground font-body leading-tight">{lbl.desc}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}