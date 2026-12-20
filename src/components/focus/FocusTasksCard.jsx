// FocusTasksCard — compact task list with quick-add. Links to StudyTask entity.
// Click a task to select it for the current focus session.

import { useState, useEffect } from "react";
import { Plus, Circle, Pencil } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function FocusTasksCard({ selectedTask, setSelectedTask }) {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    base44.entities.StudyTask.filter({ completed: false })
      .then(setTasks)
      .catch(() => {});
  }, []);

  async function addTask() {
    if (!input.trim()) return;
    const newTask = await base44.entities.StudyTask.create({
      title: input.trim(),
      subject: "Focus",
      due_date: new Date().toISOString().split("T")[0],
      priority: "moyenne",
    });
    setTasks(prev => [...prev, newTask]);
    setInput("");
  }

  async function toggleTask(task) {
    await base44.entities.StudyTask.update(task.id, { completed: true });
    setTasks(prev => prev.filter(t => t.id !== task.id));
    if (selectedTask?.id === task.id) setSelectedTask(null);
  }

  return (
    <div className="rounded-3xl bg-card border border-border p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Tasks</p>
      {/* Input + add button */}
      <div className="flex gap-2 mb-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addTask()}
          placeholder="Add a task..."
          className="flex-1 px-3 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary transition"
        />
        <button onClick={addTask}
          className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:scale-105 transition shadow-sm">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="flex items-center gap-2 py-3">
          <Pencil className="w-3.5 h-3.5 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground/50 font-body">No tasks yet</p>
        </div>
      ) : (
        <ul className="space-y-1.5 max-h-36 overflow-y-auto">
          {tasks.map(t => (
            <li key={t.id} className="flex items-center gap-2 group">
              <button onClick={() => toggleTask(t)} className="flex-shrink-0 transition">
                <Circle className="w-4 h-4 text-muted-foreground group-hover:text-primary transition" />
              </button>
              <button
                onClick={() => setSelectedTask(selectedTask?.id === t.id ? null : t)}
                className={`flex-1 text-left text-sm truncate rounded-lg px-2 py-1 transition ${
                  selectedTask?.id === t.id
                    ? "bg-primary/10 text-primary font-bold"
                    : "text-foreground hover:bg-muted"
                }`}>
                {t.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}