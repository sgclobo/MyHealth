// ─────────────────────────────────────────────────────────────────────────────
// useLanguage – hook for reading and changing the app language
// Persists selection to AsyncStorage and updates i18next
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import i18n, {
    LanguageCode,
    SUPPORTED_LANGUAGES,
    storeLanguage,
} from "../i18n";

export function useLanguage() {
  const { i18n: i18nInstance } = useTranslation();
  const currentLanguage = (i18nInstance.language ?? "en") as LanguageCode;

  const changeLanguage = useCallback(async (code: LanguageCode) => {
    await i18n.changeLanguage(code);
    try {
      await storeLanguage(code);
    } catch {
      // Do not block UI language switching if persistence is unavailable.
    }
  }, []);

  const currentLanguageInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) ??
    SUPPORTED_LANGUAGES[0];

  return {
    currentLanguage,
    currentLanguageInfo,
    changeLanguage,
    languages: SUPPORTED_LANGUAGES,
  };
}
