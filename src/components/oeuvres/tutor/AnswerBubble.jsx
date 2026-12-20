import { BookOpen } from "lucide-react";

const CITE_RE = /(\[\[\s*p\.?\s*\d+\s*\]\]|\[\s*p\.?\s*\d+\s*\])/g;
const CITE_TOKEN = /^\[\[?\s*p\.?\s*(\d+)\s*\]\]?$/;

// Palette pastel unique : crème = citation exacte du livre, violet très doux = badges.
const QUOTE_BG = "#FFF3C4";
const BADGE_BG = "#EAE6FF";
const BADGE_TEXT = "#5B4B7A";
const BADGE_BORDER = "#DAD2F5";

// Texte explicatif brut : aucune balise de couleur, aucune emphase parasite.
const clean = (s) => String(s ?? "").replace(/\*\*|__|`/g, "");

function QuoteMark({ children }) {
  return (
    <mark
      className="rounded px-1 py-[1px] box-decoration-clone"
      style={{ background: QUOTE_BG, color: "#3B2E52" }}
    >
      {children}
    </mark>
  );
}

// Badge de source cliquable : « p. 14 » si la page est indexée, sinon le repère
// textuel (Acte I, scène 4 / Prologue…). Ouvre toujours le lecteur de source.
export function SourceBadge({ page, location, onClick }) {
  const hasPage = Number(page) > 0;
  const label = hasPage ? `p. ${page}` : (location || "Extrait");
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Ouvrir la source — ${label}`}
      className="inline-flex items-center gap-1 mx-1 px-2 py-[2px] rounded-full text-[10px] font-bold align-middle transition hover:scale-105 hover:shadow-sm"
      style={{ background: BADGE_BG, color: BADGE_TEXT, border: `1px solid ${BADGE_BORDER}` }}
    >
      <BookOpen className="w-2.5 h-2.5" /> {label}
    </button>
  );
}

function renderChips(text, onOpenSource, keyPrefix) {
  return String(text).split(CITE_RE).filter((p) => p !== "").map((part, i) => {
    const m = part.match(CITE_TOKEN);
    if (m) {
      const page = Number(m[1]);
      return <SourceBadge key={`${keyPrefix}-c${i}`} page={page} onClick={() => onOpenSource({ page })} />;
    }
    return <span key={`${keyPrefix}-t${i}`}>{clean(part)}</span>;
  });
}

function SourcesRow({ sources, onOpenSource }) {
  if (!sources?.length) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap pt-2 mt-2" style={{ borderTop: "1px solid #F3EDFB" }}>
      <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "#9A8AB4" }}>Sources</span>
      {sources.map((s, i) => (
        <SourceBadge key={i} page={s.page} location={s.location} onClick={() => onOpenSource({ page: s.page, quote: s.quote, location: s.location })} />
      ))}
    </div>
  );
}

// Réponse du tuteur en puces aérées : concept ➔ analyse ➔ citation ➔ badge source.
// Seule la CITATION EXACTE est surlignée, d'un bloc homogène — jamais un mot isolé.
export default function AnswerBubble({ message, onOpenSource }) {
  const points = message.points || [];

  if (!points.length) {
    return (
      <div className="rounded-2xl px-3.5 py-3 space-y-1" style={{ background: "#FFFFFF", border: "1px solid #EADFF9" }}>
        {String(message.content || "").split("\n").map((raw, i) => (
          <p key={i} className="font-body text-[13px] leading-relaxed" style={{ color: "#3B2E52" }}>
            {renderChips(raw.trim(), onOpenSource, `t${i}`)}
          </p>
        ))}
        <SourcesRow sources={message.sources} onOpenSource={onOpenSource} />
      </div>
    );
  }

  return (
    <div className="rounded-2xl px-3.5 py-3.5" style={{ background: "#FFFFFF", border: "1px solid #EADFF9" }}>
      <div className="space-y-4">
        {points.map((p, i) => (
          <div key={i} className="space-y-1.5" style={{ borderLeft: "2px solid #F0E7FB", paddingLeft: 10 }}>
            <p className="font-body text-[13px] font-semibold leading-snug" style={{ color: "#3B2E52" }}>
              <span className="mr-1 font-bold" style={{ color: "#A483E2" }}>➜</span>
              {clean(p.concept)}
            </p>

            <p className="font-body text-[12.5px] leading-relaxed" style={{ color: "#5B4C78" }}>
              <span className="mr-1" style={{ color: "#C4AEF0" }}>➔</span>
              {clean(p.analysis)}
            </p>

            {(p.quote || p.page || p.location) && (
              <p className="font-body text-[12.5px] leading-relaxed" style={{ color: "#5B4C78" }}>
                <span className="mr-1" style={{ color: "#C4AEF0" }}>➔</span>
                {p.quote && <QuoteMark>« {clean(p.quote)} »</QuoteMark>}
                <SourceBadge page={p.page} location={p.location} onClick={() => onOpenSource(p)} />
              </p>
            )}
          </div>
        ))}
      </div>

      <SourcesRow sources={message.sources} onOpenSource={onOpenSource} />
    </div>
  );
}