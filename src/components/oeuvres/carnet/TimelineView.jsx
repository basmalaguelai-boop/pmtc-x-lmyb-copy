// TimelineView — Vraies frises chronologiques avec 3 modèles visuels.
// mode: "horizontal" (défilement latéral), "zigzag" (alterné gauche/droite), "arrows" (flèches).
// lineStyle: "fine" (trait fin) ou "feutre" (trait épais style dessiné).

import InlineText from "./InlineText";

export default function TimelineView({ events, onChange, theme, mode = "horizontal", lineStyle = "feutre" }) {
  const isFeutre = lineStyle === "feutre";
  const lineWidth = isFeutre ? 4 : 2;
  const lineDash = isFeutre ? "8 6" : "0";
  const arrowWidth = isFeutre ? 3 : 1.5;

  if (mode === "horizontal") {
    return (
      <div className="overflow-x-auto pb-3 scrollbar-hide">
        <div className="relative flex items-stretch gap-0 min-w-max" style={{ paddingTop: 28 }}>
          {/* Horizontal line */}
          <div
            className="absolute top-7 left-0 right-0"
            style={{
              height: lineWidth,
              background: theme.accent,
              borderRadius: lineWidth,
              opacity: 0.5,
            }}
          />
          {events.map((ev, i) => (
            <div key={i} className="flex flex-col items-center" style={{ width: 160, flexShrink: 0 }}>
              {/* Node */}
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shadow-sm relative z-10 mb-2"
                style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont, border: `3px solid ${theme.pageBg}` }}
              >
                {i + 1}
              </div>
              {/* Card */}
              <div
                className="w-full rounded-lg px-3 py-2 flex-1"
                style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}66`, borderTop: `3px solid ${theme.accent}` }}
              >
                <InlineText
                  value={ev}
                  onChange={(v) => { const ne = [...events]; ne[i] = v; onChange(ne); }}
                  placeholder={`Événement ${i + 1}…`}
                  multiline
                  style={{ color: theme.textColor, fontFamily: theme.font, fontSize: 12, lineHeight: 1.4 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "zigzag") {
    return (
      <div className="relative">
        {/* Central vertical line */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0"
          style={{ width: lineWidth, background: theme.accent, borderRadius: lineWidth, opacity: 0.4 }}
        />
        <div className="space-y-3">
          {events.map((ev, i) => {
            const isLeft = i % 2 === 0;
            return (
              <div key={i} className="flex items-center gap-3" style={{ flexDirection: isLeft ? "row" : "row-reverse" }}>
                {/* Card */}
                <div className="flex-1 rounded-lg px-3 py-2" style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}66`, borderLeft: isLeft ? `3px solid ${theme.accent}` : undefined, borderRight: !isLeft ? `3px solid ${theme.accent}` : undefined }}>
                  <InlineText
                    value={ev}
                    onChange={(v) => { const ne = [...events]; ne[i] = v; onChange(ne); }}
                    placeholder={`Événement ${i + 1}…`}
                    multiline
                    style={{ color: theme.textColor, fontFamily: theme.font, fontSize: 12, lineHeight: 1.4, textAlign: isLeft ? "left" : "right" }}
                  />
                </div>
                {/* Node */}
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shadow-sm relative z-10 flex-shrink-0"
                  style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont, border: `3px solid ${theme.pageBg}` }}
                >
                  {i + 1}
                </div>
                {/* Spacer */}
                <div className="flex-1" />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // mode === "arrows" — sequential cards connected by arrows
  return (
    <div className="space-y-1">
      {events.map((ev, i) => (
        <div key={i}>
          <div
            className="rounded-lg px-3 py-2 flex items-start gap-2.5"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}66`, borderLeft: `4px solid ${theme.accent}` }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shadow-sm flex-shrink-0"
              style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff", fontFamily: theme.titleFont }}
            >
              {i + 1}
            </div>
            <InlineText
              value={ev}
              onChange={(v) => { const ne = [...events]; ne[i] = v; onChange(ne); }}
              placeholder={`Événement ${i + 1}…`}
              multiline
              style={{ color: theme.textColor, fontFamily: theme.font, fontSize: 12, lineHeight: 1.4, flex: 1 }}
            />
          </div>
          {i < events.length - 1 && (
            <div className="flex justify-center py-0.5">
              <svg width="24" height="20" viewBox="0 0 24 20">
                <line x1="12" y1="0" x2="12" y2="14" stroke={theme.accent} strokeWidth={arrowWidth} strokeDasharray={isFeutre ? "6 4" : "0"} strokeLinecap="round" />
                <polygon points="6,12 12,20 18,12" fill={theme.accent} />
              </svg>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}