import { useRef, useState } from "react";
import { Lightbulb, PenLine, Highlighter, ArrowUp } from "lucide-react";

// Champ de saisie de l'atelier — reprend la pastille compacte qui s'ouvre au
// focus : étoiles pastel, placeholder animé, envoi rond au survol.
export default function StudioComposer({
  value,
  onChange,
  onSubmit,
  loading,
  placeholder,
  samples = [],
  onGradeMode,
  highlightOn,
  onToggleHighlight,
}) {
  const boxRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [sampleIndex, setSampleIndex] = useState(0);
  const hasText = value.trim().length > 0;

  function fillSample() {
    if (!samples.length) return;
    onChange(samples[sampleIndex % samples.length]);
    setSampleIndex((i) => i + 1);
    setExpanded(true);
  }

  function submit() {
    if (!hasText || loading) return;
    onSubmit();
  }

  return (
    <div
      ref={boxRef}
      className={`relative mx-auto w-full transition-all duration-300 ${expanded ? "max-w-full" : "max-w-[560px]"}`}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!boxRef.current?.contains(e.relatedTarget) && !hasText) setExpanded(false);
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300 ${expanded ? "opacity-100" : "opacity-0"}`}
        style={{ background: "linear-gradient(160deg, #FEF0E6 0%, #FFF9EE 46%, #FDE6EE 100%)" }}
      />

      <div className={`relative transition-all duration-300 ${expanded ? "p-2" : "p-0"}`}>
        <div
          className={`flex items-center gap-2.5 bg-white transition-all duration-300 ${
            expanded ? "rounded-2xl border border-transparent" : "rounded-2xl border border-[#FDD5E4]"
          } ${!expanded && hasText ? "shadow-[0_4px_8px_rgba(199,199,199,0.25)]" : ""}`}
          style={{ padding: "8px 8px 8px 12px" }}
        >
          {/* Étoiles pastel */}
          <svg className="shrink-0" width="28" height="22" viewBox="0 0 28 22" aria-hidden="true">
            <defs>
              <linearGradient id="studio-spark" gradientUnits="userSpaceOnUse" x1="1" y1="1" x2="25" y2="20.5">
                <stop offset="0" stopColor="#FCAF87" />
                <stop offset="0.52" stopColor="#F192AE" />
                <stop offset="1" stopColor="#B9A3DF" />
              </linearGradient>
            </defs>
            <path fill="url(#studio-spark)" d="M9,1 C10.6,7.4 10.6,7.4 17,9 C10.6,10.6 10.6,10.6 9,17 C7.4,10.6 7.4,10.6 1,9 C7.4,7.4 7.4,7.4 9,1Z" />
            <path fill="url(#studio-spark)" opacity="0.85" d="M20.55,10.5 C21.45,14.1 21.45,14.1 25.05,15 C21.45,15.9 21.45,15.9 20.55,19.5 C19.65,15.9 19.65,15.9 16.05,15 C19.65,14.1 19.65,14.1 20.55,10.5Z" />
          </svg>

          <div className="relative min-w-0 flex-1">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className="w-full border-none bg-transparent p-0 font-body text-[15px] text-[#2A1F45] outline-none placeholder:text-[#909090]"
            />
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={loading}
            aria-label="Générer"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-all duration-200 ${
              hasText ? "hover:rounded-full hover:text-[#2A1F45]" : ""
            } ${loading ? "opacity-60" : ""}`}
            style={{ background: hasText ? "radial-gradient(circle at 38% 32%, #FFCFB2, #F8ADBC)" : "#2A1F45", color: hasText ? "#2A1F45" : "#fff" }}
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <ArrowUp className="h-4 w-4" strokeWidth={2.6} />
            )}
          </button>
        </div>

        {/* Actions — visibles quand le champ est ouvert */}
        <div
          className={`grid transition-all duration-300 ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          aria-hidden={!expanded}
        >
          <div className="overflow-hidden">
            <div className="flex items-center gap-1 px-1 pt-2.5 pb-0.5">
              <button
                type="button"
                onClick={fillSample}
                title="Charger un exemple de sujet"
                aria-label="Charger un exemple de sujet"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4B4560] transition hover:bg-white/70 hover:text-[#2A1F45]"
              >
                <Lightbulb className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={onGradeMode}
                title="Corriger mon essai"
                aria-label="Corriger mon essai"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4B4560] transition hover:bg-white/70 hover:text-[#2A1F45]"
              >
                <PenLine className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={onToggleHighlight}
                title="Surligner les dates et les termes"
                aria-label="Surligner les dates et les termes"
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white/70 ${
                  highlightOn ? "bg-white/80 text-[#7C3AED]" : "text-[#4B4560] hover:text-[#2A1F45]"
                }`}
              >
                <Highlighter className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <span className="ml-auto pr-1 font-body text-[10px] text-[#8B7FA8]">
                Exemple · corriger · surligner
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}