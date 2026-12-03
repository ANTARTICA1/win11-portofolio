import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Shield, 
  Key, 
  RotateCcw, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  Lock, 
  Unlock, 
  Check, 
  AlertCircle, 
  CornerDownLeft, 
  Delete,
  Terminal,
  Trophy
} from 'lucide-react';
import { 
  playHackerKeySound, 
  playHackerDenySound, 
  playHackerSuccessSound, 
  playClickSound 
} from '../../utils/sound';
import './CodeBreakerApp.css';

const DIFFICULTIES = {
  novice: {
    id: 'novice',
    label: 'Novice Vault',
    digits: 3,
    maxAttempts: 8,
    description: '3 digit rahasia, 8 kesempatan dekripsi.'
  },
  operative: {
    id: 'operative',
    label: 'Cyber Operative',
    digits: 4,
    maxAttempts: 7,
    description: '4 digit rahasia standar, 7 kesempatan dekripsi.'
  },
  blackhat: {
    id: 'blackhat',
    label: 'Black Hat Elite',
    digits: 5,
    maxAttempts: 6,
    description: '5 digit rahasia tingkat tinggi, 6 kesempatan dekripsi.'
  }
};

// Evaluate guess against target using standard Mastermind / Bulls & Cows logic
const evaluateGuess = (guessArr, targetArr) => {
  let exact = 0;
  let misplaced = 0;

  const targetRemaining = [];
  const guessRemaining = [];

  for (let i = 0; i < targetArr.length; i++) {
    if (guessArr[i] === targetArr[i]) {
      exact++;
    } else {
      targetRemaining.push(targetArr[i]);
      guessRemaining.push(guessArr[i]);
    }
  }

  for (let i = 0; i < guessRemaining.length; i++) {
    const idx = targetRemaining.indexOf(guessRemaining[i]);
    if (idx !== -1) {
      misplaced++;
      targetRemaining.splice(idx, 1);
    }
  }

  const wrong = targetArr.length - exact - misplaced;
  return { exact, misplaced, wrong };
};

