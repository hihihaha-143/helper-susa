import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ru from "./locales/ru.json";

const STORAGE_KEY = "susa-language";
const supportedLanguages = ["ru", "en"] as const;

export type AppLanguage = (typeof supportedLanguages)[number];

function getInitialLanguage(): AppLanguage {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "ru" || stored === "en") {
      return stored;
    }
  } catch {
    // Storage is optional; fall back to the default.
  }

  return "ru";
}

void i18n.use(initReactI18next).init({
  resources: {
    ru: { translation: ru },
    en: { translation: en },
  },
  lng: getInitialLanguage(),
  fallbackLng: "ru",
  supportedLngs: supportedLanguages,
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

i18n.on("languageChanged", (language) => {
  const normalized: AppLanguage = language.startsWith("en") ? "en" : "ru";
  document.documentElement.lang = normalized;

  try {
    localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Preference persistence is nice to have, not critical.
  }
});

export { i18n };
