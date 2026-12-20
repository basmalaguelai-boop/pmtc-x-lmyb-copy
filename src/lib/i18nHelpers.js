// Shared i18n helpers — scope-aware translation + AI language directives.
// Used across all pages to ensure the selected language + scope apply globally.

import { useLanguage } from "./LanguageContext";

// Re-export the full i18n state for convenience (lang, scope, t, setLang, setScope).
export function useI18n() {
  return useLanguage();
}

// Language names in the target language (for AI prompts).
const LANG_NAMES = {
  fr: "français",
  en: "English",
  ar: "العربية",
  de: "Deutsch",
  es: "español",
};

/**
 * Returns a directive string to append to AI prompts.
 * - scope "interface": empty (AI responds in French — default behavior).
 * - scope "all": instructs the AI to respond in the selected language.
 */
export function getAILanguageDirective(scope, lang) {
  if (scope === "all" && lang && lang !== "fr") {
    const name = LANG_NAMES[lang] || lang;
    return `\n\nIMPORTANT: Réponds et explique uniquement en ${name}. Toutes tes explications, exemples et messages doivent être en ${name}.`;
  }
  return "";
}

/**
 * Returns the language name for the given code (for UI display).
 */
export function getLanguageName(lang) {
  return LANG_NAMES[lang] || lang;
}

/**
 * Scope-aware content translation flag.
 * Returns true if library/AI content should be translated (scope "all" + non-French).
 */
export function shouldTranslateContent(scope, lang) {
  return scope === "all" && lang && lang !== "fr";
}