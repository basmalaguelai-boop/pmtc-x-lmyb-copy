import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { speechProgress, currentSpeechTurn } from "@/lib/tutorSpeechProgress";
import { sceneStarts, findOffset } from "@/lib/eli5Timing";
import { getModel } from "./models.jsx";
import LiveChart from "./LiveChart";

// ── Explication visuelle animée ─────────────────────────────────────────────────
// Le style des vidéos explicatives : un schéma propre sur fond clair, un titre
// manuscrit, un graphique qui se trace en direct, des valeurs et une formule qui
// se mettent à jour, et une ligne de sous-titre qui suit la voix avec les
// mots-clés allumés au moment où ils sont prononcés.
// Tout est continu : la position vient de la voix, rien ne tourne en boucle.

const REPLAY_MS = 9000; // relecture demandée par l'élève
const FALLBACK_MS = 12000; // durée quand la voix ne pilote pas
const WAIT_MS = 1400;
const FRAME_MS = 40; // rafraîchissement du dessin (~25 images/s)

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function ExplainerBlock({ data }) {
  const scenes = useMemo(
    () => (Array.isArray(data?.scenes) ? data.scenes.filter(Boolean) : []),
    [data?.scenes]
  );
  const total = scenes.length;
  const model = useMemo(() => getModel(data?.modele), [data?.modele]);
  const signature = useMemo(() => JSON.stringify(data || {}), [data]);

  const [frame, setFrame] = useState({ p: 0, charPos: 0 });
  const [live, setLive] = useState(false);
  const turnRef = useRef(currentSpeechTurn());
  const followedRef = useRef(false);
  const replayRef = useRef(false);
  const replayStartRef = useRef(0);

  useEffect(() => {
    setFrame({ p: 0, charPos: 0 });
    followedRef.current = false;
    replayRef.current = false;
    turnRef.current = currentSpeechTurn();
  }, [signature]);

  // ── La voix donne la position, le dessin en découle ──
  useEffect(() => {
    let raf = 0;
    const mounted = performance.now();
    let lastLive = null;
    let lastDraw = 0;

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const sp = speechProgress;
      if (!followedRef.current && sp.turn === turnRef.current + 1) turnRef.current = sp.turn;
      const sameTurn = sp.turn === turnRef.current;
      const textLen = Math.max(1, (sp.text || "").length);

      let p = 1;
      let charPos = textLen;
      let isLive = false;
      if (replayRef.current) {
        const d = (now - replayStartRef.current) / REPLAY_MS;
        p = clamp01(d);
        charPos = Math.round(p * textLen);
        isLive = d < 1;
        if (d >= 1) replayRef.current = false;
      } else if (sameTurn && sp.value > 0) {
        followedRef.current = true;
        p = clamp01(sp.value);
        charPos = Math.max(sp.pos || 0, Math.round(p * textLen));
        isLive = sp.value < 1;
      } else if (!followedRef.current) {
        const d = (now - mounted - WAIT_MS) / FALLBACK_MS;
        p = clamp01(d);
        charPos = Math.round(p * textLen);
        isLive = d >= 0 && d < 1;
      }

      if (isLive !== lastLive) {
        lastLive = isLive;
        setLive(isLive);
      }
      // Le dessin se rafraîchit à ~25 images/s pendant l'explication, puis se fige.
      if (isLive && now - lastDraw >= FRAME_MS) {
        lastDraw = now;
        setFrame({ p, charPos });
      } else if (!isLive && lastDraw !== -1) {
        lastDraw = -1;
        setFrame({ p, charPos });
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [signature]);

  const text = speechProgress.text || "";
  const starts = useMemo(() => sceneStarts(scenes, text), [scenes, text]);
  const aligned = starts.length === total && starts.every((v) => v !== null);

  const t = clamp01(frame.p);
  const sceneIdx = aligned
    ? Math.max(0, starts.reduce((acc, s, i) => (frame.charPos >= s ? i : acc), 0))
    : Math.min(Math.max(0, total - 1), Math.floor(t * Math.max(1, total)));
  const scene = scenes[sceneIdx] || {};
  const from = aligned ? starts[sceneIdx] ?? 0 : 0;

  // Mots-clés : allumés quand la voix les a prononcés.
  const keywords = Array.isArray(scene.mots_cles) ? scene.mots_cles.filter(Boolean) : [];
  const said = keywords.map((k) => {
    const at = findOffset(text, k, from);
    return at < 0 ? true : frame.charPos >= at;
  });

  const parts = useMemo(() => {
    const texte = String(scene.texte || "");
    if (!keywords.length) return [{ s: texte, k: -1 }];
    const re = new RegExp(`(${keywords.slice().sort((a, b) => b.length - a.length).map(escapeRe).join("|")})`, "gi");
    return texte
      .split(re)
      .filter((s) => s !== "")
      .map((s) => {
        const idx = keywords.findIndex((k) => k.toLowerCase() === s.toLowerCase());
        return { s, k: idx };
      });
  }, [scene.texte, keywords.join("|")]);

  // Valeurs : les nombres viennent de l'IA, leur évolution vient du modèle.
  const agentVals = Array.isArray(data?.valeurs) ? data.valeurs : [];
  const values = model.values
    ? model.values(t)
    : (model.factors(t) || []).map((f, i) => {
        const a = agentVals[i] || {};
        const base = Number(String(a.valeur ?? "").replace(",", "."));
        const max = Number.isFinite(base) ? base : model.defaults?.[i]?.max ?? 0;
        const unite = a.unite || model.defaults?.[i]?.unite || "";
        const label = a.label || model.defaults?.[i]?.label || "";
        const val = max * f;
        const shown = Math.abs(max) >= 10 ? val.toFixed(0) : val.toFixed(1).replace(".", ",");
        return { label, valeur: unite ? `${shown} ${unite}` : shown };
      });

  const curve = model.curve(t);
  const axis = {
    x: data?.courbe?.x || model.axis?.x,
    y: data?.courbe?.y || model.axis?.y,
  };
  const fiche = data?.fiche || {};
  const notions = Array.isArray(fiche.notions) ? fiche.notions.filter(Boolean) : [];
  const vocabulaire = Array.isArray(fiche.vocabulaire) ? fiche.vocabulaire.filter(Boolean) : [];
  const savants = Array.isArray(fiche.savants) ? fiche.savants.filter(Boolean) : [];

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#E6E4F0] bg-white">
      <div className="flex items-start gap-2 px-3 pt-2">
        <p className="mr-auto font-chalk text-[15px] leading-tight text-[#1F2937]">{data?.titre}</p>
        {!live && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              replayStartRef.current = performance.now();
              replayRef.current = true;
              setFrame({ p: 0, charPos: 0 });
            }}
            title="Rejouer l'explication"
            className="flex shrink-0 items-center gap-1 rounded-full border border-[#E2D9F3] bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#6D28D9] transition hover:bg-[#F5F0FF]"
          >
            <RotateCcw className="h-2.5 w-2.5" /> Rejouer
          </button>
        )}
      </div>

      <div className={`grid gap-1 px-2 pt-1 ${model.schema ? "grid-cols-2" : "grid-cols-1"}`}>
        {model.schema ? (
          <div className="rounded-lg bg-[#FCFCFE]">
            <svg viewBox="0 0 220 140" className="block h-full w-full" role="img" aria-label={data?.titre || "Schéma"}>
              {model.schema(t)}
            </svg>
          </div>
        ) : null}
        <div className="rounded-lg bg-[#FCFCFE]">
          <LiveChart points={curve} axis={axis} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1.5">
        {values.map((v, i) => (
          <span key={`${v.label}-${i}`} className="font-code text-[10px] text-[#4B3F63]">
            <span className="text-[#8B84A3]">{v.label} = </span>
            <span className="font-bold text-[#1F2937]">{v.valeur}</span>
          </span>
        ))}
        {data?.formule ? (
          <span className="ml-auto font-code text-[10px] text-[#7C3AED]">{data.formule}</span>
        ) : null}
      </div>

      <div className="px-3 pb-2">
        <p className="text-[11px] leading-snug text-[#4B4368]">
          {parts.map((part, i) =>
            part.k >= 0 ? (
              <span
                key={i}
                className={
                  said[part.k]
                    ? "rounded bg-[#EDE9FE] px-0.5 font-semibold text-[#5B21B6]"
                    : "text-[#4B4368]"
                }
              >
                {part.s}
              </span>
            ) : (
              <span key={i}>{part.s}</span>
            )
          )}
        </p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#F0EBFA]">
          <div className="h-full rounded-full bg-[#7C3AED]" style={{ width: `${Math.round(t * 100)}%` }} />
        </div>
      </div>

      {(notions.length > 0 || vocabulaire.length > 0 || savants.length > 0) && (
        <details className="border-t border-[#F1EFF8] px-3 py-1.5">
          <summary className="cursor-pointer list-none text-[10px] font-bold text-[#7C3AED]">
            Fiche — notions, vocabulaire, savants
          </summary>
          <div className="space-y-1 pb-1 pt-1.5">
            {notions.length > 0 && (
              <p className="text-[10px] leading-snug text-[#4B4368]">
                <span className="font-bold text-[#1F2937]">Notions liées : </span>
                {notions.join(" · ")}
              </p>
            )}
            {vocabulaire.length > 0 && (
              <p className="text-[10px] leading-snug text-[#4B4368]">
                <span className="font-bold text-[#1F2937]">Vocabulaire : </span>
                {vocabulaire.join(" · ")}
              </p>
            )}
            {savants.length > 0 && (
              <p className="text-[10px] leading-snug text-[#4B4368]">
                <span className="font-bold text-[#1F2937]">Savants : </span>
                {savants.join(" · ")}
              </p>
            )}
          </div>
        </details>
      )}
    </div>
  );
}