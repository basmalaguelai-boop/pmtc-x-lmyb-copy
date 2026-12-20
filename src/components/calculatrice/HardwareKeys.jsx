// Touches physiques du boîtier : touche biseautée + pad directionnel circulaire
import { motion } from "framer-motion";
import { KEY_STYLES, BEVEL } from "@/lib/ti84Keys";

export function Key({ k, secondActive, alphaActive, onPress }) {
  const st = KEY_STYLES[k.type] || KEY_STYLES.func;
  const lit2nd = k.id === "2nd" && secondActive;
  const litAlpha = k.id === "alpha" && alphaActive;
  const bgTop = lit2nd ? "#6BAEF5" : litAlpha ? "#6DDB71" : st.top;
  const bgBot = lit2nd ? "#4A8CD8" : litAlpha ? "#4DB551" : st.bot;
  const labelColor = lit2nd || litAlpha ? "#FFFFFF" : st.text;
  return (
    <motion.button
      whileTap={{ scale: 0.93, y: 0.5 }}
      transition={{ duration: 0.08 }}
      onClick={() => onPress(k)}
      className="relative flex flex-col items-center justify-center select-none"
      style={{
        background: `linear-gradient(180deg, ${bgTop} 0%, ${bgBot} 100%)`,
        color: st.text,
        border: `1px solid ${st.border}`,
        borderRadius: 5,
        boxShadow: BEVEL,
        height: 32,
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {k.sub && (
        <span
          className="absolute top-[2px] left-1/2 -translate-x-1/2 leading-none whitespace-nowrap"
          style={{ color: "#0059B3", fontSize: 6, fontWeight: 700 }}
        >
          {k.sub}
        </span>
      )}
      {k.al && (
        <span className="absolute top-[2px] right-[3px] leading-none" style={{ color: "#1B8A1B", fontSize: 6, fontWeight: 700 }}>
          {k.al}
        </span>
      )}
      <span
        className="leading-none"
        style={{ fontSize: k.label.length > 4 ? 8 : k.label.length > 2 ? 10 : 12, marginTop: k.sub || k.al ? 5 : 0, color: labelColor }}
      >
        {k.label}
      </span>
    </motion.button>
  );
}

export function DPad({ onPress }) {
  const arrowBtn = "absolute flex items-center justify-center transition active:brightness-75";
  const arrowStyle = {
    color: "#333",
    fontSize: 11,
    fontWeight: 700,
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
    lineHeight: 1,
    zIndex: 10,
  };
  return (
    <div className="flex items-center justify-center" style={{ height: 40 }}>
      <div className="relative" style={{ width: 40, height: 40 }}>
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: "linear-gradient(180deg, #F4F3EE 0%, #D6D3CB 100%)",
            border: "1px solid #B3B0A7",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 2px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.2)",
          }}
        />
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: 12,
            height: 12,
            background: "linear-gradient(180deg, #DCD9D1 0%, #BDB9B0 100%)",
            border: "1px solid #A9A69D",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6)",
          }}
        />
        <button onClick={() => onPress({ id: "up" })} className={arrowBtn} style={{ ...arrowStyle, top: 0, left: "50%", transform: "translateX(-50%)", width: 22, height: 18 }}>▲</button>
        <button onClick={() => onPress({ id: "down" })} className={arrowBtn} style={{ ...arrowStyle, bottom: 0, left: "50%", transform: "translateX(-50%)", width: 22, height: 18 }}>▼</button>
        <button onClick={() => onPress({ id: "left" })} className={arrowBtn} style={{ ...arrowStyle, left: 0, top: "50%", transform: "translateY(-50%)", width: 18, height: 22 }}>◀</button>
        <button onClick={() => onPress({ id: "right" })} className={arrowBtn} style={{ ...arrowStyle, right: 0, top: "50%", transform: "translateY(-50%)", width: 18, height: 22 }}>▶</button>
      </div>
    </div>
  );
}