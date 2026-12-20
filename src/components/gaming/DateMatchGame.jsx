import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Check, X, RefreshCw, Calendar, ArrowRight } from "lucide-react";

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function DateMatchGame({ chapter }) {
  const events = chapter.events;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answered, setAnswered] = useState([]);
  const [feedback, setFeedback] = useState(null); // "correct" | "wrong" | null
  const [placedDate, setPlacedDate] = useState(null);

  const current = events[currentIdx];

  // Generate 4 date options: correct + 3 distractors
  const options = useMemo(() => {
    if (!current) return [];
    const correct = { date: current.date, id: `opt-correct`, originalIndex: currentIdx };
    const distractorPool = events.filter((_, i) => i !== currentIdx).map((e, i) => ({ date: e.date, id: `opt-dist-${i}`, originalIndex: i > currentIdx ? i : i }));
    return shuffle([correct, ...shuffle(distractorPool).slice(0, 3)]);
  }, [currentIdx, events, current]);

  function onDragEnd(result) {
    const { source, destination } = result;
    if (!destination || feedback === "correct") return;
    if (destination.droppableId === "event-slot" && source.droppableId === "date-pool") {
      const dragged = options[source.index];
      const isCorrect = dragged.date === current.date;

      if (isCorrect) {
        setScore((s) => s + 1);
        setPlacedDate(dragged);
        setFeedback("correct");
        setAnswered((prev) => [...prev, { event: current.event, selected: dragged.date, correct: true }]);
        setTimeout(() => {
          if (currentIdx + 1 >= events.length) {
            setFinished(true);
          } else {
            setCurrentIdx((i) => i + 1);
            setPlacedDate(null);
            setFeedback(null);
          }
        }, 1200);
      } else {
        setFeedback("wrong");
        setAnswered((prev) => [...prev, { event: current.event, selected: dragged.date, correct: false }]);
        setTimeout(() => setFeedback(null), 700);
      }
    }
  }

  function handleRestart() {
    setCurrentIdx(0);
    setScore(0);
    setFinished(false);
    setAnswered([]);
    setFeedback(null);
    setPlacedDate(null);
  }

  if (finished) {
    const pct = Math.round((score / events.length) * 100);
    return (
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
          <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-6xl mb-3">
            {pct >= 70 ? "🏆" : "💪"}
          </motion.div>
          <h3 className="font-heading font-bold text-2xl text-[#2A1F45]">{score} / {events.length}</h3>
          <p className="text-sm text-muted-foreground font-body mt-1">{pct >= 70 ? "Excellent ! Tu maîtrises les dates" : "Continue de t'entraîner !"}</p>
        </motion.div>
        <div className="space-y-2">
          {answered.map((a, i) => (
            <div key={i} className="flex items-center gap-2 p-3 rounded-2xl" style={{ background: a.correct ? "#22C55E10" : "#EF444410", border: `1px solid ${a.correct ? "#22C55E33" : "#EF444433"}` }}>
              {a.correct ? <Check className="w-4 h-4 text-green-500 shrink-0" /> : <X className="w-4 h-4 text-red-500 shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#2A1F45] truncate">{a.event}</p>
                {!a.correct && <p className="text-[10px] text-muted-foreground">Ta réponse : {a.selected} · Correct : {events[i].date}</p>}
              </div>
            </div>
          ))}
        </div>
        <button onClick={handleRestart} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg bg-[#A685E2] hover:bg-[#9575E8] text-white transition hover:scale-[1.01]">
          <RefreshCw className="w-4 h-4" /> Recommencer
        </button>
      </div>
    );
  }

  // Event card colors: default = Baby Yellow + dark text; correct/wrong = semantic green/red + white text
  const cardBg = feedback === "correct"
    ? "linear-gradient(135deg, #22C55E, #16A34A)"
    : feedback === "wrong"
    ? "linear-gradient(135deg, #EF4444, #DC2626)"
    : "#FFE169";
  const cardText = feedback === "correct" || feedback === "wrong" ? "#fff" : "#2A1F45";

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#A685E2]" />
            <span className="text-xs font-bold text-[#2A1F45]">Glisse la bonne date sur l'événement</span>
          </div>
          <span className="text-xs font-bold text-[#6D5BA8]">Question {currentIdx + 1} / {events.length} · Score : {score}</span>
        </div>

        {/* Event card with drop zone — Baby Yellow default */}
        <motion.div
          animate={feedback === "wrong" ? { x: [0, -10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="rounded-2xl p-5 shadow-lg"
          style={{ background: cardBg, color: cardText }}
        >
          <p className="text-xs font-bold opacity-80 mb-1">ÉVÉNEMENT HISTORIQUE :</p>
          <p className="font-heading font-bold text-base leading-snug mb-3">{current.event}</p>
          <Droppable droppableId="event-slot">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="rounded-xl border-2 border-dashed transition flex items-center justify-center min-h-[44px] py-2"
                style={{
                  touchAction: 'none',
                  borderColor: snapshot.isDraggingOver ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.2)",
                  background: snapshot.isDraggingOver ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.25)",
                }}
              >
                {placedDate ? (
                  <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="font-heading font-bold text-sm flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> {placedDate.date}
                  </motion.span>
                ) : (
                  <span className="text-xs opacity-70 italic">Dépose la bonne date ici 📅</span>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </motion.div>

        {/* Date options pool — pastel cards */}
        <div className="rounded-2xl bg-white border-2 border-[#DCD6F7] p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#6D5BA8] mb-3">📆 Dates proposées — glisse la bonne ↑</p>
          <Droppable droppableId="date-pool" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex flex-wrap gap-2 min-h-[50px]"
                style={{ touchAction: 'none' }}
              >
                {options.map((opt, index) => (
                  <Draggable key={opt.id} draggableId={opt.id} index={index} isDragDisabled={feedback === "correct"}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="px-4 py-3 rounded-2xl bg-[#FFF59D] border-2 border-[#DCD6F7] text-[#2A1F45] text-sm font-heading font-bold shadow-sm cursor-grab active:cursor-grabbing transition"
                        style={{
                          ...provided.draggableProps.style,
                          touchAction: 'none',
                          opacity: snapshot.isDragging ? 0.7 : feedback === "correct" ? 0.5 : 1,
                        }}
                      >
                        {opt.date}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

        {/* Progress hint */}
        {feedback === "correct" && currentIdx + 1 < events.length && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-xs text-green-600 font-bold flex items-center justify-center gap-1">
            Bravo ! Question suivante… <ArrowRight className="w-3 h-3" />
          </motion.div>
        )}
      </div>
    </DragDropContext>
  );
}