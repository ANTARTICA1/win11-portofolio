import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import {
  RotateCcw,
  HelpCircle,
  Volume2,
  VolumeX,
  Delete,
  CornerDownLeft,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Award,
  X
} from 'lucide-react';
import {
  playHackerKeySound,
  playHackerDenySound,
  playHackerSuccessSound,
  playClickSound
} from '../../utils/sound';
import './CodeBreakerApp.css';

const VictoryRewardModal = lazy(() =>
  import('../Common/VictoryRewardModal').then(m => ({ default: m.VictoryRewardModal }))
);

const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: '3 Digit',
    digits: 3,
    maxAttempts: 7,
    maxHints: 1
  },
  standard: {
    id: 'standard',
    label: '4 Digit',
    digits: 4,
    maxAttempts: 7,
    maxHints: 1
  },
  hard: {
    id: 'hard',
    label: '5 Digit',
    digits: 5,
    maxAttempts: 8,
    maxHints: 2
  }
};

// Per-tile evaluation (Wordle-style): 'exact' | 'misplaced' | 'absent'
const evaluateTiles = (guessArr, targetArr) => {
  const states = Array(targetArr.length).fill('absent');
  const remainingCounts = {};

  for (let i = 0; i < targetArr.length; i++) {
    if (guessArr[i] === targetArr[i]) {
      states[i] = 'exact';
    } else {
      remainingCounts[targetArr[i]] = (remainingCounts[targetArr[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < guessArr.length; i++) {
    if (states[i] === 'exact') continue;
    const d = guessArr[i];
    if (remainingCounts[d] > 0) {
      states[i] = 'misplaced';
      remainingCounts[d]--;
    }
  }

  return states;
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

const STATE_PRIORITY = { unused: 0, absent: 1, misplaced: 2, exact: 3 };

export const CodeBreakerApp = () => {
  const [difficultyKey, setDifficultyKey] = useState('standard');
  const difficulty = DIFFICULTIES[difficultyKey];

  const [secretCode, setSecretCode] = useState(() => generateSecretCode(DIFFICULTIES.standard.digits));
  const [currentGuess, setCurrentGuess] = useState([]);
  const [history, setHistory] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [showHelp, setShowHelp] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [revealedHints, setRevealedHints] = useState({}); // { [slotIndex]: digit }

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
    setShowReward(false);
    setRevealedHints({});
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

  // Compute automatic per-digit keypad status from guess history + revealed hints
  const keyStates = {};
  history.forEach((attempt) => {
    attempt.guess.forEach((digit, idx) => {
      const nextState = attempt.states[idx];
      const prevState = keyStates[digit] || 'unused';
      if (STATE_PRIORITY[nextState] > STATE_PRIORITY[prevState]) {
        keyStates[digit] = nextState;
      }
    });
  });
  Object.values(revealedHints).forEach((digit) => {
    keyStates[digit] = 'exact';
  });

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

  const hintsUsed = Object.keys(revealedHints).length;
  const hintsLeft = Math.max(0, difficulty.maxHints - hintsUsed);

  const handleHint = () => {
    if (gameStatus !== 'playing' || hintsLeft <= 0) return;

    // Prefer revealing a slot that hasn't been guessed exact yet and isn't already hinted
    const solvedSlots = new Set();
    history.forEach((attempt) => {
      attempt.states.forEach((st, idx) => {
        if (st === 'exact') solvedSlots.add(idx);
      });
    });

    const candidates = [];
    for (let i = 0; i < difficulty.digits; i++) {
      if (!solvedSlots.has(i) && revealedHints[i] === undefined) {
        candidates.push(i);
      }
    }

    if (candidates.length === 0) return;

    const chosenSlot = candidates[Math.floor(Math.random() * candidates.length)];
    if (soundEnabled) playClickSound();
    setRevealedHints(prev => ({
      ...prev,
      [chosenSlot]: secretCode[chosenSlot]
    }));
  };

  const handleSubmit = useCallback(() => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length !== difficulty.digits) return;

    const states = evaluateTiles(currentGuess, secretCode);
    const exactCount = states.filter(s => s === 'exact').length;
    const misplacedCount = states.filter(s => s === 'misplaced').length;

    const newAttempt = {
      attemptNum: history.length + 1,
      guess: [...currentGuess],
      states,
      exact: exactCount,
      misplaced: misplacedCount
    };

    const newHistory = [...history, newAttempt];
    setHistory(newHistory);
    setCurrentGuess([]);

    if (exactCount === difficulty.digits) {
      setGameStatus('won');
      setShowReward(true);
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
      if (exactCount > 0 || misplacedCount > 0) {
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
      if (showReward) return;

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
  }, [showHelp, showReward, gameStatus, soundEnabled, handleInputDigit, handleBackspace, handleClear, handleSubmit, startNewGame]);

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
              onClick={handleHint}
              disabled={gameStatus !== 'playing' || hintsLeft <= 0}
              title={hintsLeft > 0 ? `Buka 1 angka petunjuk (sisa ${hintsLeft})` : 'Petunjuk sudah digunakan'}
            >
              <Lightbulb size={14} />
              <span className="cb-tool-label">Petunjuk ({hintsLeft})</span>
            </button>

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
                        ? `Berhasil dalam ${history.length} percobaan`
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {gameStatus === 'won' && (
                    <button
                      type="button"
                      className="cb-tool-btn"
                      onClick={() => { if (soundEnabled) playClickSound(); setShowReward(true); }}
                    >
                      <Award size={14} />
                      <span>Sertifikat</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="cb-primary-btn cb-result-btn"
                    onClick={() => { if (soundEnabled) playClickSound(); startNewGame(); }}
                  >
                    Main Lagi
                  </button>
                </div>
              </div>
            )}

            <div className="cb-board-header">
              <span className="cb-section-label">
                {gameStatus === 'playing'
                  ? `Sisa ${attemptsLeft} dari ${difficulty.maxAttempts} percobaan`
                  : `Riwayat (${history.length}/${difficulty.maxAttempts})`}
              </span>
              <span className="cb-unique-note">Angka unik (0-9)</span>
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
                        const tileState = attempt ? attempt.states[colIdx] : null;
                        const isCursor = isActiveRow && colIdx === currentGuess.length;
                        const hintDigit = isActiveRow && value === undefined ? revealedHints[colIdx] : undefined;

                        return (
                          <div
                            key={colIdx}
                            className={[
                              'cb-tile',
                              value !== undefined ? 'is-filled' : '',
                              isCursor ? 'is-cursor' : '',
                              tileState ? `is-${tileState}` : '',
                              hintDigit !== undefined ? 'has-hint' : ''
                            ].filter(Boolean).join(' ')}
                            title={
                              tileState === 'exact'
                                ? 'Angka dan posisi tepat'
                                : tileState === 'misplaced'
                                  ? 'Angka ada, posisi berbeda'
                                  : tileState === 'absent'
                                    ? 'Angka tidak ada di kode'
                                    : hintDigit !== undefined
                                      ? `Petunjuk: posisi ini angka ${hintDigit}`
                                      : undefined
                            }
                          >
                            {value !== undefined ? value : hintDigit !== undefined ? (
                              <span className="cb-hint-ghost">{hintDigit}</span>
                            ) : ''}
                          </div>
                        );
                      })}
                    </div>

                    <div className="cb-row-meta">
                      {attempt ? (
                        attempt.exact === difficulty.digits ? (
                          <span className="cb-meta-win">Benar</span>
                        ) : (
                          <span className="cb-meta-summary">
                            {attempt.exact > 0 && <span className="cb-fb-exact">{attempt.exact} tepat</span>}
                            {attempt.misplaced > 0 && <span className="cb-fb-misplaced">{attempt.misplaced} pindah</span>}
                            {attempt.exact === 0 && attempt.misplaced === 0 && <span className="cb-fb-none">0 cocok</span>}
                          </span>
                        )
                      ) : isActiveRow ? (
                        <span className="cb-active-hint">
                          {currentGuess.length}/{difficulty.digits}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Controls Column */}
          <aside className="cb-controls-section" aria-label="Tombol angka dan keterangan">
            <div className="cb-card cb-keypad-card">
              <div className="cb-numpad">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => {
                  const st = keyStates[num] || 'unused';
                  return (
                    <button
                      key={num}
                      type="button"
                      className={`cb-key is-${st}`}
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
                  className={`cb-key is-${keyStates['0'] || 'unused'}`}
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

            <div className="cb-card cb-legend-card">
              <div className="cb-legend-list">
                <div className="cb-legend-row">
                  <span className="cb-swatch is-exact">7</span>
                  <span>Angka dan posisi tepat</span>
                </div>
                <div className="cb-legend-row">
                  <span className="cb-swatch is-misplaced">4</span>
                  <span>Angka ada, posisi berbeda</span>
                </div>
                <div className="cb-legend-row">
                  <span className="cb-swatch is-absent">2</span>
                  <span>Angka tidak ada di kode</span>
                </div>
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
                Tebak kombinasi {difficulty.digits} angka unik (0 sampai 9, tanpa pengulangan) dalam {difficulty.maxAttempts} kali percobaan. Setiap kotak akan langsung berubah warna setelah diperiksa.
              </p>

              <div className="cb-rules-list">
                <div className="cb-rule-item">
                  <span className="cb-swatch is-exact">7</span>
                  <div>
                    <strong>Hijau (Tepat)</strong>
                    <p>Angka benar dan sudah berada di posisi yang tepat.</p>
                  </div>
                </div>

                <div className="cb-rule-item">
                  <span className="cb-swatch is-misplaced">4</span>
                  <div>
                    <strong>Kuning (Pindah)</strong>
                    <p>Angka termasuk kode rahasia, tetapi letaknya di kotak lain.</p>
                  </div>
                </div>

                <div className="cb-rule-item">
                  <span className="cb-swatch is-absent">2</span>
                  <div>
                    <strong>Abu-abu (Tidak ada)</strong>
                    <p>Angka tersebut tidak ada di dalam kode rahasia.</p>
                  </div>
                </div>
              </div>

              <p className="cb-dialog-tip">
                Warna tombol keypad diperbarui otomatis dari hasil tebakan. Jika buntu, gunakan tombol Petunjuk untuk membocorkan 1 posisi angka.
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
      {/* Shared Victory Reward & Certificate Modal (lazy-loaded on win) */}
      {showReward && (
        <Suspense fallback={null}>
          <VictoryRewardModal
            isOpen={showReward}
            gameKey="codebreaker"
            gameTitle="Code Breaker"
            awardTitle="Penakluk Code Breaker"
            modeLabel={difficulty.label}
            metricLabel="Percobaan"
            metricValue={`${history.length} / ${difficulty.maxAttempts}`}
            summaryText={`Berhasil memecahkan kode ${difficulty.label} dalam ${history.length} percobaan.`}
            onClose={() => setShowReward(false)}
            onPlayAgain={() => startNewGame()}
          />
        </Suspense>
      )}
    </div>
  );
};
