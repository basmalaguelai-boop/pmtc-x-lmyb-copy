// TimelineDragGame — frise chronologique interactive avec glassmorphism.
// Deux modes : Quiz (glisser-déposer) & Édition (ajouter/supprimer des dates).
// Design : cartes translucides, bordures fines, ligne SVG fluide, Framer Motion.

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Check, X, RefreshCw, Trophy, Clock, Plus, Trash2, Pencil, Gamepad2, Sparkles } from "lucide-react";
import EditableTimelineForm from "./EditableTimelineForm";
import TimelineBuilder from "./TimelineBuilder";
import { deriveLabel } from "@/lib/timelineParse";

const CATEGORY_COLORS = {
  histoire: "#A685E2",
  geo: "#9575E8",
  francais: "#F9A8D4",
  sciences: "#90CAF9",
  perso: "#FFB7C5",
};

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function parseYear(dateStr) {
  const m = String(dateStr || "").match(/-?\d+/);
  return m ? parseInt(m[0]) : 0;
}

export default function TimelineDragGame({ chapter, onBack }) {
  const [allEvents, setAllEvents] = useState(() =>
    chapter.events.map((e, i) => ({
      ...e,
      id: `evt-${i}-${Date.now()}`,
      originalIndex: i,
      category: e.category || "histoire",
      description: e.description || "",
      hidden: false,
    }))
  );
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [pool, setPool] = useState(() =>
    shuffle(chapter.events.map((e, i) => ({ ...e, id: `evt-${i}-${Date.now()}`, originalIndex: i })))
  );
  const [slots, setSlots] = useState(() => Array(chapter.events.length).fill(null));
  const [graded, setGraded] = useState(false);
  const [score, setScore] = useState(0);

  // Events sorted chronologically for display
  const sortedEvents = useMemo(() => {
    return [...allEvents].sort((a, b) => parseYear(a.date) - parseYear(b.date));
  }, [allEvents]);

  const visibleEvents = sortedEvents.filter((e) => !e.hidden);

  function resetQuiz() {
    const visible = sortedEvents.filter((e) => !e.hidden);
    const shuffled = shuffle(visible.map((e, i) => ({ ...e, originalIndex: i })));
    setPool(shuffled);
    setSlots(Array(visible.length).fill(null));
    setGraded(false);
    setScore(0);
  }

  function handleAddEvent(newEvent) {
    const newAll = [...allEvents, { ...newEvent, id: `evt-${Date.now()}`, hidden: false }];
    setAllEvents(newAll);
    setShowForm(false);
    // Reset quiz with new events
    const sorted = [...newAll].sort((a, b) => parseYear(a.date) - parseYear(b.date));
    const visible = sorted.filter((e) => !e.hidden);
    setPool(shuffle(visible.map((e, i) => ({ ...e, originalIndex: i }))));
    setSlots(Array(visible.length).fill(null));
    setGraded(false);
    setScore(0);
  }

  function handleDeleteEvent(id) {
    setAllEvents((prev) => {
      const newAll = prev.filter((e) => e.id !== id);
      const sorted = [...newAll].sort((a, b) => parseYear(a.date) - parseYear(b.date));
      const visible = sorted.filter((e) => !e.hidden);
      setPool(shuffle(visible.map((e, i) => ({ ...e, originalIndex: i }))));
      setSlots(Array(visible.length).fill(null));
      setGraded(false);
      setScore(0);
      return newAll;
    });
  }

  // Frise personnelle : les événements générés remplacent la frise du chapitre.
  function handleUseEvents(events) {
    const mapped = events.map((e, i) => ({
      id: `perso-${i}-${Date.now()}`,
      date: e.date,
      event: e.title || deriveLabel(e.description),
      description: e.description || "",
      category: "histoire",
      hidden: false,
      originalIndex: i,
    }));
    setAllEvents(mapped);
    setPool(shuffle(mapped.map((e, i) => ({ ...e, originalIndex: i }))));
    setSlots(Array(mapped.length).fill(null));
    setGraded(false);
    setScore(0);
    setShowBuilder(false);
  }

  function handleToggleHide(id) {
    setAllEvents((prev) => prev.map((e) => (e.id === id ? { ...e, hidden: !e.hidden } : e)));
    resetQuiz();
  }

  function onDragEnd(result) {
    if (graded) return;
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newPool = [...pool];
    const newSlots = [...slots];
    let draggedItem;

    if (source.droppableId === "pool") {
      draggedItem = newPool[source.index];
      newPool.splice(source.index, 1);
    } else {
      const sIdx = parseInt(source.droppableId.split("-")[1]);
      draggedItem = newSlots[sIdx];
      newSlots[sIdx] = null;
    }

    if (destination.droppableId === "pool") {
      newPool.splice(destination.index, 0, draggedItem);
    } else {
      const dIdx = parseInt(destination.droppableId.split("-")[1]);
      if (newSlots[dIdx]) {
        newPool.push(newSlots[dIdx]);
      }
      newSlots[dIdx] = draggedItem;
    }

    setPool(newPool);
    setSlots(newSlots);
  }

  function handleGrade() {
    const s = slots.reduce((acc, item, i) => acc + (item && item.originalIndex === i ? 1 : 0), 0);
    setScore(s);
    setGraded(true);
  }

  function handleRestart() {
    resetQuiz();
  }

  const allPlaced = slots.every((s) => s !== null);
  const quizEvents = sortedEvents.filter((e) => !e.hidden);

  // ── GRADED VIEW ──
  if (graded) {
    const pct = Math.round((score / quizEvents.length) * 100);
    return (
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
          <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-6xl mb-3">
            {pct >= 70 ? "🏆" : "💪"}
          </motion.div>
          <h3 className="font-heading font-bold text-2xl" style={{ color: "#2A1F45" }}>{score} / {quizEvents.length}</h3>
          <p className="text-sm text-muted-foreground font-body mt-1">{pct >= 70 ? "Excellent ! Tu maîtrises la chronologie" : "Continue de t'entraîner !"}</p>
        </motion.div>
        <div className="space-y-2">
          {quizEvents.map((e, i) => {
            const isCorrect = slots[i] && slots[i].originalIndex === i;
            return (
              <div key={i} className="flex items-center gap-2 p-3 rounded-2xl" style={{ background: isCorrect ? "rgba(34, 197, 94, 0.08)" : "rgba(239, 68, 68, 0.08)", border: `1px solid ${isCorrect ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.25)"}` }}>
                {isCorrect ? <Check className="w-4 h-4 text-green-500 shrink-0" /> : <X className="w-4 h-4 text-red-500 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: "#2A1F45" }}>{e.date} — {slots[i]?.event || "Vide"}</p>
                  {!isCorrect && slots[i] && <p className="text-[10px] text-muted-foreground">Cet événement correspond à : {quizEvents[slots[i].originalIndex]?.date}</p>}
                </div>
              </div>
            );
          })}
        </div>
        <button onClick={handleRestart} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg text-white transition hover:scale-[1.01]" style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)" }}>
          <RefreshCw className="w-4 h-4" /> Recommencer
        </button>
      </div>
    );
  }

  // ── EDIT MODE ──
  if (editMode) {
    return (
      <div className="space-y-4">
        {showForm && <EditableTimelineForm onAdd={handleAddEvent} onClose={() => setShowForm(false)} />}

        {/* Header */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4" style={{ color: "#7C3AED" }} />
            <span className="text-xs font-bold" style={{ color: "#2A1F45" }}>Mode édition — ajoute ou supprime des dates</span>
          </div>
          <button
            onClick={() => { setEditMode(false); resetQuiz(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition hover:scale-105"
            style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)" }}
          >
            <Gamepad2 className="w-3.5 h-3.5" /> Lancer le quiz
          </button>
        </div>

        {/* Add button */}
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition hover:scale-[1.01] border-2 border-dashed"
          style={{ background: "rgba(255, 255, 255, 0.5)", borderColor: "rgba(124, 58, 237, 0.3)", color: "#7C3AED", backdropFilter: "blur(12px)" }}
        >
          <Plus className="w-4 h-4" /> Ajouter une date
        </button>

        {/* Event cards — editable list */}
        <div className="space-y-2">
          <AnimatePresence>
            {sortedEvents.map((e, i) => {
              const catColor = CATEGORY_COLORS[e.category] || CATEGORY_COLORS.histoire;
              return (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: e.hidden ? 0.4 : 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-3 p-3 rounded-2xl border transition"
                  style={{
                    background: "rgba(255, 255, 255, 0.65)",
                    backdropFilter: "blur(16px)",
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  {/* Date badge */}
                  <div className="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold text-white" style={{ background: catColor }}>
                    {e.date}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: "#2A1F45" }}>{e.event}</p>
                    {e.description && <p className="text-[11px] text-muted-foreground font-body truncate">{e.description}</p>}
                  </div>
                  {/* Actions */}
                  <button
                    onClick={() => handleToggleHide(e.id)}
                    className="p-1.5 rounded-lg transition hover:bg-white/40"
                    title={e.hidden ? "Afficher" : "Masquer"}
                    style={{ color: e.hidden ? "#94A3B8" : catColor }}
                  >
                    {e.hidden ? "🙈" : "👁️"}
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(e.id)}
                    className="p-1.5 rounded-lg transition hover:bg-red-50"
                    title="Supprimer"
                    style={{ color: "#EF4444" }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ── QUIZ MODE (glassmorphism redesign) ──
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="space-y-5">
        {showBuilder && (
          <TimelineBuilder onClose={() => setShowBuilder(false)} onUse={handleUseEvents} />
        )}
        {/* Header */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: "#7C3AED" }} />
            <span className="text-xs font-bold" style={{ color: "#2A1F45" }}>Glisse chaque événement sur sa date</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold" style={{ color: "#6D5BA8" }}>{slots.filter((s) => s).length} / {quizEvents.length} placés</span>
            <button
              onClick={() => setShowBuilder(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 border"
              style={{ background: "#FFF3D6", borderColor: "#FFE169", color: "#8A6320" }}
            >
              <Sparkles className="w-3 h-3" /> Mes dates
            </button>
            <button
              onClick={() => setEditMode(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 border"
              style={{ background: "rgba(255, 255, 255, 0.6)", borderColor: "rgba(124, 58, 237, 0.2)", color: "#7C3AED", backdropFilter: "blur(8px)" }}
            >
              <Pencil className="w-3 h-3" /> Éditer
            </button>
          </div>
        </div>

        {/* Visual Timeline — glassmorphism with SVG line */}
        <div
          className="rounded-3xl p-5 border shadow-xl"
          style={{
            background: "rgba(255, 255, 255, 0.55)",
            backdropFilter: "blur(20px)",
            borderColor: "rgba(255, 255, 255, 0.3)",
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-wide mb-4 text-center" style={{ color: "#6D5BA8" }}>📅 Frise chronologique</p>

          {/* SVG timeline line */}
          <div className="relative mb-3">
            <svg className="absolute inset-0 w-full h-8 pointer-events-none" viewBox="0 0 100 8" preserveAspectRatio="none">
              <defs>
                <linearGradient id="tl-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#A685E2" />
                  <stop offset="50%" stopColor="#9575E8" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <line x1="2" y1="4" x2="98" y2="4" stroke="url(#tl-grad)" strokeWidth="0.5" strokeLinecap="round" />
            </svg>
            {/* Dots */}
            <div className="relative flex items-start justify-between px-1">
              {quizEvents.map((e, i) => {
                const catColor = CATEGORY_COLORS[e.category] || CATEGORY_COLORS.histoire;
                return (
                  <div key={i} className="flex flex-col items-center" style={{ zIndex: 1 }}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.06, type: "spring", stiffness: 200 }}
                      className="w-4 h-4 rounded-full border-2 border-white shadow-md"
                      style={{ background: catColor }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Date labels + drop slots */}
          <div className="flex items-start justify-between gap-1">
            {quizEvents.map((e, i) => {
              const catColor = CATEGORY_COLORS[e.category] || CATEGORY_COLORS.histoire;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                  <span className="text-[9px] font-bold text-center leading-tight" style={{ color: "#2A1F45" }}>{e.date}</span>
                  <Droppable droppableId={`slot-${i}`}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="w-full min-h-[60px] rounded-2xl border-2 border-dashed transition flex items-center justify-center p-1"
                        style={{
                          touchAction: "none",
                          borderColor: snapshot.isDraggingOver ? catColor : "rgba(167, 133, 226, 0.25)",
                          background: snapshot.isDraggingOver ? `${catColor}15` : "rgba(255, 255, 255, 0.4)",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        {slots[i] ? (
                          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-[10px] font-bold text-center leading-tight px-1" style={{ color: "#2A1F45" }}>
                            {slots[i].event}
                          </motion.div>
                        ) : (
                          <span className="text-[9px] italic" style={{ color: "rgba(124, 58, 237, 0.4)" }}>vide</span>
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </div>

        {/* Event pool — glassmorphism cards */}
        <div
          className="rounded-3xl p-4 border shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(16px)",
            borderColor: "rgba(255, 255, 255, 0.3)",
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-wide mb-3" style={{ color: "#6D5BA8" }}>🎯 Événements à placer (glisse-les sur la frise ↑)</p>
          <Droppable droppableId="pool" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex flex-wrap gap-2 min-h-[50px]"
                style={{ touchAction: "none" }}
              >
                {pool.map((item, index) => {
                  const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.histoire;
                  return (
                    <Draggable key={item.id} draggableId={item.id} index={index}>
                      {(prov, snap) => (
                        <div
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          className="px-3 py-2.5 rounded-2xl text-xs font-bold shadow-md cursor-grab active:cursor-grabbing transition border"
                          style={{
                            ...prov.draggableProps.style,
                            touchAction: "none",
                            background: "rgba(255, 255, 255, 0.7)",
                            backdropFilter: "blur(12px)",
                            color: "#2A1F45",
                            borderColor: `${catColor}40`,
                            borderLeft: `3px solid ${catColor}`,
                            opacity: snap.isDragging ? 0.8 : 1,
                          }}
                        >
                          {item.event}
                        </div>
                      )}
                    </Draggable>
                  );
                })}
                {pool.length === 0 && <span className="text-xs text-muted-foreground italic py-3">Tous les événements sont placés !</span>}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

        {/* Validate button */}
        <AnimatePresence>
          {allPlaced && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleGrade}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg text-white transition hover:scale-[1.01]"
              style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)" }}
            >
              <Trophy className="w-4 h-4" /> Valider mes réponses
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </DragDropContext>
  );
}