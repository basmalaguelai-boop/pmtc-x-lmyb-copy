import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import { getMethodoSubject, getMethodsForLevel } from "@/lib/methodoUnifiedData";
import { useStudentProfile } from "@/hooks/useStudentProfile";

function StepCard({ step, index, color }) {
  const [done, setDone] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 200, damping: 20 }}
      className="relative rounded-2xl p-4 border-2 transition-all"
      style={{
        background: done ? `${color}12` : "hsl(var(--card))",
        borderColor: done ? `${color}40` : `${color}22`,
      }}
    >
      <div className="flex items-start gap-3">
        <motion.button
          onClick={() => setDone(!done)}
          whileTap={{ scale: 0.85 }}
          className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-heading font-bold text-xs transition-all"
          style={{
            background: done ? color : `${color}15`,
            color: done ? "#fff" : color,
            border: `2px solid ${color}`,
          }}
        >
          {done ? <Check className="w-3.5 h-3.5" /> : index + 1}
        </motion.button>
        <div className="flex-1 min-w-0">
          <h4
            className="font-heading font-bold text-sm mb-1 transition-all"
            style={{ color: done ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))", textDecoration: done ? "line-through" : "none" }}
          >
            {step.title}
          </h4>
          <p
            className="text-xs font-body leading-relaxed transition-all"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            {step.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function MethodoDetail({ subject, level, onBack }) {
  const methods = getMethodsForLevel(subject.id, level);
  const [activeMethod, setActiveMethod] = useState(methods[0]);
  const method = methods.find((m) => m.id === activeMethod.id) || methods[0];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className="max-w-3xl mx-auto"
    >
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-5 transition hover:scale-105"
        style={{ background: `${subject.color}15`, color: subject.color }}
      >
        <ArrowLeft className="w-4 h-4" /> Toutes les matières
      </button>

      {/* Subject header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 mb-5 shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${subject.color}, ${subject.color}cc)`,
        }}
      >
        <div className="flex items-center gap-4">
          <motion.span
            className="text-5xl"
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
          >
            {subject.emoji}
          </motion.span>
          <div>
            <h2 className="font-heading font-bold text-2xl text-white">{subject.name}</h2>
            <p className="text-white/80 text-sm font-body">{subject.description}</p>
          </div>
        </div>
      </motion.div>

      {/* Method selector */}
      {methods.length > 1 && (
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {methods.map((m) => {
            const isActive = m.id === method.id;
            return (
              <motion.button
                key={m.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveMethod(m)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border-2"
                style={{
                  background: isActive ? subject.color : "hsl(var(--card))",
                  color: isActive ? "#fff" : subject.color,
                  borderColor: subject.color,
                }}
              >
                <span>{m.icon}</span>
                {m.title}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Method title */}
      <motion.div
        key={method.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 mb-4"
      >
        <span className="text-2xl">{method.icon}</span>
        <h3 className="font-heading font-bold text-lg" style={{ color: subject.color }}>
          {method.title}
        </h3>
        <span className="text-xs text-muted-foreground ml-auto font-body">
          {method.steps.length} étape{method.steps.length > 1 ? "s" : ""}
        </span>
      </motion.div>

      {/* Steps */}
      <AnimatePresence mode="wait">
        <motion.div
          key={method.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-3"
        >
          {method.steps.map((step, i) => (
            <StepCard key={i} step={step} index={i} color={subject.color} />
          ))}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

// ── Visionneuse Méthodologie par matière ──
// La méthodologie n'est plus un répertoire autonome : elle s'ouvre désormais
// DEPUIS le secteur "Méthodologie" d'une matière précise (state.subject).
// Aucun sujet fourni → redirection vers Matières (le hub global n'existe plus).
export default function MethodoPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const subjectId = location.state?.subject;
  const { profile } = useStudentProfile();
  const level = location.state?.level || profile?.level || null;
  const subject = getMethodoSubject(subjectId);

  if (!subject) return <Navigate to="/matieres" replace />;

  return (
    <div className="p-6 lg:p-10 min-h-screen bg-background">
      <AnimatePresence mode="wait">
        <MethodoDetail key={subject.id} subject={subject} level={level} onBack={() => navigate("/matieres")} />
      </AnimatePresence>
    </div>
  );
}