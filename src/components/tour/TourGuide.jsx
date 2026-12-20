// TourGuide — interactive step-by-step live tutorial.
// Supports multi-page navigation: each step can specify a "page" route.
// Steps without a selector show a centered tooltip (page-level intro).

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function TourGuide({ steps, onClose, onComplete }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState(null);
  const [dontShow, setDontShow] = useState(false);

  function dismiss() {
    if (dontShow) localStorage.setItem("tour_completed", "true");
  }

  function handleClose() {
    dismiss();
    onClose();
  }

  function handleComplete() {
    if (dontShow) localStorage.setItem("tour_completed", "true");
    onComplete();
  }
  const navigate = useNavigate();
  const location = useLocation();
  const step = steps[stepIdx];
  const targetPath = step.page || "/";

  useEffect(() => {
    if (location.pathname !== targetPath) {
      setRect(null);
      navigate(targetPath);
      return;
    }
    function updateRect() {
      if (!step.selector) { setRect(null); return; }
      const el = document.querySelector(step.selector);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
        setTimeout(() => {
          const r = el.getBoundingClientRect();
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
        }, 350);
      } else {
        setRect(null);
      }
    }
    const t = setTimeout(updateRect, 500);
    window.addEventListener("resize", updateRect);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", updateRect);
    };
  }, [stepIdx, step.selector, step.page, location.pathname, navigate]);

  const isLast = stepIdx === steps.length - 1;

  let tooltipStyle = {};
  if (rect) {
    const placement = step.placement || "bottom";
    const tooltipW = 320;
    if (placement === "bottom") {
      tooltipStyle = { top: rect.bottom + 16, left: Math.max(16, Math.min(rect.left + rect.width / 2 - tooltipW / 2, window.innerWidth - tooltipW - 16)) };
    } else if (placement === "top") {
      tooltipStyle = { top: Math.max(16, rect.top - 200), left: Math.max(16, Math.min(rect.left + rect.width / 2 - tooltipW / 2, window.innerWidth - tooltipW - 16)) };
    } else if (placement === "right") {
      tooltipStyle = { top: rect.top, left: Math.min(rect.right + 16, window.innerWidth - tooltipW - 16) };
    } else if (placement === "left") {
      tooltipStyle = { top: rect.top, left: Math.max(16, rect.left - tooltipW - 16) };
    }
  } else {
    tooltipStyle = { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  }

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100]">
        {rect ? (
          <div style={{
            position: "fixed",
            top: rect.top - 8,
            left: rect.left - 8,
            width: rect.width + 16,
            height: rect.height + 16,
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)",
            borderRadius: "1rem",
            transition: "all 0.3s ease",
            pointerEvents: "none",
          }} />
        ) : (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)" }} />
        )}
        <motion.div
          key={stepIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bg-card rounded-2xl shadow-2xl border-2 p-4"
          style={{ ...tooltipStyle, width: 320, borderColor: "hsl(var(--primary) / 0.3)" }}
        >
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "hsl(var(--primary) / 0.15)", color: "hsl(var(--primary))" }}>
              Étape {stepIdx + 1}/{steps.length}
            </span>
            <button onClick={handleClose} className="p-1 rounded-lg hover:bg-muted text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <h3 className="font-heading font-bold text-base mb-1.5" style={{ color: "hsl(var(--primary))" }}>
            {step.emoji} {step.title}
          </h3>
          <p className="text-sm text-foreground font-body mb-3">{step.description}</p>
          <label className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShow}
              onChange={(e) => setDontShow(e.target.checked)}
              className="w-4 h-4 rounded border-border accent-[hsl(var(--primary))]"
            />
            <span className="text-xs text-muted-foreground font-body">Ne plus afficher ce tutoriel</span>
          </label>
          <div className="flex items-center justify-between">
            {stepIdx > 0 ? (
              <button onClick={() => setStepIdx(stepIdx - 1)} className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:bg-muted transition">
                <ChevronLeft className="w-4 h-4" /> Précédent
              </button>
            ) : <span />}
            <button
              onClick={() => isLast ? handleComplete() : setStepIdx(stepIdx + 1)}
              className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-white transition hover:scale-105"
              style={{ background: "hsl(var(--primary))" }}>
              {isLast ? "Terminer 🎉" : "Suivant"} {!isLast && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}