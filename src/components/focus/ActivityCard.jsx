// ActivityCard — clean, minimalist activity grid (GitHub / Duolingo-épuré style).
// No emojis, no over-stimulation. Flat rounded squares: neutral grey for empty
// days, soft green pastel scale by session count. Today marked with a ring.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Soft green pastel scale (less → more).
const FILL = ["#DCFCE7", "#BBF7D0", "#86EFAC", "#4ADE80", "#22C55E"];

export default function ActivityCard({ sessionCount }) {
  const [stats, setStats] = useState({ today: 0, streak: 0, weekHours: 0, grid: [] });

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("brain_stats") || "{}");
      const sessions = raw.sessions || [];
      const days = raw.activityDays || [];
      const today = todayStr();
      const active = new Set([...days, ...sessions.map((s) => s.date)]);

      let streak = raw.streakCount || 0;
      if (!streak) {
        streak = 0;
        const check = new Date();
        if (!active.has(todayStr(check))) check.setDate(check.getDate() - 1);
        while (active.has(todayStr(check))) { streak++; check.setDate(check.getDate() - 1); }
      }

      const now = new Date();
      const dow = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - dow + (dow === 0 ? -6 : 1));
      monday.setHours(0, 0, 0, 0);
      const weekMin = sessions
        .filter((s) => new Date(s.date + "T00:00:00") >= monday)
        .reduce((sum, s) => sum + ((s.minutes ?? s.duration) || 0), 0);
      const weekHours = Math.round((weekMin / 60) * 10) / 10;

      const grid = [];
      for (let i = 27; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const ds = todayStr(d);
        grid.push({ date: ds, count: sessions.filter((s) => s.date === ds).length });
      }
      setStats({ today: active.has(today) ? 1 : 0, streak, weekHours, grid });
    } catch {
      setStats({ today: 0, streak: 0, weekHours: 0, grid: [] });
    }
  }, [sessionCount]);

  const today = todayStr();

  return (
    <div className="rounded-3xl bg-card border border-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-foreground">Activité</h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-muted-foreground">Série <span className="font-bold text-foreground">{stats.streak} j</span></span>
          <span className="text-muted-foreground">Semaine <span className="font-bold text-foreground">{stats.weekHours} h</span></span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {stats.grid.map((cell, i) => {
          const isToday = cell.date === today;
          const active = cell.count > 0;
          return (
            <motion.div
              key={i}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.01 }}
              className="aspect-square rounded-lg"
              style={{
                background: active ? FILL[Math.min(cell.count, FILL.length - 1)] : "#F1F5F9",
                boxShadow: isToday ? "0 0 0 2px hsl(var(--foreground)) inset" : "none",
              }}
              title={`${cell.date} · ${cell.count} session(s)`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-muted-foreground">
        <span>Moins</span>
        {FILL.map((c, idx) => (
          <span key={idx} className="w-3 h-3 rounded" style={{ background: c }} />
        ))}
        <span>Plus</span>
      </div>
    </div>
  );
}