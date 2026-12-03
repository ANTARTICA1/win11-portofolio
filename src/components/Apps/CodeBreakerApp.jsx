import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  RotateCcw,
  HelpCircle,
  Volume2,
  VolumeX,
  Delete,
  CornerDownLeft,
  CheckCircle2,
  XCircle,
  X
} from 'lucide-react';
import {
  playHackerKeySound,
  playHackerDenySound,
  playHackerSuccessSound,
  playClickSound
} from '../../utils/sound';
import './CodeBreakerApp.css';

const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: '3 Digit',
    digits: 3,
    maxAttempts: 8
  },
  standard: {
    id: 'standard',
    label: '4 Digit',
    digits: 4,
    maxAttempts: 7
  },
  hard: {
    id: 'hard',
    label: '5 Digit',
    digits: 5,
    maxAttempts: 6
  }
};

// Standard Mastermind / Bulls & Cows evaluation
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

const generateSecretCode = (digitsCount) => {
  const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const result = [];
  while (result.length < digitsCount) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
};

export const CodeBreakerApp = () => {
  const [difficultyKey, setDifficultyKey] = useState('standard');
  const difficulty = DIFFICULTIES[difficultyKey];

  const [secretCode, setSecretCode] = useState(() => generateSecretCode(DIFFICULTIES.standard.digits));
  const [currentGuess, setCurrentGuess] = useState([]);
  const [history, setHistory] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [showHelp, setShowHelp] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [digitNotes, setDigitNotes] = useState(() => Array(10).fill('normal'));

  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem('cb_stats_v1');
      return saved ? JSON.parse(saved) : { wins: 0, streak: 0, bestStreak: 0 };
    } catch {
      return { wins: 0, streak: 0, bestStreak: 0 };
    }
  });

  const containerRef = useRef(null);
  const activeRowRef = useRef(null);

  const startNewGame = useCallback((diffKey = difficultyKey) => {
    const targetDiff = DIFFICULTIES[diffKey];
    setSecretCode(generateSecretCode(targetDiff.digits));
    setCurrentGuess([]);
    setHistory([]);
    setGameStatus('playing');
    setDigitNotes(Array(10).fill('normal'));
  }, [difficultyKey]);

  const handleDifficultyChange = (newKey) => {
    if (newKey === difficultyKey) return;
    if (soundEnabled) playClickSound();
    setDifficultyKey(newKey);
    startNewGame(newKey);
  };

  useEffect(() => {
    activeRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [history.length]);

  const handleInputDigit = useCallback((digit) => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length >= difficulty.digits) return;

    if (soundEnabled) playHackerKeySound();
    setCurrentGuess(prev => (prev.length < difficulty.digits ? [...prev, String(digit)] : prev));
  }, [gameStatus, currentGuess.length, difficulty.digits, soundEnabled]);

  const handleBackspace = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length === 0) return;
    if (soundEnabled) playClickSound();
    setCurrentGuess(prev => prev.slice(0, -1));
  }, [gameStatus, currentGuess.length, soundEnabled]);

  const handleClear = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length === 0) return;
    if (soundEnabled) playClickSound();
    setCurrentGuess([]);
  }, [gameStatus, currentGuess.length, soundEnabled]);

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

    if (soundEnabled) {
      if (evaluation.exact > 0 || evaluation.misplaced > 0) {
        playClickSound();
      } else {
        playHackerDenySound();
      }
    }
  }, [gameStatus, currentGuess, difficulty, secretCode, history, soundEnabled]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const parentWin = containerRef.current?.closest('.win-window');
      if (parentWin && !parentWin.classList.contains('is-active')) return;

      if (showHelp) {
        if (e.key === 'Escape') setShowHelp(false);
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
        if (gameStatus === 'playing') {
          handleSubmit();
        } else {
          if (soundEnabled) playClickSound();
          startNewGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showHelp, gameStatus, soundEnabled, handleInputDigit, handleBackspace, handleClear, handleSubmit, startNewGame]);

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

  const hasAnyNotes = digitNotes.some(n => n !== 'normal');
  const attemptsLeft = Math.max(0, difficulty.maxAttempts - history.length);
  const activeRowIndex = gameStatus === 'playing' ? history.length : -1;

  return (
    <div className="cb-app" ref={containerRef}>
      {/* Compact Native Toolbar */}
      <header className="cb-toolbar">
        <div className="cb-toolbar-left">
          <div className="cb-segmented" role="tablist" aria-label="Pilih jumlah digit">
            {Object.values(DIFFICULTIES).map((diff) => (
              <button
                key={diff.id}
                type="button"
                role="tab"
                aria-selected={difficultyKey === diff.id}
                className={`cb-seg-btn ${difficultyKey === diff.id ? 'is-active' : ''}`}
                onClick={() => handleDifficultyChange(diff.id)}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cb-toolbar-right">
          <div className="cb-stats" title={`Rekor streak terbaik: ${stats.bestStreak}`}>
            <span>Menang <strong>{stats.wins}</strong></span>
            <span className="cb-stats-sep" aria-hidden="true">/</span>
            <span>Streak <strong>{stats.streak}</strong></span>
          </div>

          <div className="cb-toolbar-actions">
            <button
              type="button"
              className="cb-tool-btn"
              onClick={() => { if (soundEnabled) playClickSound(); startNewGame(); }}
              title="Mulai permainan baru"
            >
              <RotateCcw size={14} />
              <span className="cb-tool-label">Baru</span>
            </button>

            <button
              type="button"
              className="cb-tool-btn cb-icon-only"
              onClick={() => { if (soundEnabled) playClickSound(); setShowHelp(true); }}
              title="Cara bermain"
              aria-label="Cara bermain"
            >
              <HelpCircle size={15} />
            </button>

            <button
              type="button"
              className="cb-tool-btn cb-icon-only"
              onClick={() => setSoundEnabled(prev => !prev)}
              title={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
              aria-label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="cb-workspace">
        <div className="cb-layout">
          {/* Board Column */}
          <section className="cb-board-section" aria-label="Papan percobaan">
            {gameStatus !== 'playing' && (
              <div className={`cb-result-banner is-${gameStatus}`} role="status">
                <div className="cb-result-main">
                  <div className="cb-result-icon">
                    {gameStatus === 'won' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                  </div>
                  <div className="cb-result-text">
                    <div className="cb-result-heading">
                      {gameStatus === 'won'
                        ? `Kode terpecahkan dalam ${history.length} percobaan`
                        : 'Kesempatan habis'}
                    </div>
                    <div className="cb-result-sub">
                      <span>Kode rahasia:</span>
                      <span className="cb-secret-inline">
                        {secretCode.map((d, i) => (
                          <kbd key={i} className="cb-secret-digit">{d}</kbd>
                        ))}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="cb-primary-btn cb-result-btn"
                  onClick={() => { if (soundEnabled) playClickSound(); startNewGame(); }}
                >
                  Main Lagi
                </button>
              </div>
            )}

            <div className="cb-board-header">
              <span className="cb-section-label">
                {gameStatus === 'playing'
                  ? `Sisa ${attemptsLeft} dari ${difficulty.maxAttempts} percobaan`
                  : `Riwayat (${history.length}/${difficulty.maxAttempts})`}
              </span>
              <div className="cb-legend">
                <span className="cb-legend-item" title="Angka benar dan posisi tepat">
                  <span className="cb-dot is-exact" /> Tepat
                </span>
                <span className="cb-legend-item" title="Angka ada di kode, posisi berbeda">
                  <span className="cb-dot is-misplaced" /> Pindah
                </span>
              </div>
            </div>

            <div className="cb-rows">
              {Array.from({ length: difficulty.maxAttempts }).map((_, rowIdx) => {
                const attempt = history[rowIdx];
                const isActiveRow = rowIdx === activeRowIndex;
                const isFutureRow = !attempt && !isActiveRow;

                return (
                  <div
                    key={rowIdx}
                    ref={isActiveRow ? activeRowRef : null}
                    className={`cb-row ${attempt ? 'is-submitted' : ''} ${isActiveRow ? 'is-active' : ''} ${isFutureRow ? 'is-future' : ''}`}
                  >
                    <span className="cb-row-index">{rowIdx + 1}</span>

                    <div className={`cb-tiles digits-${difficulty.digits}`}>
                      {Array.from({ length: difficulty.digits }).map((__, colIdx) => {
                        const value = attempt
                          ? attempt.guess[colIdx]
                          : isActiveRow
                            ? currentGuess[colIdx]
                            : undefined;
                        const isCursor = isActiveRow && colIdx === currentGuess.length;
                        const isRowWon = attempt && attempt.exact === difficulty.digits;

                        return (
                          <div
                            key={colIdx}
                            className={`cb-tile ${value !== undefined ? 'is-filled' : ''} ${isCursor ? 'is-cursor' : ''} ${isRowWon ? 'is-win' : ''}`}
                          >
                            {value !== undefined ? value : ''}
                          </div>
                        );
                      })}
                    </div>

                    <div className="cb-feedback">
                      {attempt ? (
                        <>
                          <div className="cb-pegs" aria-hidden="true">
                            {Array.from({ length: attempt.exact }).map((__, i) => (
                              <span key={`e-${i}`} className="cb-dot is-exact" />
                            ))}
                            {Array.from({ length: attempt.misplaced }).map((__, i) => (
                              <span key={`m-${i}`} className="cb-dot is-misplaced" />
                            ))}
                            {Array.from({ length: attempt.wrong }).map((__, i) => (
                              <span key={`w-${i}`} className="cb-dot is-empty" />
                            ))}
                          </div>
                          <div className="cb-feedback-text">
                            {attempt.exact === 0 && attempt.misplaced === 0 ? (
                              <span className="cb-fb-none">0 cocok</span>
                            ) : (
                              <>
                                {attempt.exact > 0 && (
                                  <span className="cb-fb-exact">{attempt.exact} tepat</span>
                                )}
                                {attempt.misplaced > 0 && (
                                  <span className="cb-fb-misplaced">{attempt.misplaced} pindah</span>
                                )}
                              </>
                            )}
                          </div>
                        </>
                      ) : isActiveRow ? (
                        <span className="cb-active-hint">
                          {currentGuess.length}/{difficulty.digits}
                        </span>
                      ) : (
                        <span className="cb-future-dash" aria-hidden="true">-</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Controls Column */}
          <aside className="cb-controls-section" aria-label="Tombol angka dan catatan">
            <div className="cb-card cb-keypad-card">
              <div className="cb-numpad">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => {
                  const note = digitNotes[parseInt(num, 10)];
                  return (
                    <button
                      key={num}
                      type="button"
                      className={`cb-key ${note === 'eliminated' ? 'is-eliminated' : ''} ${note === 'confirmed' ? 'is-confirmed' : ''}`}
                      onClick={() => handleInputDigit(num)}
                      disabled={gameStatus !== 'playing' || currentGuess.length >= difficulty.digits}
                    >
                      {num}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className="cb-key cb-key-util"
                  onClick={handleClear}
                  disabled={gameStatus !== 'playing' || currentGuess.length === 0}
                  title="Kosongkan baris (Delete)"
                >
                  Clear
                </button>

                <button
                  type="button"
                  className={`cb-key ${digitNotes[0] === 'eliminated' ? 'is-eliminated' : ''} ${digitNotes[0] === 'confirmed' ? 'is-confirmed' : ''}`}
                  onClick={() => handleInputDigit('0')}
                  disabled={gameStatus !== 'playing' || currentGuess.length >= difficulty.digits}
                >
                  0
                </button>

                <button
                  type="button"
                  className="cb-key cb-key-util"
                  onClick={handleBackspace}
                  disabled={gameStatus !== 'playing' || currentGuess.length === 0}
                  title="Hapus satu digit (Backspace)"
                  aria-label="Hapus satu digit"
                >
                  <Delete size={17} />
                </button>
              </div>

              <button
                type="button"
                className="cb-primary-btn cb-submit-btn"
                onClick={handleSubmit}
                disabled={gameStatus !== 'playing' || currentGuess.length !== difficulty.digits}
              >
                <CornerDownLeft size={15} />
                <span>Periksa Kode</span>
              </button>
            </div>

            <div className="cb-card cb-notes-card">
              <div className="cb-notes-header">
                <span className="cb-section-label">Catatan Angka</span>
                {hasAnyNotes ? (
                  <button
                    type="button"
                    className="cb-link-btn"
                    onClick={() => { if (soundEnabled) playClickSound(); setDigitNotes(Array(10).fill('normal')); }}
                  >
                    Reset
                  </button>
                ) : (
                  <span className="cb-notes-hint">Klik untuk coret / tandai</span>
                )}
              </div>

              <div className="cb-notes-grid">
                {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => {
                  const idx = parseInt(digit, 10);
                  const note = digitNotes[idx];
                  return (
                    <button
                      key={digit}
                      type="button"
                      className={`cb-note-chip is-${note}`}
                      onClick={() => toggleDigitNote(idx)}
                      title={`Angka ${digit}: ${note === 'eliminated' ? 'Dicoret' : note === 'confirmed' ? 'Ditandai ada' : 'Netral'}`}
                    >
                      {digit}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Clean Help Dialog */}
      {showHelp && (
        <div className="cb-dialog-overlay" onClick={() => setShowHelp(false)}>
          <div
            className="cb-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cb-help-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cb-dialog-header">
              <h2 id="cb-help-title">Cara Bermain Code Breaker</h2>
              <button
                type="button"
                className="cb-tool-btn cb-icon-only"
                onClick={() => setShowHelp(false)}
                aria-label="Tutup panduan"
              >
                <X size={15} />
              </button>
            </div>

            <div className="cb-dialog-body">
              <p>
                Tebak kombinasi {difficulty.digits} angka unik (0 sampai 9, tanpa angka yang sama) dalam {difficulty.maxAttempts} kali percobaan.
              </p>

              <div className="cb-rules-list">
                <div className="cb-rule-item">
                  <span className="cb-dot is-exact cb-dot-lg" />
                  <div>
                    <strong>Tepat</strong>
                    <p>Angka ada di kode rahasia dan posisinya sudah benar.</p>
                  </div>
                </div>

                <div className="cb-rule-item">
                  <span className="cb-dot is-misplaced cb-dot-lg" />
                  <div>
                    <strong>Pindah</strong>
                    <p>Angka ada di kode rahasia, tetapi berada di posisi lain.</p>
                  </div>
                </div>

                <div className="cb-rule-item">
                  <span className="cb-dot is-empty cb-dot-lg" />
                  <div>
                    <strong>Tidak cocok</strong>
                    <p>Angka tidak terdapat dalam kode rahasia.</p>
                  </div>
                </div>
              </div>

              <p className="cb-dialog-tip">
                Gunakan keyboard (0-9, Backspace, Enter) untuk input cepat, atau klik angka pada Catatan Angka untuk mencoret dan menandai kandidat digit.
              </p>
            </div>

            <div className="cb-dialog-footer">
              <button
                type="button"
                className="cb-primary-btn"
                onClick={() => { if (soundEnabled) playClickSound(); setShowHelp(false); }}
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
