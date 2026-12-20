import { motion } from "framer-motion";
import MathText from "@/components/matieres/MathText";
import RoughNotation from "./RoughNotation";
import { WashiTape, DoodleUnderline } from "./FicheDecor";

const SPAN_CLASS = {
  full: "md:col-span-6",
  wide: "md:col-span-4",
  half: "md:col-span-3",
  third: "md:col-span-2",
};

// ── Couleurs pastel pour le washi tape (rotation cyclique) ──
const TAPE_COLORS = ["#FBCFE8", "#FEF3C7", "#DBEAFE", "#D1FAE1", "#EDE9FE", "#FED7AA"];
let tapeIdx = 0;
function nextTapeColor() {
  const c = TAPE_COLORS[tapeIdx % TAPE_COLORS.length];
  tapeIdx++;
  return c;
}

// Carte conteneur — style "note papier" avec washi tape et bordure dessinée.
export default function WidgetShell({ title, icon, accent, span = "half", children, className = "" }) {
  const tapeColor = nextTapeColor();
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, rotate: -0.5 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
      className={`col-span-1 ${SPAN_CLASS[span] || SPAN_CLASS.half} relative rounded-[14px] p-4 pt-6 ${className}`}
      style={{
        background: "#FFFEF7",
        border: `1.5px solid ${accent}28`,
        boxShadow: "2px 3px 10px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
        backgroundImage: `repeating-linear-gradient(transparent, transparent 26px, ${accent}06 27px)`,
      }}
    >
      {/* Washi tape */}
      <WashiTape color={tapeColor} rotate={-3} width={64} />

      {title && (
        <div className="flex items-center gap-2 mb-3">
          {icon && <span className="text-xl">{icon}</span>}
          <div className="flex-1">
            <h4 className="font-patrick text-lg font-bold leading-none" style={{ color: accent }}>{title}</h4>
            <DoodleUnderline color={`${accent}50`} className="mt-1" width="60px" />
          </div>
        </div>
      )}
      {children}
    </motion.div>
  );
}

// ── Helpers d'édition pour le mode gabarit vierge ──

// EditableText — rend le LaTeX (KaTeX) en mode affichage, input/textarea en mode édition.
export function EditableText({ value, onChange, editable, placeholder, multiline, className, accent }) {
  if (!editable) {
    if (!value) return <em className={`text-slate-300 ${className || ""}`} style={{ fontSize: "0.8rem" }}>{placeholder}</em>;
    // Rend le texte avec LaTeX via MathText — transforme $...$ en vraies équations KaTeX
    return <MathText className={className}>{value}</MathText>;
  }
  const base = "w-full rounded-lg px-2.5 py-1.5 text-sm outline-none transition focus:ring-2";
  const style = { borderColor: `${accent}33`, background: `${accent}06` };
  return multiline ? (
    <textarea value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${base} ${className || ""}`} style={style} rows={3} />
  ) : (
    <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${base} ${className || ""}`} style={style} />
  );
}

// ── HighlightedText — surlignage fluo pastel (rough-notation) ──
export function HighlightedText({ children, color = "#FCD34D", type = "highlight", className = "" }) {
  return (
    <RoughNotation type={type} color={color} multiline padding={2} className={className}>
      {children}
    </RoughNotation>
  );
}

// ── HandDrawnCircle — cercle dessiné au crayon autour d'un concept clé ──
export function HandDrawnCircle({ children, color = "#7C3AED", className = "" }) {
  return (
    <RoughNotation type="circle" color={color} strokeWidth={2} padding={4} iterations={2} className={className}>
      {children}
    </RoughNotation>
  );
}

// ── DoubleUnderline — double soulignement dessiné à la main ──
export function DoubleUnderline({ children, color = "#EC4899", className = "" }) {
  return (
    <RoughNotation type="underline" color={color} strokeWidth={2} padding={2} iterations={2} className={className}>
      {children}
    </RoughNotation>
  );
}

export function AddRemoveButtons({ onAdd, onRemove, accent, canRemove }) {
  return (
    <div className="flex gap-1">
      <button onClick={onAdd} className="text-xs px-2 py-0.5 rounded-md font-bold transition" style={{ background: `${accent}15`, color: accent }}>+ Ajouter</button>
      {canRemove && <button onClick={onRemove} className="text-xs px-2 py-0.5 rounded-md font-bold text-red-500 hover:bg-red-50 transition">− Retirer</button>}
    </div>
  );
}