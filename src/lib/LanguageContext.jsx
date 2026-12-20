// Language context — provides current language + t() function across the app.
// setLang() persists to localStorage and sets document direction (RTL for Arabic).

import { createContext, useState, useContext, useCallback, useEffect } from "react";
import { TRANSLATIONS } from "./translations";
import { PLANNER_T } from "./plannerTranslations";

const fallbackT = (key) => key;
const LanguageContext = createContext({ lang: "fr", setLang: () => {}, scope: "interface", setScope: () => {}, t: fallbackT });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem("app_language") || "fr");
  // Périmètre de traduction : "interface" (UI seulement) ou "all" (UI + fiches + tuteur IA).
  const [scope, setScopeState] = useState(() => localStorage.getItem("app_translation_scope") || "interface");

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((newLang) => {
    localStorage.setItem("app_language", newLang);
    setLangState(newLang);
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = newLang;
  }, []);

  const setScope = useCallback((newScope) => {
    localStorage.setItem("app_translation_scope", newScope);
    setScopeState(newScope);
  }, []);

  const t = useCallback((key, vars) => {
    let str = TRANSLATIONS[lang]?.[key] || PLANNER_T[lang]?.[key] || TRANSLATIONS.fr[key] || PLANNER_T.fr[key] || key;
    if (vars && typeof str === "string") {
      str = str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    }
    return str;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, scope, setScope, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}