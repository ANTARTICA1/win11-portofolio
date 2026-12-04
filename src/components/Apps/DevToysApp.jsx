import React, { useState, useMemo } from 'react';
import {
  Braces,
  KeyRound,
  Palette,
  ShieldCheck,
  Regex,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { playClickSound } from '../../utils/sound';
import './DevToysApp.css';

/* ---- Helper Utilities (Pure Client-Side, Zero Dependencies) ---- */
const SAMPLE_JSON = JSON.stringify({
  developer: 'Agung Krisna',
  role: 'Full-Stack & Mobile Developer',
  location: 'Denpasar, Bali',
  available: true,
  stack: ['Flutter', 'React', 'Laravel', 'FastAPI'],
  projectsCount: 10
}, null, 2);

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJrcmlzbmFhcnRoYSIsIm5hbWUiOiJBZ3VuZyBLcmlzbmEiLCJyb2xlIjoiRnVsbC1TdGFjayBEZXZlbG9wZXIiLCJpYXQiOjE3MzU2ODk2MDB9.signature_demo_only';

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(rgb1, rgb2) {
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function generateSecurePassword(length, opts) {
  let pool = '';
  if (opts.lower) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (opts.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (opts.numbers) pool += '0123456789';
  if (opts.symbols) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';

  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += pool[arr[i] % pool.length];
  }
  return out;
}

function safeDecodeBase64(str) {
  const norm = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? norm : norm + '='.repeat(4 - (norm.length % 4));
  const binary = atob(pad);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function safeEncodeBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}

export const DevToysApp = () => {
  const { t } = useLanguage();
  const [activeTool, setActiveTool] = useState('json');
  const [copiedKey, setCopiedKey] = useState(null);

  // 1. JSON Formatter
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [jsonIndent, setJsonIndent] = useState(2);

  // 2. Base64 / JWT
  const [b64Input, setB64Input] = useState(SAMPLE_JWT);
  const [b64Mode, setB64Mode] = useState('jwt'); // 'jwt' | 'decode' | 'encode'

  // 3. Color & Contrast
  const [fgHex, setFgHex] = useState('#f3f4f6');
  const [bgHex, setBgHex] = useState('#1c1c1c');

  // 4. Password & UUID
  const [pwLen, setPwLen] = useState(16);
  const [pwOpts, setPwOpts] = useState({ lower: true, upper: true, numbers: true, symbols: true });
  const [generatedPw, setGeneratedPw] = useState(() =>
    generateSecurePassword(16, { lower: true, upper: true, numbers: true, symbols: true })
  );
  const [uuids, setUuids] = useState(() => [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()]);

  // 5. Regex Tester
  const [regexPattern, setRegexPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexText, setRegexText] = useState(
    'Kontak: kresnaartha3@gmail.com atau hr@company.co.id.\nWebsite: https://portofolio.krisnaartha.my.id\nTelepon: +6282247846546'
  );

  const copyText = (key, text) => {
    playClickSound();
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const tools = [
    { id: 'json', label: 'JSON Formatter', icon: Braces },
    { id: 'jwt', label: 'JWT & Base64', icon: KeyRound },
    { id: 'color', label: t('Warna & Kontras', 'Color & Contrast'), icon: Palette },
    { id: 'password', label: 'Password & UUID', icon: ShieldCheck },
    { id: 'regex', label: 'Regex Tester', icon: Regex }
  ];

  // Computed JSON result
  const jsonResult = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonInput);
      const formatted = jsonIndent === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, jsonIndent);
      const keys = typeof parsed === 'object' && parsed !== null ? Object.keys(parsed).length : 0;
      return { valid: true, output: formatted, keys, error: null };
    } catch (err) {
      return { valid: false, output: '', keys: 0, error: err.message };
    }
  }, [jsonInput, jsonIndent]);

  // Computed Base64 / JWT result
  const jwtB64Result = useMemo(() => {
    const clean = b64Input.trim();
    if (!clean) return { ok: true, output: '' };
    try {
      if (b64Mode === 'encode') {
        return { ok: true, output: safeEncodeBase64(b64Input) };
      }
      if (b64Mode === 'decode') {
        return { ok: true, output: safeDecodeBase64(clean) };
      }
      const parts = clean.split('.');
      if (parts.length < 2) {
        return { ok: false, error: t('Format JWT harus memiliki minimal 2 bagian dipisah titik (header.payload).', 'JWT must have at least 2 dot-separated parts (header.payload).') };
      }
      const header = JSON.parse(safeDecodeBase64(parts[0]));
      const payload = JSON.parse(safeDecodeBase64(parts[1]));
      return {
        ok: true,
        header: JSON.stringify(header, null, 2),
        payload: JSON.stringify(payload, null, 2)
      };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, [b64Input, b64Mode, t]);

  // Computed Color & Contrast
  const colorInfo = useMemo(() => {
    const fg = hexToRgb(fgHex) || { r: 243, g: 244, b: 246 };
    const bg = hexToRgb(bgHex) || { r: 28, g: 28, b: 28 };
    const ratio = contrastRatio(fg, bg);
    return {
      fg,
      bg,
      fgHsl: rgbToHsl(fg.r, fg.g, fg.b),
      bgHsl: rgbToHsl(bg.r, bg.g, bg.b),
      ratio: ratio.toFixed(2),
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3.0,
      aaaNormal: ratio >= 7.0
    };
  }, [fgHex, bgHex]);

  // Computed Regex matches
  const regexResult = useMemo(() => {
    if (!regexPattern) return { ok: true, matches: [] };
    try {
      const safeFlags = regexFlags.includes('g') ? regexFlags : `${regexFlags}g`;
      const re = new RegExp(regexPattern, safeFlags);
      const matches = [];
      let m;
      let guard = 0;
      while ((m = re.exec(regexText)) !== null && guard < 100) {
        matches.push({ value: m[0], index: m.index });
        if (m[0].length === 0) re.lastIndex++;
        guard++;
      }
      return { ok: true, matches };
    } catch (err) {
      return { ok: false, error: err.message, matches: [] };
    }
  }, [regexPattern, regexFlags, regexText]);

  return (
    <div className="dt-app">
      {/* Sidebar Tool Selector */}
      <aside className="dt-sidebar" aria-label="Developer tools">
        <div className="dt-sidebar-title">DevToys</div>
        <nav className="dt-nav">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                className={`dt-nav-btn ${activeTool === tool.id ? 'is-active' : ''}`}
                onClick={() => { playClickSound(); setActiveTool(tool.id); }}
              >
                <Icon size={15} />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="dt-sidebar-foot">
          {t('100% berjalan lokal di browser.', '100% client-side in browser.')}
        </div>
      </aside>

      {/* Active Tool Workspace */}
      <main className="dt-main">
        {activeTool === 'json' && (
          <div className="dt-tool-view">
            <header className="dt-tool-header">
              <div>
                <h2>JSON Formatter &amp; Validator</h2>
                <p>{t('Rapikan, perkecil, dan validasi struktur JSON secara instan.', 'Format, minify, and validate JSON payloads instantly.')}</p>
              </div>
              <div className="dt-header-actions">
                <select
                  className="dt-select"
                  value={jsonIndent}
                  onChange={(e) => setJsonIndent(Number(e.target.value))}
                  aria-label="Indentation"
                >
                  <option value={2}>2 Spaces</option>
                  <option value={4}>4 Spaces</option>
                  <option value={0}>Minify</option>
                </select>
                <button
                  type="button"
                  className="dt-btn"
                  onClick={() => { playClickSound(); setJsonInput(SAMPLE_JSON); }}
                >
                  Sample
                </button>
                <button
                  type="button"
                  className="dt-btn dt-btn-primary"
                  disabled={!jsonResult.valid}
                  onClick={() => copyText('json', jsonResult.output)}
                >
                  {copiedKey === 'json' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'json' ? t('Disalin', 'Copied') : t('Salin', 'Copy')}</span>
                </button>
              </div>
            </header>

            <div className="dt-split">
              <div className="dt-pane">
                <div className="dt-pane-label">Input JSON</div>
                <textarea
                  className="dt-code-area selectable"
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  spellCheck={false}
                />
              </div>

              <div className="dt-pane">
                <div className="dt-pane-label">
                  <span>Output</span>
                  <span className={`dt-status-pill ${jsonResult.valid ? 'is-ok' : 'is-err'}`}>
                    {jsonResult.valid ? `Valid (${jsonResult.keys} keys)` : 'Invalid JSON'}
                  </span>
                </div>
                {jsonResult.valid ? (
                  <pre className="dt-code-output selectable">{jsonResult.output}</pre>
                ) : (
                  <div className="dt-error-box selectable">{jsonResult.error}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTool === 'jwt' && (
          <div className="dt-tool-view">
            <header className="dt-tool-header">
              <div>
                <h2>JWT &amp; Base64 Inspector</h2>
                <p>{t('Dekode token JWT atau lakukan encode/decode Base64 UTF-8 tanpa mengirim data ke server.', 'Decode JWT claims or encode/decode UTF-8 Base64 locally.')}</p>
              </div>
              <div className="dt-segmented">
                {[
                  { id: 'jwt', label: 'JWT Decode' },
                  { id: 'decode', label: 'Base64 Decode' },
                  { id: 'encode', label: 'Base64 Encode' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`dt-seg-btn ${b64Mode === m.id ? 'is-active' : ''}`}
                    onClick={() => {
                      playClickSound();
                      setB64Mode(m.id);
                      if (m.id === 'jwt') setB64Input(SAMPLE_JWT);
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </header>

            <div className="dt-stack">
              <div className="dt-pane">
                <div className="dt-pane-label">Input</div>
                <textarea
                  className="dt-code-area dt-area-sm selectable"
                  value={b64Input}
                  onChange={(e) => setB64Input(e.target.value)}
                  spellCheck={false}
                />
              </div>

              {!jwtB64Result.ok ? (
                <div className="dt-error-box">{jwtB64Result.error}</div>
              ) : b64Mode === 'jwt' ? (
                <div className="dt-split">
                  <div className="dt-pane">
                    <div className="dt-pane-label">Header</div>
                    <pre className="dt-code-output selectable">{jwtB64Result.header || ''}</pre>
                  </div>
                  <div className="dt-pane">
                    <div className="dt-pane-label">
                      <span>Payload</span>
                      <button
                        type="button"
                        className="dt-inline-btn"
                        onClick={() => copyText('jwt-payload', jwtB64Result.payload || '')}
                      >
                        {copiedKey === 'jwt-payload' ? t('Disalin', 'Copied') : t('Salin', 'Copy')}
                      </button>
                    </div>
                    <pre className="dt-code-output selectable">{jwtB64Result.payload || ''}</pre>
                  </div>
                </div>
              ) : (
                <div className="dt-pane">
                  <div className="dt-pane-label">
                    <span>Output</span>
                    <button
                      type="button"
                      className="dt-inline-btn"
                      onClick={() => copyText('b64-out', jwtB64Result.output || '')}
                    >
                      {copiedKey === 'b64-out' ? t('Disalin', 'Copied') : t('Salin', 'Copy')}
                    </button>
                  </div>
                  <pre className="dt-code-output selectable">{jwtB64Result.output}</pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTool === 'color' && (
          <div className="dt-tool-view">
            <header className="dt-tool-header">
              <div>
                <h2>{t('Konverter Warna & Cek Kontras WCAG', 'Color Converter & WCAG Contrast')}</h2>
                <p>{t('Uji rasio keterbacaan teks terhadap latar belakang sesuai standar aksesibilitas WCAG 2.1.', 'Check text readability contrast ratios against WCAG 2.1 standards.')}</p>
              </div>
            </header>

            <div className="dt-color-grid">
              <div className="dt-card">
                <label className="dt-color-row">
                  <span>{t('Warna Teks (Foreground)', 'Text Color (Foreground)')}</span>
                  <div className="dt-color-inputs">
                    <input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} />
                    <input type="text" className="dt-input selectable" value={fgHex} onChange={(e) => setFgHex(e.target.value)} />
                  </div>
                </label>
                <div className="dt-color-codes selectable">
                  <span>rgb({colorInfo.fg.r}, {colorInfo.fg.g}, {colorInfo.fg.b})</span>
                  <span>hsl({colorInfo.fgHsl.h}, {colorInfo.fgHsl.s}%, {colorInfo.fgHsl.l}%)</span>
                </div>
              </div>

              <div className="dt-card">
                <label className="dt-color-row">
                  <span>{t('Warna Latar (Background)', 'Background Color')}</span>
                  <div className="dt-color-inputs">
                    <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} />
                    <input type="text" className="dt-input selectable" value={bgHex} onChange={(e) => setBgHex(e.target.value)} />
                  </div>
                </label>
                <div className="dt-color-codes selectable">
                  <span>rgb({colorInfo.bg.r}, {colorInfo.bg.g}, {colorInfo.bg.b})</span>
                  <span>hsl({colorInfo.bgHsl.h}, {colorInfo.bgHsl.s}%, {colorInfo.bgHsl.l}%)</span>
                </div>
              </div>
            </div>

            <div className="dt-contrast-preview" style={{ backgroundColor: bgHex, color: fgHex }}>
              <div className="dt-contrast-ratio">{colorInfo.ratio}:1</div>
              <div className="dt-contrast-sample">
                {t('Contoh pratinjau keterbacaan teks antarmuka pada kombinasi warna ini.', 'Sample UI readability preview on this foreground and background pair.')}
              </div>
              <div className="dt-wcag-row">
                <span className={`dt-wcag-badge ${colorInfo.aaLarge ? 'pass' : 'fail'}`}>AA Large {colorInfo.aaLarge ? 'PASS' : 'FAIL'}</span>
                <span className={`dt-wcag-badge ${colorInfo.aaNormal ? 'pass' : 'fail'}`}>AA Normal {colorInfo.aaNormal ? 'PASS' : 'FAIL'}</span>
                <span className={`dt-wcag-badge ${colorInfo.aaaNormal ? 'pass' : 'fail'}`}>AAA {colorInfo.aaaNormal ? 'PASS' : 'FAIL'}</span>
              </div>
            </div>
          </div>
        )}

        {activeTool === 'password' && (
          <div className="dt-tool-view">
            <header className="dt-tool-header">
              <div>
                <h2>Password &amp; UUID Generator</h2>
                <p>{t('Menghasilkan kata sandi acak aman memakai Web Crypto API (crypto.getRandomValues).', 'Generates cryptographically secure passwords via Web Crypto API.')}</p>
              </div>
            </header>

            <div className="dt-card">
              <div className="dt-pw-output-row">
                <code className="dt-pw-text selectable">{generatedPw}</code>
                <button
                  type="button"
                  className="dt-btn"
                  onClick={() => { playClickSound(); setGeneratedPw(generateSecurePassword(pwLen, pwOpts)); }}
                  title="Regenerate"
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  type="button"
                  className="dt-btn dt-btn-primary"
                  onClick={() => copyText('pw', generatedPw)}
                >
                  {copiedKey === 'pw' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'pw' ? t('Disalin', 'Copied') : t('Salin', 'Copy')}</span>
                </button>
              </div>

              <div className="dt-pw-controls">
                <label className="dt-range-label">
                  <span>{t('Panjang', 'Length')}: <strong>{pwLen}</strong></span>
                  <input
                    type="range"
                    min={8}
                    max={40}
                    value={pwLen}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setPwLen(next);
                      setGeneratedPw(generateSecurePassword(next, pwOpts));
                    }}
                  />
                </label>

                <div className="dt-checkbox-row">
                  {[
                    { key: 'upper', label: 'A-Z' },
                    { key: 'lower', label: 'a-z' },
                    { key: 'numbers', label: '0-9' },
                    { key: 'symbols', label: '!@#$' }
                  ].map((opt) => (
                    <label key={opt.key} className="dt-check">
                      <input
                        type="checkbox"
                        checked={pwOpts[opt.key]}
                        onChange={(e) => {
                          const next = { ...pwOpts, [opt.key]: e.target.checked };
                          setPwOpts(next);
                          setGeneratedPw(generateSecurePassword(pwLen, next));
                        }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="dt-card">
              <div className="dt-pane-label" style={{ padding: 0, border: 'none', marginBottom: '8px' }}>
                <span>UUID v4 Generator</span>
                <button
                  type="button"
                  className="dt-inline-btn"
                  onClick={() => { playClickSound(); setUuids([crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()]); }}
                >
                  {t('Buat Baru', 'Regenerate')}
                </button>
              </div>
              <div className="dt-uuid-list">
                {uuids.map((id, idx) => (
                  <div key={id} className="dt-uuid-row">
                    <code className="selectable">{id}</code>
                    <button
                      type="button"
                      className="dt-inline-btn"
                      onClick={() => copyText(`uuid-${idx}`, id)}
                    >
                      {copiedKey === `uuid-${idx}` ? t('Disalin', 'Copied') : t('Salin', 'Copy')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTool === 'regex' && (
          <div className="dt-tool-view">
            <header className="dt-tool-header">
              <div>
                <h2>Regex Tester</h2>
                <p>{t('Uji pola regular expression dengan preset umum dan lihat kecocokan seketika.', 'Test regular expressions with common presets and instant match extraction.')}</p>
              </div>
              <div className="dt-header-actions">
                {[
                  { label: 'Email', pat: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
                  { label: 'URL', pat: 'https?:\\/\\/[^\\s]+' },
                  { label: 'HP ID', pat: '(?:\\+62|62|0)8[1-9][0-9]{7,10}' }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="dt-btn"
                    onClick={() => { playClickSound(); setRegexPattern(preset.pat); }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </header>

            <div className="dt-regex-bar">
              <input
                type="text"
                className="dt-input dt-regex-input selectable"
                value={regexPattern}
                onChange={(e) => setRegexPattern(e.target.value)}
                placeholder="Pattern..."
              />
              <input
                type="text"
                className="dt-input dt-flags-input selectable"
                value={regexFlags}
                onChange={(e) => setRegexFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
                placeholder="gi"
                maxLength={5}
                title="Flags"
              />
            </div>

            <div className="dt-split">
              <div className="dt-pane">
                <div className="dt-pane-label">{t('Teks Uji', 'Test String')}</div>
                <textarea
                  className="dt-code-area selectable"
                  value={regexText}
                  onChange={(e) => setRegexText(e.target.value)}
                  spellCheck={false}
                />
              </div>
              <div className="dt-pane">
                <div className="dt-pane-label">
                  <span>{t('Hasil Cocok', 'Matches')}</span>
                  <span className={`dt-status-pill ${regexResult.ok ? 'is-ok' : 'is-err'}`}>
                    {regexResult.ok ? `${regexResult.matches.length} found` : 'Error'}
                  </span>
                </div>
                {!regexResult.ok ? (
                  <div className="dt-error-box">{regexResult.error}</div>
                ) : regexResult.matches.length === 0 ? (
                  <div className="dt-empty-box">{t('Tidak ada kecocokan ditemukan.', 'No matches found.')}</div>
                ) : (
                  <div className="dt-matches-list">
                    {regexResult.matches.map((m, i) => (
                      <div key={i} className="dt-match-item">
                        <code className="selectable">{m.value}</code>
                        <span>index {m.index}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
