import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Award, Download, Gift, RotateCcw, X, Check } from 'lucide-react';
import { playClickSound, playKonamiFanfare } from '../../utils/sound';
import './VictoryRewardModal.css';

const GAME_PREFIX = {
  codebreaker: 'CB',
  solitaire: 'SOL',
  chess: 'CHS'
};

const formatDateId = (date) => {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
};

// Draws a crisp 1200x800 editorial certificate onto an offscreen canvas and downloads PNG
const downloadCertificatePng = ({
  recipientName,
  awardTitle,
  gameTitle,
  modeLabel,
  metricLabel,
  metricValue,
  summaryText,
  dateStr,
  certId,
  gameKey
}) => {
  const width = 1200;
  const height = 800;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Paper background
  ctx.fillStyle = '#faf8f3';
  ctx.fillRect(0, 0, width, height);

  // Subtle top accent bar
  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, width, 10);

  // Outer antique gold frame
  ctx.strokeStyle = '#c5a56b';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 42, width - 72, height - 84);

  // Inner dark hairline frame
  ctx.strokeStyle = '#d8d1c2';
  ctx.lineWidth = 1;
  ctx.strokeRect(48, 54, width - 96, height - 108);

  // Corner ornaments
  const cornerLen = 18;
  const corners = [
    [36, 42, 1, 1],
    [width - 36, 42, -1, 1],
    [36, height - 42, 1, -1],
    [width - 36, height - 42, -1, -1]
  ];
  ctx.strokeStyle = '#1e2430';
  ctx.lineWidth = 3;
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  });

  // Top label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b6f3d';
  ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('AGUNG KRISNA PORTFOLIO  ·  WINDOWS 11 EDITION', width / 2, 118);

  // Main certificate heading
  ctx.fillStyle = '#1e2430';
  ctx.font = '700 44px Georgia, "Times New Roman", serif';
  ctx.fillText('SERTIFIKAT PENCAPAIAN', width / 2, 178);

  // Thin divider under title
  ctx.strokeStyle = '#c5a56b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, 202);
  ctx.lineTo(width / 2 + 90, 202);
  ctx.stroke();

  // Presented to
  ctx.fillStyle = '#5c6472';
  ctx.font = '400 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Diberikan dengan bangga kepada', width / 2, 255);

  // Recipient Name
  const safeName = (recipientName || 'Pengunjung Terhormat').trim();
  ctx.fillStyle = '#141820';
  ctx.font = '700 48px Georgia, "Times New Roman", serif';
  ctx.fillText(safeName, width / 2, 322, width - 200);

  // Name underline
  ctx.strokeStyle = '#d8d1c2';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 342);
  ctx.lineTo(width / 2 + 220, 342);
  ctx.stroke();

  // Award subtitle
  ctx.fillStyle = '#8b6f3d';
  ctx.font = '600 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(awardTitle.toUpperCase(), width / 2, 392);

  // Summary line
  ctx.fillStyle = '#47505e';
  ctx.font = '400 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText(summaryText, width / 2, 432, width - 220);

  // 3-column metrics strip
  const boxY = 474;
  const boxW = 920;
  const boxH = 88;
  const boxX = (width - boxW) / 2;

  ctx.fillStyle = '#f2eee4';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#dfd8c8';
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const cols = [
    { label: 'PERMAINAN', val: `${gameTitle} (${modeLabel})` },
    { label: metricLabel.toUpperCase(), val: metricValue },
    { label: 'TANGGAL', val: dateStr }
  ];
  const colW = boxW / 3;
  cols.forEach((col, idx) => {
    const center = boxX + colW * idx + colW / 2;
    if (idx > 0) {
      ctx.strokeStyle = '#dfd8c8';
      ctx.beginPath();
      ctx.moveTo(boxX + colW * idx, boxY + 16);
      ctx.lineTo(boxX + colW * idx, boxY + boxH - 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a818f';
    ctx.font = '600 12px "Segoe UI", Arial, sans-serif';
    ctx.fillText(col.label, center, boxY + 34);

    ctx.fillStyle = '#1e2430';
    ctx.font = '600 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText(col.val, center, boxY + 64, colW - 24);
  });

  // Bottom Left: Seal + ID
  const sealX = 180;
  const sealY = 656;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#1e2430';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 31, 0, Math.PI * 2);
  ctx.strokeStyle = '#c5a56b';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#faf8f3';
  ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('VERIFIED', sealX, sealY + 5);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7a818f';
  ctx.font = '600 12px Consolas, monospace';
  ctx.fillText(`ID: ${certId}`, sealX + 54, sealY - 4);
  ctx.fillStyle = '#47505e';
  ctx.font = '400 13px "Segoe UI", Arial, sans-serif';
  ctx.fillText('portofolio.krisnaartha.my.id', sealX + 54, sealY + 16);

  // Bottom Right: Signature
  const sigCenter = width - 250;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e2430';
  ctx.font = 'italic 600 28px Georgia, "Times New Roman", serif';
  ctx.fillText('Agung Krisna', sigCenter, 650);

  ctx.strokeStyle = '#c5a56b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sigCenter - 110, 664);
  ctx.lineTo(sigCenter + 110, 664);
  ctx.stroke();

  ctx.fillStyle = '#5c6472';
  ctx.font = '500 13px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Agung Krisna  ·  Software Engineer', sigCenter, 688);

  // Trigger download
  const link = document.createElement('a');
  link.download = `sertifikat-${gameKey}-${certId.toLowerCase()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const VictoryRewardModal = ({
  isOpen,
  gameKey = 'codebreaker',
  gameTitle = 'Code Breaker',
  awardTitle = 'Penakluk Tantangan',
  modeLabel = 'Standar',
  metricLabel = 'Hasil',
  metricValue = '-',
  summaryText = '',
  onClose,
  onPlayAgain
}) => {
  const [stage, setStage] = useState('gift'); // 'gift' | 'certificate'
  const [recipientName, setRecipientName] = useState(() => {
    try {
      return localStorage.getItem('ak_cert_name_v1') || '';
    } catch {
      return '';
    }
  });
  const [downloaded, setDownloaded] = useState(false);
  const [burstActive, setBurstActive] = useState(false);

  const canvasRef = useRef(null);

  const certId = useMemo(() => {
    const prefix = GAME_PREFIX[gameKey] || 'WIN';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `AK-${prefix}-${rand}`;
  }, [gameKey, isOpen]);

  const dateStr = useMemo(() => formatDateId(new Date()), [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setStage('gift');
      setDownloaded(false);
      setBurstActive(false);
    }
  }, [isOpen]);

  // Lightweight, auto-terminating celebratory burst (0% CPU after ~2.2s)
  useEffect(() => {
    if (!burstActive || !isOpen) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setBurstActive(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const colors = ['#c5a56b', '#0078d4', '#16a34a', '#e5c98d', '#f3f4f6'];
    const cx = rect.width / 2;
    const cy = rect.height * 0.42;

    const particles = Array.from({ length: 44 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      };
    });

    let rafId = null;
    const startTime = performance.now();

    const frame = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, rect.width, rect.height);

      let alive = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.985;
        p.rot += p.vrot;
        if (elapsed > 1100) {
          p.life -= 0.025;
        }
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive && elapsed < 2400) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        setBurstActive(false);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [burstActive, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOpenGift = () => {
    playKonamiFanfare();
    setStage('certificate');
    setBurstActive(true);
  };

  const handleNameChange = (e) => {
    const val = e.target.value.slice(0, 36);
    setRecipientName(val);
    try {
      localStorage.setItem('ak_cert_name_v1', val);
    } catch {}
  };

  const handleDownload = () => {
    playClickSound();
    downloadCertificatePng({
      recipientName: recipientName.trim() || 'Pengunjung Terhormat',
      awardTitle,
      gameTitle,
      modeLabel,
      metricLabel,
      metricValue,
      summaryText,
      dateStr,
      certId,
      gameKey
    });
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div className="vr-overlay" onClick={onClose}>
      {burstActive && <canvas ref={canvasRef} className="vr-burst-canvas" aria-hidden="true" />}

      <div
        className={`vr-modal ${stage === 'certificate' ? 'is-cert' : 'is-gift'}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Hadiah kemenangan ${gameTitle}`}
        onClick={(e) => e.stopPropagation()}
      >
        {stage === 'gift' && (
          <button
            type="button"
            className="vr-close-btn"
            onClick={() => { playClickSound(); onClose?.(); }}
            aria-label="Tutup"
            title="Tutup"
          >
            <X size={16} />
          </button>
        )}

        {stage === 'gift' ? (
          <div className="vr-gift-stage">
            <div className="vr-gift-emblem" onClick={handleOpenGift} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpenGift(); }}>
              <div className="vr-gift-seal">
                <Gift size={32} strokeWidth={1.75} />
              </div>
            </div>

            <div className="vr-gift-kicker">Tantangan Selesai</div>
            <h2 className="vr-gift-title">Selamat, Anda Menang</h2>
            <p className="vr-gift-summary">{summaryText}</p>

            <div className="vr-gift-meta">
              <span>{gameTitle} · {modeLabel}</span>
              <span className="vr-meta-dot" aria-hidden="true">/</span>
              <span>{metricValue}</span>
            </div>

            <div className="vr-gift-actions">
              <button
                type="button"
                className="vr-btn vr-btn-primary"
                onClick={handleOpenGift}
              >
                <Award size={15} />
                <span>Buka Hadiah &amp; Sertifikat</span>
              </button>
              <button
                type="button"
                className="vr-btn vr-btn-ghost"
                onClick={() => { playClickSound(); onClose?.(); }}
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <div className="vr-cert-stage">
            <div className="vr-cert-topbar">
              <span className="vr-cert-topbar-title">Hadiah Sertifikat</span>
              <button
                type="button"
                className="vr-topbar-close"
                onClick={() => { playClickSound(); onClose?.(); }}
                aria-label="Tutup"
                title="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            {/* Editorial Print Certificate Card */}
            <div className="vr-paper">
              <div className="vr-paper-frame">
                <div className="vr-paper-top">AGUNG KRISNA PORTFOLIO · WINDOWS 11 EDITION</div>
                <h3 className="vr-paper-heading">Sertifikat Pencapaian</h3>
                <div className="vr-paper-rule" />

                <div className="vr-paper-label">Diberikan kepada</div>
                <div className="vr-paper-name">
                  {recipientName.trim() || 'Pengunjung Terhormat'}
                </div>

                <div className="vr-paper-award">{awardTitle}</div>
                <p className="vr-paper-desc">{summaryText}</p>

                <div className="vr-paper-metrics">
                  <div className="vr-metric-col">
                    <span className="vr-metric-key">Permainan</span>
                    <span className="vr-metric-val">{gameTitle} ({modeLabel})</span>
                  </div>
                  <div className="vr-metric-col">
                    <span className="vr-metric-key">{metricLabel}</span>
                    <span className="vr-metric-val">{metricValue}</span>
                  </div>
                  <div className="vr-metric-col">
                    <span className="vr-metric-key">Tanggal</span>
                    <span className="vr-metric-val">{dateStr}</span>
                  </div>
                </div>

                <div className="vr-paper-footer">
                  <div className="vr-seal-group">
                    <div className="vr-seal-badge">
                      <Award size={18} />
                    </div>
                    <div className="vr-seal-meta">
                      <span className="vr-cert-id">{certId}</span>
                      <span className="vr-cert-domain">portofolio.krisnaartha.my.id</span>
                    </div>
                  </div>

                  <div className="vr-signature">
                    <span className="vr-sig-script">Agung Krisna</span>
                    <span className="vr-sig-role">Agung Krisna · Software Engineer</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Name customization & Actions */}
            <div className="vr-cert-controls">
              <label className="vr-name-field">
                <span>Nama di sertifikat</span>
                <input
                  type="text"
                  className="selectable"
                  value={recipientName}
                  onChange={handleNameChange}
                  placeholder="Ketik nama Anda..."
                  maxLength={36}
                />
              </label>

              <div className="vr-cert-buttons">
                <button
                  type="button"
                  className="vr-btn vr-btn-primary"
                  onClick={handleDownload}
                >
                  {downloaded ? <Check size={15} /> : <Download size={15} />}
                  <span>{downloaded ? 'Tersimpan (PNG)' : 'Unduh PNG'}</span>
                </button>

                {onPlayAgain && (
                  <button
                    type="button"
                    className="vr-btn vr-btn-secondary"
                    onClick={() => { playClickSound(); onPlayAgain(); }}
                  >
                    <RotateCcw size={14} />
                    <span>Main Lagi</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
