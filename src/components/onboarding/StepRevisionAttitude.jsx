import { motion } from "framer-motion";
import { Heart, Meh, HelpCircle } from "lucide-react";

const OPTIONS = [
  { id: "oui",   icon: Heart },
  { id: "moyen", icon: Meh },
  { id: "aide",  icon: HelpCircle },
];

const TEXTS = {
  french: {
    title: "Tes méthodes de révision 📚",
    subtitle: "Comment tu te sens avec ta façon de réviser actuelle ?",
    labels: {
      oui:   { label: "Oui, j'aime mes méthodes",  desc: "Je suis à l'aise avec ma façon de réviser" },
      moyen: { label: "Moyen, ça va mais…",        desc: "J'aimerais améliorer certaines choses" },
      aide:  { label: "J'ai besoin d'aide",        desc: "Je ne sais pas trop comment m'organiser" },
    },
  },
  american: {
    title: "Your study methods 📚",
    subtitle: "How do you feel about your current way of studying?",
    labels: {
      oui:   { label: "Yes, I like my methods", desc: "I'm comfortable with how I revise" },
      moyen: { label: "Okay, but…",             desc: "I'd like to improve some things" },
      aide:  { label: "I need help",             desc: "I'm not sure how to organize myself" },
    },
  },
};

export default function StepRevisionAttitude({ value, onChange, system = "french" }) {
  const L = TEXTS[system] || TEXTS.french;
  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-sm text-muted-foreground font-body mb-4">{L.subtitle}</p>
      <div className="space-y-3">
        {OPTIONS.map((o) => {
          const selected = value === o.id;
          const lbl = L.labels[o.id];
          return (
            <motion.button
              key={o.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(o.id)}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition text-left ${
                selected ? "border-primary bg-primary/10 shadow-md" : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                <o.icon className="w-5 h-5" />
              </div>
              <div>
                <span className={`font-heading font-bold text-sm block ${selected ? "text-primary" : "text-foreground"}`}>{lbl.label}</span>
                <span className="text-xs text-muted-foreground font-body">{lbl.desc}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}