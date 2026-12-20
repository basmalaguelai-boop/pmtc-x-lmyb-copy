import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TimelineDragGame from "./TimelineDragGame";
import DateMatchGame from "./DateMatchGame";

export default function HistoryTimelineGame({ chapter, gameType, onBack }) {
  const [events, setEvents] = useState(chapter?.events?.length ? chapter.events : null);

  useEffect(() => {
    if (chapter?.events?.length) return;
    let cancelled = false;
    async function gen() {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Tu es un professeur d'histoire-géographie. Génère 5 événements clés (date + description courte) pour le chapitre : "${chapter?.title}". Ordonne-les chronologiquement. Réponds UNIQUEMENT en JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              events: {
                type: "array",
                items: {
                  type: "object",
                  properties: { date: { type: "string" }, event: { type: "string" } },
                },
              },
            },
          },
        });
        if (!cancelled) setEvents(res?.events || []);
      } catch {
        if (!cancelled) setEvents([]);
      }
    }
    gen();
    return () => { cancelled = true; };
  }, [chapter?.title]);

  if (!events) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }
  if (events.length === 0) {
    return (
      <div className="text-center py-8">
        <span className="text-4xl block mb-2">📜</span>
        <p className="text-sm text-muted-foreground font-body">Événements indisponibles pour ce chapitre. Réessaie plus tard.</p>
      </div>
    );
  }

  const augmented = { ...chapter, events };
  if (gameType === 1) return <TimelineDragGame chapter={augmented} onBack={onBack} />;
  if (gameType === 2) return <DateMatchGame chapter={augmented} onBack={onBack} />;
  return null;
}