export const CodeBreakerApp = () => {
  const [difficultyKey, setDifficultyKey] = useState('operative');
  const difficulty = DIFFICULTIES[difficultyKey];

  const [secretCode, setSecretCode] = useState([]);
  const [currentGuess, setCurrentGuess] = useState([]);
  const [history, setHistory] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [showIntel, setShowIntel] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dialRotation, setDialRotation] = useState(0);

  // Deduction notes for digits 0-9: 'normal' | 'eliminated' | 'confirmed'
  const [digitNotes, setDigitNotes] = useState(() => Array(10).fill('normal'));

  // Streak & stats
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem('cb_stats_v1');
      return saved ? JSON.parse(saved) : { wins: 0, streak: 0, bestStreak: 0 };
    } catch {
      return { wins: 0, streak: 0, bestStreak: 0 };
    }
  });

  const logEndRef = useRef(null);

  // Generate a secret target code of N unique random digits (0-9)
  const generateSecretCode = useCallback((digitsCount) => {
    const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const result = [];
    while (result.length < digitsCount) {
      const idx = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(idx, 1)[0]);
    }
    return result;
  }, []);

  // Start new round
  const startNewGame = useCallback((diffKey = difficultyKey) => {
    const targetDiff = DIFFICULTIES[diffKey];
    const newTarget = generateSecretCode(targetDiff.digits);
    setSecretCode(newTarget);
    setCurrentGuess([]);
    setHistory([]);
    setGameStatus('playing');
    setDigitNotes(Array(10).fill('normal'));
    setDialRotation(prev => prev + 90);
  }, [difficultyKey, generateSecretCode]);

  useEffect(() => {
    startNewGame(difficultyKey);
  }, [difficultyKey]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Handle number input
  const handleInputDigit = useCallback((digit) => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length >= difficulty.digits) return;

    if (soundEnabled) playHackerKeySound();
    setCurrentGuess(prev => [...prev, String(digit)]);
    setDialRotation(prev => prev + 25);
  }, [gameStatus, currentGuess.length, difficulty.digits, soundEnabled]);

  // Handle backspace
  const handleBackspace = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length === 0) return;
    if (soundEnabled) playClickSound();
    setCurrentGuess(prev => prev.slice(0, -1));
  }, [gameStatus, currentGuess.length, soundEnabled]);

  // Handle clear all
  const handleClear = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (soundEnabled) playClickSound();
    setCurrentGuess([]);
  }, [gameStatus, soundEnabled]);

  // Submit current guess
  const handleSubmit = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length !== difficulty.digits) return;

    const evaluation = evaluateGuess(currentGuess, secretCode);
    const newAttempt = {
      attemptNum: history.length + 1,
      guess: [...currentGuess],
      ...evaluation
    };

    const newHistory = [...history, newAttempt];
    setHistory(newHistory);
    setCurrentGuess([]);
    setDialRotation(prev => prev + 60);

    // Auto mark eliminated digits if entire guess has 0 matches
    if (evaluation.exact === 0 && evaluation.misplaced === 0) {
      setDigitNotes(prev => {
        const next = [...prev];
        currentGuess.forEach(d => {
          const num = parseInt(d, 10);
          if (!isNaN(num) && next[num] === 'normal') {
            next[num] = 'eliminated';
          }
        });
        return next;
      });
    }

    // Check Win
    if (evaluation.exact === difficulty.digits) {
      setGameStatus('won');
      if (soundEnabled) playHackerSuccessSound();

      setStats(prev => {
        const nextWins = prev.wins + 1;
        const nextStreak = prev.streak + 1;
        const nextBest = Math.max(nextStreak, prev.bestStreak);
        const updated = { wins: nextWins, streak: nextStreak, bestStreak: nextBest };
        try {
          localStorage.setItem('cb_stats_v1', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      return;
    }

    // Check Loss
    if (newHistory.length >= difficulty.maxAttempts) {
      setGameStatus('lost');
      if (soundEnabled) playHackerDenySound();

      setStats(prev => {
        const updated = { ...prev, streak: 0 };
        try {
          localStorage.setItem('cb_stats_v1', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      return;
    }

    // Normal step sound
    if (soundEnabled) {
      if (evaluation.exact > 0 || evaluation.misplaced > 0) {
        playClickSound();
      } else {
        playHackerDenySound();
      }
    }
  }, [gameStatus, currentGuess, difficulty, secretCode, history, soundEnabled]);

  // Global Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trap if modal open
      if (showIntel) {
        if (e.key === 'Escape') setShowIntel(false);
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleInputDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIntel, handleInputDigit, handleBackspace, handleClear, handleSubmit]);

  // Toggle deduction note for a number (normal -> eliminated -> confirmed -> normal)
  const toggleDigitNote = (num) => {
    if (soundEnabled) playClickSound();
    setDigitNotes(prev => {
      const next = [...prev];
      const cur = next[num];
      if (cur === 'normal') next[num] = 'eliminated';
      else if (cur === 'eliminated') next[num] = 'confirmed';
      else next[num] = 'normal';
      return next;
    });
  };

  const attemptsLeft = Math.max(0, difficulty.maxAttempts - history.length);

  return (
    <div className="cb-container">
      {/* Header Bar */}
      <header className="cb-header">
        <div className="cb-brand">
          <div className="cb-brand-icon">
            <Shield size={20} />
          </div>
          <div>
            <div className="cb-brand-title">
              CYBER CODE BREAKER
              <span className="cb-version-tag">v2.0</span>
            </div>
            <div className="cb-brand-sub">Vault Override &amp; Passcode Decryption Protocol</div>
          </div>
        </div>

        <div className="cb-toolbar">
          <select 
            className="cb-difficulty-select"
            value={difficultyKey}
            onChange={(e) => setDifficultyKey(e.target.value)}
            disabled={gameStatus !== 'playing' && history.length > 0}
            title="Tingkat Kesulitan"
          >
            <option value="novice">Novice (3 Digit, 8 Kesempatan)</option>
            <option value="operative">Operative (4 Digit, 7 Kesempatan)</option>
            <option value="blackhat">Black Hat (5 Digit, 6 Kesempatan)</option>
          </select>

          <button 
            className="cb-btn cb-btn-primary" 
            onClick={() => { playClickSound(); startNewGame(); }}
            title="Mulai target baru"
          >
            <RotateCcw size={14} />
            <span>Target Baru</span>
          </button>

          <button 
            className="cb-btn" 
            onClick={() => { playClickSound(); setShowIntel(true); }}
            title="Panduan Protokol"
          >
            <HelpCircle size={14} />
            <span>Intel</span>
          </button>

          <button 
            className="cb-btn" 
            onClick={() => setSoundEnabled(prev => !prev)}
            title={soundEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="cb-body">
        {/* Left Side: The Vault & Input Keypad */}
        <section className="cb-left-panel">
          <div className="cb-vault-display">
            {/* Status Pill */}
            {gameStatus === 'playing' && (
              <div className="cb-status-pill cb-status-playing">
                <Terminal size={13} />
                <span>DECRYPTING VAULT PROTOCOL</span>
              </div>
            )}
            {gameStatus === 'won' && (
              <div className="cb-status-pill cb-status-won">
                <Unlock size={13} />
                <span>ACCESS GRANTED: PROTOCOL BREACHED</span>
              </div>
            )}
            {gameStatus === 'lost' && (
              <div className="cb-status-pill cb-status-lost">
                <Lock size={13} />
                <span>LOCKDOWN INITIATED: ACCESS DENIED</span>
              </div>
            )}

            {/* Central Vault Dial Graphic */}
            <div 
              className={`cb-vault-circle ${gameStatus === 'won' ? 'unlocked' : gameStatus === 'lost' ? 'lockdown' : ''}`}
            >
              <div 
                className="cb-vault-pulse-ring" 
                style={{ transform: `rotate(${dialRotation}deg)`, transition: 'transform 0.4s ease' }} 
              />
              {gameStatus === 'won' ? (
                <Unlock size={44} color="#34d399" />
              ) : gameStatus === 'lost' ? (
                <Lock size={44} color="#f87171" />
              ) : (
                <Key size={38} color="#38bdf8" />
              )}
            </div>

            {/* Code Slots Row */}
            <div className="cb-slots-row">
              {Array.from({ length: difficulty.digits }).map((_, idx) => {
                const digit = currentGuess[idx];
                const isActive = idx === currentGuess.length && gameStatus === 'playing';
                return (
                  <div 
                    key={idx} 
                    className={`cb-slot ${isActive ? 'active' : ''} ${digit !== undefined ? 'filled' : ''}`}
                  >
                    {digit !== undefined ? digit : ''}
                    {isActive && <div className="cb-slot-cursor" />}
                  </div>
                );
              })}
            </div>

            {/* Attempts Remaining Meter */}
            <div className="cb-attempts-bar">
              <span>KESEMPATAN: {attemptsLeft} / {difficulty.maxAttempts}</span>
              <div className="cb-attempts-dots">
                {Array.from({ length: difficulty.maxAttempts }).map((_, i) => {
                  const isRemaining = i < attemptsLeft;
                  const isWarning = attemptsLeft <= 2;
                  const isDanger = attemptsLeft === 1;
                  return (
                    <div 
                      key={i} 
                      className={`cb-attempt-dot ${isRemaining ? (isDanger ? 'danger' : isWarning ? 'warning' : 'remaining') : ''}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Keypad Digits 0 - 9 */}
          <div className="cb-keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((num) => {
              const isEliminated = digitNotes[parseInt(num, 10)] === 'eliminated';
              return (
                <button
                  key={num}
                  className={`cb-key-btn ${isEliminated ? 'eliminated' : ''}`}
                  onClick={() => handleInputDigit(num)}
                  disabled={gameStatus !== 'playing'}
                >
                  {num}
                </button>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="cb-keypad-actions">
            <button 
              className="cb-action-btn"
              onClick={handleBackspace}
              disabled={gameStatus !== 'playing' || currentGuess.length === 0}
              title="Hapus 1 digit (Backspace)"
            >
              <Delete size={15} />
              <span>HAPUS</span>
            </button>

            <button 
              className="cb-action-btn"
              onClick={handleClear}
              disabled={gameStatus !== 'playing' || currentGuess.length === 0}
              title="Hapus semua slot"
            >
              <span>RESET</span>
            </button>

            <button 
              className="cb-action-btn submit"
              onClick={handleSubmit}
              disabled={gameStatus !== 'playing' || currentGuess.length !== difficulty.digits}
              title="Kirim kode tebakan (Enter)"
            >
              <CornerDownLeft size={16} />
              <span>DECRYPT</span>
            </button>
          </div>
        </section>

        {/* Right Side: Telemetry Log & Deduction Tracker */}
        <section className="cb-right-panel">
          <div className="cb-panel-title">
            <span>LOG TELEMETRI DEKRIPSI ({history.length}/{difficulty.maxAttempts})</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#94a3b8' }}>
              <Trophy size={13} color="#fbbf24" />
              <span>Menang: {stats.wins}</span>
              <span>Streak: {stats.streak}</span>
            </div>
          </div>

          {/* Attempt Log List */}
          {history.length === 0 ? (
            <div className="cb-log-empty">
              <Shield size={36} opacity={0.3} />
              <div>Belum ada percobaan dekripsi.</div>
              <div style={{ fontSize: '11px', opacity: 0.7 }}>
                Masukkan {difficulty.digits} digit pada keypad atau keyboard lalu tekan DECRYPT.
              </div>
            </div>
          ) : (
            <div className="cb-log-list">
              {history.map((item) => (
                <div key={item.attemptNum} className="cb-log-item">
                  <div className="cb-log-left">
                    <span className="cb-log-num">#{String(item.attemptNum).padStart(2, '0')}</span>
                    <div className="cb-log-digits">
                      {item.guess.map((d, dIdx) => (
                        <div key={dIdx} className="cb-log-digit-chip">{d}</div>
                      ))}
                    </div>
                  </div>

                  <div className="cb-log-badges">
                    <span className="cb-badge cb-badge-exact" title="Digit benar & posisi tepat">
                      <Check size={11} /> {item.exact} POSISI
                    </span>
                    <span className="cb-badge cb-badge-misplaced" title="Digit ada di kode tapi posisi lain">
                      {item.misplaced} SALAH POSISI
                    </span>
                    {item.wrong > 0 && (
                      <span className="cb-badge cb-badge-wrong" title="Digit tidak ada di kode">
                        {item.wrong} BUKAN KODE
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          )}

          {/* Deduction Helper Card (Digit Tracker 0-9) */}
          <div className="cb-deduction-card">
            <div className="cb-deduction-header">
              <span>CATATAN DEDUKSI DIGIT (Klik untuk menandai):</span>
              <span style={{ fontSize: '10px', opacity: 0.75 }}>Bukan Kode / Dipastikan</span>
            </div>
            <div className="cb-deduction-grid">
              {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => {
                const note = digitNotes[parseInt(digit, 10)];
                return (
                  <button
                    key={digit}
                    className={`cb-deduction-chip ${note}`}
                    onClick={() => toggleDigitNote(parseInt(digit, 10))}
                    title={`Digit ${digit}: ${note === 'eliminated' ? 'Bukan Kode' : note === 'confirmed' ? 'Dipastikan Ada' : 'Netral'}`}
                  >
                    {digit}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Security Intel Modal (How to Play) */}
      {showIntel && (
        <div className="cb-modal-overlay" onClick={() => setShowIntel(false)}>
          <div className="cb-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="cb-modal-title">
              <Shield size={18} />
              <span>PANDUAN PROTOKOL CYBER CODE BREAKER</span>
            </div>
            <div className="cb-modal-content">
              <p style={{ marginBottom: '12px' }}>
                Tujuan Anda adalah meretas brankas keamanan rahasia dengan memecahkan kombinasi angka terenkripsi sebelum batas percobaan habis.
              </p>

              <div className="cb-rule-row">
                <span className="cb-badge cb-badge-exact" style={{ minWidth: '85px' }}>
                  <Check size={11} /> N POSISI
                </span>
                <div>
                  <strong>Digit Tepat di Posisi Benar:</strong> Angka tersebut ada di dalam kode rahasia dan berada tepat di slot yang Anda tebak.
                </div>
              </div>

              <div className="cb-rule-row">
                <span className="cb-badge cb-badge-misplaced" style={{ minWidth: '85px' }}>
                  N SALAH POSISI
                </span>
                <div>
                  <strong>Digit Ada di Posisi Lain:</strong> Angka tersebut ada di dalam kode rahasia, tetapi posisinya berada di slot yang berbeda.
                </div>
              </div>

              <div className="cb-rule-row">
                <span className="cb-badge cb-badge-wrong" style={{ minWidth: '85px' }}>
                  N BUKAN KODE
                </span>
                <div>
                  <strong>Digit Tidak Ada:</strong> Angka tersebut sama sekali tidak termasuk dalam kombinasi rahasia.
                </div>
              </div>

              <div style={{ marginTop: '14px', padding: '10px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '6px', border: '1px solid rgba(56, 189, 248, 0.25)', fontSize: '11.5px' }}>
                <strong>Tips Taktis:</strong> Anda dapat mengetik langsung dari keyboard komputer Anda (angka 0-9, Backspace, Enter). Klik angka pada panel "Catatan Deduksi Digit" di kanan bawah untuk mencoret angka yang sudah dipastikan salah.
              </div>
            </div>

            <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                className="cb-btn cb-btn-primary" 
                onClick={() => { playClickSound(); setShowIntel(false); }}
              >
                Paham, Siap Retas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Won Modal Overlay */}
      {gameStatus === 'won' && (
        <div className="cb-modal-overlay">
          <div className="cb-modal-box cb-result-modal">
            <Unlock size={52} color="#34d399" style={{ margin: '0 auto 12px' }} />
            <div className="cb-result-title won">ACCESS GRANTED</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
              Protokol keamanan berhasil diretas dalam {history.length} percobaan!
            </div>

            <div className="cb-result-code">
              {secretCode.map((digit, i) => (
                <div key={i} className="cb-result-chip won">{digit}</div>
              ))}
            </div>

            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '20px' }}>
              Win Streak: <strong>{stats.streak}</strong> berturut-turut | Total Dekripsi: <strong>{stats.wins}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button 
                className="cb-btn cb-btn-primary" 
                style={{ padding: '8px 20px', fontSize: '13px' }}
                onClick={() => { playClickSound(); startNewGame(); }}
              >
                Retas Target Berikutnya
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lost Modal Overlay */}
      {gameStatus === 'lost' && (
        <div className="cb-modal-overlay">
          <div className="cb-modal-box cb-result-modal">
            <Lock size={52} color="#f87171" style={{ margin: '0 auto 12px' }} />
            <div className="cb-result-title lost">SYSTEM LOCKDOWN</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
              Batas percobaan habis. Brankas terkunci secara permanen.
            </div>

            <div style={{ marginTop: '12px', fontSize: '11.5px', color: '#94a3b8' }}>
              KODE RAHASIA SEBENARNYA:
            </div>

            <div className="cb-result-code">
              {secretCode.map((digit, i) => (
                <div key={i} className="cb-result-chip lost">{digit}</div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px' }}>
              <button 
                className="cb-btn cb-btn-primary" 
                style={{ padding: '8px 20px', fontSize: '13px' }}
                onClick={() => { playClickSound(); startNewGame(); }}
              >
                Ulangi Dekripsi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
