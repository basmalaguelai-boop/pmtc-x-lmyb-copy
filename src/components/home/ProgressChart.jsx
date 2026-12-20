import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useStudentProfile } from "@/hooks/useStudentProfile";

const SUBJECT_EMOJIS = {
  "Maths": "📐", "Physique-Chimie": "⚗️", "SVT": "🌿",
  "Histoire-Géo": "🗺️", "Français": "📖", "Anglais": "🇬🇧",
  "Philosophie": "🤔", "SES": "📊", "NSI": "💻", "Espagnol": "🇪🇸",
};

export default function ProgressChart() {
  const { profile } = useStudentProfile();
  const [radarData, setRadarData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function buildChart() {
      try {
        const tasks = await base44.entities.StudyTask.list("-due_date", 200);

        // Group tasks by subject
        const bySubject = {};
        tasks.forEach((t) => {
          if (!t.subject) return;
          if (!bySubject[t.subject]) bySubject[t.subject] = { total: 0, done: 0 };
          bySubject[t.subject].total++;
          if (t.completed) bySubject[t.subject].done++;
        });

        // Build radar data — include strong/weak subjects from profile even if no tasks yet
        const subjects = new Set([
          ...Object.keys(bySubject),
          ...(profile?.strong_subjects || []),
          ...(profile?.weak_subjects || []),
        ]);

        const data = Array.from(subjects).slice(0, 8).map((subject) => {
          const stats = bySubject[subject];
          let score;
          if (stats && stats.total > 0) {
            // Score based on completion rate (0-100)
            score = Math.round((stats.done / stats.total) * 100);
          } else if (profile?.strong_subjects?.includes(subject)) {
            score = 75; // strong = good base
          } else if (profile?.weak_subjects?.includes(subject)) {
            score = 30; // weak = lower base
          } else {
            score = 50;
          }
          return {
            subject: (SUBJECT_EMOJIS[subject] || "📚") + " " + subject,
            score,
            fullMark: 100,
          };
        });

        setRadarData(data);
      } catch {
        setRadarData([]);
      }
      setLoading(false);
    }
    buildChart();
  }, [profile]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 pb-10">
        <div className="rounded-3xl border-2 border-white bg-white/60 p-6 animate-pulse h-64" />
      </div>
    );
  }

  if (radarData.length === 0) return null;

  return (
    <section className="px-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="max-w-5xl mx-auto rounded-3xl border-2 p-6 shadow-sm"
        style={{ background: "#FAFAFA", borderColor: "#E5E7EB" }}
      >
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-5 h-5" style={{ color: "#8B5CF6" }} />
          <h2 className="font-heading font-bold text-lg" style={{ color: "#3B2F6E" }}>
            Ma progression par matière
          </h2>
        </div>
        <p className="text-xs font-body mb-5" style={{ color: "#9CA3AF" }}>
          Basé sur tes tâches complétées et ton profil académique
        </p>

        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Radar chart */}
          <div className="w-full md:w-1/2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fontSize: 10, fill: "#6B7280", fontFamily: "var(--font-body)" }}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(v) => [`${v}%`, "Score"]}
                  contentStyle={{ borderRadius: "12px", fontSize: "12px", fontFamily: "var(--font-body)" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend / bar list */}
          <div className="w-full md:w-1/2 space-y-2.5">
            {radarData.map((d) => (
              <div key={d.subject}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-body font-medium truncate" style={{ color: "#374151", maxWidth: "75%" }}>
                    {d.subject}
                  </span>
                  <span className="text-xs font-bold font-heading" style={{ color: d.score >= 70 ? "#16A34A" : d.score >= 40 ? "#D97706" : "#DC2626" }}>
                    {d.score}%
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F3F4F6" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${d.score}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{
                      background: d.score >= 70
                        ? "linear-gradient(90deg, #34D399, #16A34A)"
                        : d.score >= 40
                        ? "linear-gradient(90deg, #FCD34D, #D97706)"
                        : "linear-gradient(90deg, #FCA5A5, #DC2626)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}