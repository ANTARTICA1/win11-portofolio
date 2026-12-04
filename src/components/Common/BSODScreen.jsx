import React, { useState, useEffect } from 'react';
import { playBSODSound, playStartupChime, playClickSound } from '../../utils/sound';
import { INITIAL_USER } from '../../data/fileSystem';

export const BSODScreen = ({ onClose, onOpenRecruiter, onOpenMail, errorData = null }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    playBSODSound();

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const jump = Math.floor(Math.random() * 24) + 12;
        return Math.min(100, prev + jump);
      });
    }, 450);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleRestart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleRestart = () => {
    playClickSound();
    playStartupChime();
    onClose();
  };

  const stopCode = errorData?.stopCode || 'CRITICAL_PROCESS_DIED';
  const whatFailed = errorData?.whatFailed || 'win11_portfolio.sys';
  const headline = errorData?.headline || 'Your PC ran into a problem and needs to restart.';
  const desc = errorData?.desc || "We're just collecting some error info, and then we'll restart for you.";
  const progressText = `${progress}% complete`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999999,
        backgroundColor: '#0078d7',
        color: '#ffffff',
        fontFamily: "'Segoe UI', -apple-system, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '8vw 12vw',
        userSelect: 'none',
        overflow: 'auto',
        animation: 'fadeIn 0.2s ease-in'
      }}
      onClick={(e) => {
        if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
          // don't restart immediately on text click
        }
      }}
    >
      <div style={{ fontSize: 'clamp(64px, 10vw, 110px)', lineHeight: 1, marginBottom: '24px' }}>
        :(
      </div>

      <h1 style={{ fontSize: 'clamp(20px, 2.5vw, 32px)', fontWeight: 300, lineHeight: 1.35, marginBottom: '24px', maxWidth: '850px' }}>
        {headline}
      </h1>

      <p style={{ fontSize: 'clamp(14px, 1.4vw, 18px)', fontWeight: 300, lineHeight: 1.5, marginBottom: '32px', opacity: 0.95, maxWidth: '800px' }}>
        {desc}
      </p>

      <div style={{ fontSize: 'clamp(16px, 1.8vw, 22px)', fontWeight: 400, marginBottom: '36px' }}>
        {progressText}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '32px', marginBottom: '40px' }}>
        {/* Simulated QR Code SVG */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '10px',
          borderRadius: '6px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
        }}>
          <svg width="108" height="108" viewBox="0 0 24 24" fill="#000000">
            <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm8-2h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm2 2h2v2h-2v-2zm-4 0h2v2h-2v-2zm-6-2h2v2h-2v-2zm0-4h2v2h-2v-2z" />
          </svg>
          <span style={{ fontSize: '9px', color: '#334155', fontWeight: 700, marginTop: '4px' }}>PORTOFOLIO AGUNG</span>
        </div>

        <div style={{ fontSize: 'clamp(12px, 1.1vw, 14.5px)', lineHeight: 1.6, opacity: 0.95 }}>
          <div>For more information about this issue and possible fixes, visit</div>
          <div style={{ marginTop: '4px' }}>
            <span style={{ textDecoration: 'underline', fontWeight: 500 }}>https://portofolio.krisnaartha.my.id</span>
          </div>
          <div style={{ marginTop: '10px' }}>
            Stop code: <strong style={{ letterSpacing: '0.4px' }}>{stopCode}</strong>
          </div>
          <div>
            What failed: <strong style={{ letterSpacing: '0.4px' }}>{whatFailed}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        <button
          type="button"
          onClick={handleRestart}
          style={{
            backgroundColor: '#ffffff',
            color: '#0078d7',
            border: 'none',
            padding: '10px 22px',
            borderRadius: '4px',
            fontSize: '13.5px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Restart Windows (Esc)
        </button>

        {onOpenRecruiter && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onClose();
              onOpenRecruiter();
            }}
            style={{
              backgroundColor: 'transparent',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.45)',
              padding: '10px 20px',
              borderRadius: '4px',
              fontSize: '13.5px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Buka CV
          </button>
        )}
      </div>
    </div>
  );
};

