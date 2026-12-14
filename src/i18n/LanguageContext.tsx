import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'fa';

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  isFa: boolean;
  t: (en: string, fa: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  isFa: false,
  t: (en) => en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('the-infinite-lang');
      if (saved === 'fa' || saved === 'en') return saved;
    }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    window.localStorage.setItem('the-infinite-lang', lang);
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const t = (en: string, fa: string) => (lang === 'fa' ? fa : en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, isFa: lang === 'fa', t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
