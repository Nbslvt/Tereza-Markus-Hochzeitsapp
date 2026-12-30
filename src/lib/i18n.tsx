import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  type Language,
  LANGUAGES,
  TRANSLATIONS,
  type TranslationPack,
} from './translations';

const LANG_STORAGE_KEY = 'tm_wedding_lang_v1';

function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'de';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'de' || saved === 'cs' || saved === 'it' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }

  const browserLang = (window.navigator.language || '').toLowerCase();
  if (browserLang.startsWith('cs') || browserLang.startsWith('sk')) return 'cs';
  if (browserLang.startsWith('it')) return 'it';
  if (browserLang.startsWith('en')) return 'en';
  return 'de';
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  locale: string;
  copy: TranslationPack;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => detectInitialLanguage());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const option = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
    return {
      language,
      setLanguage: setLanguageState,
      locale: option.locale,
      copy: TRANSLATIONS[language],
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
