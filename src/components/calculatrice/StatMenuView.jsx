import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

const EDIT_ITEMS = ["1:Edit...", "2:SortA(", "3:SortD(", "4:ClrList", "5:SetUpEditor"];
const CALC_ITEMS = ["1:1-Var Stats", "2:2-Var Stats", "3:Med-Med", "4:LinReg(ax+b)", "5:QuadReg", "6:ExpReg"];
const TEST_ITEMS = ["1:Z-Test...", "2:T-Test...", "3:2-SampTTest...", "4:1-PropZTest...", "5:χ²-Test", "6:ZInterval...", "7:TInterval..."];

export default function StatMenuView({ col, sel }) {
  const tabs = ["EDIT", "CALC", "TESTS"];
  const items = col === 0 ? EDIT_ITEMS : col === 1 ? CALC_ITEMS : TEST_ITEMS;
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK }}>
      <div className="flex gap-3 mb-1.5" style={{ borderBottom: "1px solid #B8C8B8", paddingBottom: 2 }}>
        {tabs.map((t, i) => (
          <span key={t} style={{ fontWeight: col === i ? 700 : 400, color: col === i ? LCD_BLUE : LCD_GRAY, fontSize: 8 }}>
            {t}
          </span>
        ))}
      </div>
      {items.map((it, i) => (
        <motion.div
          key={it}
          animate={i === sel ? { backgroundColor: LCD_BLUE } : {}}
          style={{
            padding: "1.5px 4px",
            color: i === sel ? "#FFF" : LCD_DARK,
            borderRadius: 2,
            marginBottom: 1,
          }}
        >
          {it}
        </motion.div>
      ))}
      <p style={{ fontSize: 6.5, color: LCD_GRAY, marginTop: 3 }}>← → EDIT / CALC / TESTS</p>
    </div>
  );
}