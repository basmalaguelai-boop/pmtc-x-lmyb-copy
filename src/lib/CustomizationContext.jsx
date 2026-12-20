// CustomizationContext — student-tunable accent palette for the activity grid
// (Duolingo/Forest-style cute UI). Persisted to localStorage.

import { createContext, useContext, useState, useEffect } from "react";

const CustomizationContext = createContext(null);
export const useCustomization = () => useContext(CustomizationContext);

export const ACTIVITY_PALETTES = {
  violet: { id: "violet", name: "Violette", flame: "#8B5CF6", cell: "#8B5CF6", glow: "#EDE9FE" },
  rose: { id: "rose", name: "Rose", flame: "#F43F5E", cell: "#FB7185", glow: "#FFE4E6" },
  emerald: { id: "emerald", name: "Émeraude", flame: "#10B981", cell: "#34D399", glow: "#D1FAE5" },
  amber: { id: "amber", name: "Ambre", flame: "#F59E0B", cell: "#FBBF24", glow: "#FEF3C7" },
  sky: { id: "sky", name: "Ciel", flame: "#0EA5E9", cell: "#38BDF8", glow: "#E0F2FE" },
};

export function CustomizationProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("custom_activity_theme") || "violet");
  useEffect(() => { localStorage.setItem("custom_activity_theme", theme); }, [theme]);
  const palette = ACTIVITY_PALETTES[theme] || ACTIVITY_PALETTES.violet;
  return (
    <CustomizationContext.Provider value={{ theme, setTheme, palette, palettes: ACTIVITY_PALETTES }}>
      {children}
    </CustomizationContext.Provider>
  );
}