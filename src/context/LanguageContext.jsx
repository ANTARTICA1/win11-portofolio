import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const LanguageContext = createContext({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  t: (idText) => idText
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('ak_lang_v1');
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const setLang = useCallback((nextLang) => {
    const clean = nextLang === 'en' ? 'en' : 'id';
    setLangState(clean);
    try {
      localStorage.setItem('ak_lang_v1', clean);
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'id' ? 'en' : 'id';
      try {
        localStorage.setItem('ak_lang_v1', next);
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((idText, enText) => {
    return lang === 'en' && enText !== undefined ? enText : idText;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
