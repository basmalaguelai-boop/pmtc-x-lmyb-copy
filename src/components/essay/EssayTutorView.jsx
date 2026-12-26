import { useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";

export default function EssayTutorView({ messages, onAsk, loading, discipline, disabled }) {
  const [text, setText] = useState("");
  const accent = discipline.accent;

  function submit() {
    const value = text.trim();
    if (!value || loading) return;
    onAsk(value);
    setText("");
  }

  return (
    <div className="flex flex-col h-full min-h-[320px]">
      <div className="flex-1 space-y-2.5 overflow-y-auto merci-scroll pr-1">
        {messages.length === 0 && (
          <div className="pt-8 text-center px-4">
            <Sparkles className="w-6 h-6 mx-auto mb-2" style={{ color: accent }} />
            <p className="font-patrick text-lg text-slate-500">Pose une question sur ta copie.</p>
            <p className="font-body text-[11px] text-slate-400 mt-1">
              « Où placer tel exemple ? », « Mon introduction est-elle assez claire ? »…
            </p>
          </div>
        )}

        {messages.map((message, i) => (
          <div
            key={i}
            className={`max-w-[88%] rounded-2xl px-3 py-2 font-body text-[12px] leading-relaxed ${
              message.role === "user" ? "ml-auto text-white" : "bg-white/80 text-slate-700"
            }`}
            style={
              message.role === "user"
                ? { background: accent }
                : { boxShadow: "0 1px 3px rgba(80,50,60,0.08)" }
            }
          >
            {message.content}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-400 font-body text-[11px]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Le tuteur réfléchit…
          </div>
        )}
      </div>

      <div className="mt-3 flex gap-1.5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          disabled={disabled}
          placeholder={disabled ? "Génère une copie d'abord" : "Ta question…"}
          className="flex-1 h-9 px-3 rounded-xl bg-white/80 border border-slate-200 font-body text-xs text-slate-700 focus:outline-none disabled:opacity-60"
        />
        <button
          onClick={submit}
          disabled={disabled || loading || !text.trim()}
          className="h-9 w-9 rounded-xl flex items-center justify-center text-white disabled:opacity-40"
          style={{ background: accent }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}