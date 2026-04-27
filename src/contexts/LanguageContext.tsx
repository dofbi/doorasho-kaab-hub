import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from "react";
import { Language, getTranslation } from "@/i18n";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

const STORAGE_KEY = "doorasho-kaab-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "so") {
        return stored;
      }
    }
    return "so";
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    // Update document lang attribute for accessibility
    document.documentElement.lang = language === "so" ? "so" : "en";
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const t = useCallback(
    (key: string): string => {
      return getTranslation(key, language);
    },
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (context === null) {
    // Fallback: provider not mounted yet (e.g. during HMR or in isolated trees).
    // Return a safe no-op shape using the default language so consumers don't crash.
    return {
      language: "so",
      setLanguage: () => {},
      t: (key: string) => getTranslation(key, "so"),
    };
  }
  return context;
}
