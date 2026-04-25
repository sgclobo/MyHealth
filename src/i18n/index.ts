// ─────────────────────────────────────────────────────────────────────────────
// i18n configuration – initialises i18next with 4 language bundles
// Languages: English (en), Tetum (tet), Portuguese (pt), Indonesian (id)
// ─────────────────────────────────────────────────────────────────────────────
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import id from "./locales/id.json";
import pt from "./locales/pt.json";
import tet from "./locales/tet.json";

export const LANGUAGE_KEY = "@myhealth_language";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧", nativeLabel: "English" },
  { code: "tet", label: "Tetum", flag: "🇹🇱", nativeLabel: "Tetum" },
  { code: "pt", label: "Portuguese", flag: "🇵🇹", nativeLabel: "Português" },
  {
    code: "id",
    label: "Indonesian",
    flag: "🇮🇩",
    nativeLabel: "Bahasa Indonesia",
  },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

// Fallback storage used when AsyncStorage native module is unavailable.
let volatileLanguage: LanguageCode | null = null;

export async function getStoredLanguage(): Promise<LanguageCode> {
  if (volatileLanguage) return volatileLanguage;
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
      return stored as LanguageCode;
    }
  } catch {
    // fall through to default
  }
  return "en";
}

export async function storeLanguage(code: LanguageCode): Promise<void> {
  volatileLanguage = code;
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, code);
  } catch {
    // In some preview/dev environments AsyncStorage native module is unavailable.
    // Keep language in-memory so the app still works without crashing.
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    tet: { translation: tet },
    pt: { translation: pt },
    id: { translation: id },
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
