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
      source: nextLang === 'en' ? 'Settings' : 'Pengaturan',
      title: nextLang === 'en' ? 'English' : 'Bahasa Indonesia',
      body: nextLang === 'en'
        ? 'Display language updated.'
        : 'Bahasa tampilan diperbarui.'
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
          className="anim-flyout"
          style={{
            position: 'fixed',
            right: '16px',
            bottom: 'calc(var(--taskbar-height, 48px) + 12px)',
            zIndex: 100020,
            width: '276px',
            maxWidth: 'calc(100vw - 32px)',
            padding: '12px 14px 13px',
            borderRadius: '8px',
            backgroundColor: 'rgba(36, 36, 38, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            color: '#f8fafc',
            fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 500 }}>
              {toast.source}
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              style={{
                border: 'none',
                background: 'transparent',
                color: '#9ca3af',
                fontSize: '13px',
                lineHeight: 1,
                padding: '0 2px',
                cursor: 'pointer'
              }}
            >
              x
            </button>
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff', lineHeight: 1.3 }}>
            {toast.title}
          </div>
          <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '2px', lineHeight: 1.35 }}>
            {toast.body}
          </div>
        </div>
      )}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
