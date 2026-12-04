import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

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
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showLangToast = useCallback((nextLang) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      code: nextLang === 'en' ? 'ENG' : 'IND',
      title: nextLang === 'en' ? 'System Language' : 'Bahasa Sistem',
      body: nextLang === 'en'
        ? 'Switched to English (EN)'
        : 'Diubah ke Bahasa Indonesia (ID)'
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const setLang = useCallback((nextLang) => {
    const clean = nextLang === 'en' ? 'en' : 'id';
    setLangState(clean);
    showLangToast(clean);
    try {
      localStorage.setItem('ak_lang_v1', clean);
    } catch {}
  }, [showLangToast]);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'id' ? 'en' : 'id';
      showLangToast(next);
      try {
        localStorage.setItem('ak_lang_v1', next);
      } catch {}
      return next;
    });
  }, [showLangToast]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const t = useCallback((idText, enText) => {
    return lang === 'en' && enText !== undefined ? enText : idText;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          onClick={() => setToast(null)}
          style={{
            position: 'fixed',
            right: '16px',
            bottom: '60px',
            zIndex: 100020,
            minWidth: '250px',
            maxWidth: '320px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '11px 14px',
            borderRadius: '8px',
            backgroundColor: 'rgba(30, 32, 40, 0.96)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderLeft: '3px solid var(--accent-color, #0078d4)',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.48)',
            backdropFilter: 'blur(16px)',
            color: '#f8fafc',
            fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
            cursor: 'pointer'
          }}
        >
          <div
            style={{
              minWidth: '36px',
              height: '28px',
              borderRadius: '5px',
              backgroundColor: 'rgba(0, 120, 212, 0.22)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#7dd3fc',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {toast.code}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#ffffff', lineHeight: 1.25 }}>
              {toast.title}
            </div>
            <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginTop: '2px', lineHeight: 1.3 }}>
              {toast.body}
            </div>
          </div>
        </div>
      )}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
