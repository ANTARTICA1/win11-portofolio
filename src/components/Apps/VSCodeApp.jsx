import React, { useState, useMemo, useRef } from 'react';
import {
  Files,
  ChevronRight,
  ChevronDown,
  FileCode2,
  Copy,
  Check,
  ExternalLink,
  Play,
  RotateCcw,
  PanelLeft,
  Info
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { playClickSound } from '../../utils/sound';
import './VSCodeApp.css';

const PLAYGROUND_DEFAULT = `<!doctype html>
<html>
<head>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #14171f;
      color: #f3f4f6;
      font-family: "Segoe UI", sans-serif;
    }
    .card {
      padding: 24px 28px;
      border-radius: 10px;
      background: #1e2430;
      border: 1px solid rgba(255,255,255,0.12);
      text-align: center;
      max-width: 300px;
    }
    h3 { margin: 0 0 8px; font-size: 18px; }
    p { margin: 0 0 14px; font-size: 13px; color: #9ca3af; }
    button {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      background: #0078d4;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h3>Live Playground</h3>
    <p>Edit HTML/CSS di sebelah kiri lalu lihat hasilnya langsung di sini.</p>
    <button onclick="this.textContent='Clicked!'">Test Interaksi</button>
  </div>
</body>
</html>`;

const CODE_PROJECTS = [
  {
    folder: 'tatagih',
    label: 'tatagih (Laravel + AI)',
    repo: 'https://github.com/ANTARTICA1/Subscription-Guard',
    files: [
      {
        id: 'tatagih-analyzer',
        name: 'BillingAnalyzerService.php',
        lang: 'PHP',
        noteId: 'Memisahkan kalkulasi deteksi langganan pasif (vampire spending) ke Service Layer terisolasi agar mudah diuji unit-test dan tidak membebani Controller.',
        noteEn: 'Isolates passive subscription (vampire spending) detection into a dedicated Service Layer for unit testability and lean controllers.',
        code: `<?php

namespace App\\Services\\Billing;

use App\\Models\\Subscription;
use Illuminate\\Support\\Collection;

class BillingAnalyzerService
{
    public function detectWastefulSpending(Collection $subscriptions): array
    {
        $flagged = [];
        $monthlyTotal = 0.0;

        foreach ($subscriptions as $sub) {
            $normalized = $this->normalizeToMonthly($sub->amount, $sub->cycle);
            $monthlyTotal += $normalized;

            $daysUnused = now()->diffInDays($sub->last_used_at ?? $sub->created_at);
            if ($daysUnused >= 45 && $sub->status === 'active') {
                $flagged[] = [
                    'name' => $sub->provider_name,
                    'monthly_cost' => round($normalized, 2),
                    'days_unused' => $daysUnused,
                    'severity' => $normalized >= 150000 ? 'high' : 'medium',
                ];
            }
        }

        return [
            'monthly_burn' => round($monthlyTotal, 2),
            'flagged_count' => count($flagged),
            'items' => $flagged,
        ];
    }

    private function normalizeToMonthly(float $amount, string $cycle): float
    {
        return match ($cycle) {
            'yearly' => $amount / 12,
            'weekly' => $amount * 4.33,
            default => $amount,
        };
    }
}`
      }
    ]
  },
  {
    folder: 'sigap',
    label: 'sigap (Flutter Security)',
    repo: 'https://github.com/ANTARTICA1/sigap-flutter',
    files: [
      {
        id: 'sigap-motion',
        name: 'MotionSensorGuard.dart',
        lang: 'Dart',
        noteId: 'Menggunakan magnitudo vektor 3-sumbu dengan debounce 250ms untuk membedakan getaran meja normal dari gerakan pencurian ponsel secara akurat.',
        noteEn: 'Uses 3-axis vector magnitude with a 250ms debounce window to reliably separate table vibrations from actual phone theft motion.',
        code: `import 'dart:async';
import 'dart:math';
import 'package:sensors_plus/sensors_plus.dart';

class MotionSensorGuard {
  final double threshold;
  final void Function(double delta) onBreachDetected;

  StreamSubscription<UserAccelerometerEvent>? _sub;
  DateTime? _lastTrigger;

  MotionSensorGuard({
    this.threshold = 2.8,
    required this.onBreachDetected,
  });

  void arm() {
    _sub?.cancel();
    _sub = userAccelerometerEventStream().listen((event) {
      final magnitude = sqrt(
        event.x * event.x + event.y * event.y + event.z * event.z,
      );

      if (magnitude >= threshold) {
        final now = DateTime.now();
        if (_lastTrigger == null ||
            now.difference(_lastTrigger!).inMilliseconds > 250) {
          _lastTrigger = now;
          onBreachDetected(magnitude);
        }
      }
    });
  }

  void disarm() {
    _sub?.cancel();
    _sub = null;
  }
}`
      }
    ]
  },
  {
    folder: 'lintas',
    label: 'lintas (Flutter + Win32)',
    repo: 'https://github.com/ANTARTICA1/lintas-flutter',
    files: [
      {
        id: 'lintas-bridge',
        name: 'LocalSocketHandshake.dart',
        lang: 'Dart',
        noteId: 'Pairing perangkat lokal memakai token sesi berbasis SHA-256 tanpa server cloud sehingga latensi trackpad tetap di bawah 10ms pada Wi-Fi lokal.',
        noteEn: 'Local device pairing uses SHA-256 session tokens with zero cloud relay, keeping wireless trackpad latency under 10ms over LAN.',
        code: `import 'dart:convert';
import 'package:crypto/crypto.dart';

class LocalSocketHandshake {
  static String createSessionSignature({
    required String deviceId,
    required String pairingPin,
    required int timestamp,
  }) {
    final payload = '$deviceId:$pairingPin:$timestamp';
    final digest = sha256.convert(utf8.encode(payload));
    return digest.toString();
  }

  static Map<String, dynamic> buildPointerPacket(double dx, double dy) {
    return {
      'type': 'pointer_delta',
      'dx': dx.round(),
      'dy': dy.round(),
      'ts': DateTime.now().millisecondsSinceEpoch,
    };
  }
}`
      }
    ]
  },
  {
    folder: 'windows-os',
    label: 'windows-os (Portfolio)',
    repo: 'https://github.com/ANTARTICA1/win11-portofolio',
    files: [
      {
        id: 'os-codebreaker',
        name: 'evaluateTiles.js',
        lang: 'JavaScript',
        noteId: 'Algoritma 2-pass untuk umpan balik warna per kotak di Code Breaker agar digit ganda tetap dievaluasi presisi tanpa false-positive.',
        noteEn: 'Two-pass evaluation algorithm for per-tile feedback in Code Breaker, ensuring duplicate digits are scored accurately with zero false positives.',
        code: `export function evaluateTiles(guessArr, targetArr) {
  const states = Array(targetArr.length).fill('absent');
  const remaining = {};

  // Pass 1: exact positional matches
  for (let i = 0; i < targetArr.length; i++) {
    if (guessArr[i] === targetArr[i]) {
      states[i] = 'exact';
    } else {
      remaining[targetArr[i]] = (remaining[targetArr[i]] || 0) + 1;
    }
  }

  // Pass 2: misplaced matches from remaining pool
  for (let i = 0; i < guessArr.length; i++) {
    if (states[i] === 'exact') continue;
    const digit = guessArr[i];
    if (remaining[digit] > 0) {
      states[i] = 'misplaced';
      remaining[digit]--;
    }
  }

  return states;
}`
      }
    ]
  },
  {
    folder: 'playground',
    label: 'playground (Live)',
    repo: null,
    files: [
      {
        id: 'playground-html',
        name: 'index.html',
        lang: 'HTML',
        isPlayground: true,
        noteId: 'Sandbox HTML/CSS langsung di dalam browser (client-side). Ubah kode untuk mencoba hasil pratinjau seketika.',
        noteEn: 'Client-side HTML/CSS sandbox inside the browser. Edit the code to test live preview immediately.',
        code: PLAYGROUND_DEFAULT
      }
    ]
  }
];

const KEYWORDS = new Set([
  'import', 'export', 'from', 'function', 'const', 'let', 'var', 'return',
  'if', 'else', 'for', 'continue', 'class', 'namespace', 'use', 'public',
  'private', 'static', 'final', 'void', 'required', 'new', 'match', 'default',
  'foreach', 'as', 'array', 'float', 'string', 'double', 'int', 'bool', 'null',
  'true', 'false', 'this'
]);

const TOKEN_RE = /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\$[A-Za-z_][A-Za-z0-9_]*)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)(?=\s*\()|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(<\?php)/g;

function highlightLine(line) {
  const parts = [];
  let lastIdx = 0;
  let match;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(line.slice(lastIdx, match.index));
    }
    const [full, comment, str, phpVar, num, fnCall, ident, phpTag] = match;
    if (comment) {
      parts.push(<span key={match.index} className="vsc-tok-comment">{full}</span>);
    } else if (str) {
      parts.push(<span key={match.index} className="vsc-tok-string">{full}</span>);
    } else if (phpVar) {
      parts.push(<span key={match.index} className="vsc-tok-attr">{full}</span>);
    } else if (num) {
      parts.push(<span key={match.index} className="vsc-tok-number">{full}</span>);
    } else if (phpTag) {
      parts.push(<span key={match.index} className="vsc-tok-keyword">{full}</span>);
    } else if (fnCall) {
      if (KEYWORDS.has(fnCall)) {
        parts.push(<span key={match.index} className="vsc-tok-keyword">{full}</span>);
      } else {
        parts.push(<span key={match.index} className="vsc-tok-fn">{full}</span>);
      }
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        parts.push(<span key={match.index} className="vsc-tok-keyword">{full}</span>);
      } else if (/^[A-Z]/.test(ident)) {
        parts.push(<span key={match.index} className="vsc-tok-type">{full}</span>);
      } else {
        parts.push(full);
      }
    }
    lastIdx = match.index + full.length;
  }

  if (lastIdx < line.length) {
    parts.push(line.slice(lastIdx));
  }
  return parts.length > 0 ? parts : ' ';
}

function highlightCssValue(val, keyPrefix) {
  const nodes = [];
  const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%|s|ms|deg|fr)?\b)|(\b[a-zA-Z-]+)(?=\()|(\b(?:none|auto|solid|grid|flex|block|inline-block|center|pointer|bold|sans-serif|monospace|serif|transparent|inherit|relative|absolute|fixed|hidden)\b)/g;
  let last = 0;
  let m;
  while ((m = re.exec(val)) !== null) {
    if (m.index > last) nodes.push(val.slice(last, m.index));
    const [full, str, hex, num, fn, kw] = m;
    if (str) {
      nodes.push(<span key={`${keyPrefix}-s-${m.index}`} className="vsc-tok-string">{full}</span>);
    } else if (hex) {
      nodes.push(<span key={`${keyPrefix}-h-${m.index}`} className="vsc-tok-hex">{full}</span>);
    } else if (num) {
      nodes.push(<span key={`${keyPrefix}-n-${m.index}`} className="vsc-tok-number">{full}</span>);
    } else if (fn) {
      nodes.push(<span key={`${keyPrefix}-f-${m.index}`} className="vsc-tok-fn">{full}</span>);
    } else if (kw) {
      nodes.push(<span key={`${keyPrefix}-k-${m.index}`} className="vsc-tok-string">{full}</span>);
    }
    last = m.index + full.length;
  }
  if (last < val.length) nodes.push(val.slice(last));
  return nodes;
}

function highlightCssBlock(cssText, keyPrefix) {
  const nodes = [];
  let i = 0;
  let inRule = false;
  let k = 0;

  while (i < cssText.length) {
    // CSS comment
    if (cssText[i] === '/' && cssText[i + 1] === '*') {
      const end = cssText.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? cssText.length : end + 2;
      nodes.push(<span key={`${keyPrefix}-c-${k++}`} className="vsc-tok-comment">{cssText.slice(i, sliceEnd)}</span>);
      i = sliceEnd;
      continue;
    }

    if (cssText[i] === '{') {
      inRule = true;
      nodes.push(<span key={`${keyPrefix}-b-${k++}`} className="vsc-tok-brace">{'{'}</span>);
      i += 1;
      continue;
    }

    if (cssText[i] === '}') {
      inRule = false;
      nodes.push(<span key={`${keyPrefix}-b-${k++}`} className="vsc-tok-brace">{'}'}</span>);
      i += 1;
      continue;
    }

    if (!inRule) {
      // Selector text until '{' or '/*'
      const nextBrace = cssText.indexOf('{', i);
      const nextComment = cssText.indexOf('/*', i);
      let next = cssText.length;
      if (nextBrace !== -1) next = Math.min(next, nextBrace);
      if (nextComment !== -1) next = Math.min(next, nextComment);
      const chunk = cssText.slice(i, next);
      // Preserve leading/trailing whitespace outside selector span
      const selMatch = /^(\s*)([\s\S]*?)(\s*)$/.exec(chunk);
      if (selMatch && selMatch[2]) {
        if (selMatch[1]) nodes.push(selMatch[1]);
        nodes.push(<span key={`${keyPrefix}-sel-${k++}`} className="vsc-tok-selector">{selMatch[2]}</span>);
        if (selMatch[3]) nodes.push(selMatch[3]);
      } else {
        nodes.push(chunk);
      }
      i = next;
    } else {
      // Inside CSS declaration block: property: value;
      const nextClose = cssText.indexOf('}', i);
      const nextSemi = cssText.indexOf(';', i);
      const nextComment = cssText.indexOf('/*', i);
      let declEnd = cssText.length;
      if (nextClose !== -1) declEnd = Math.min(declEnd, nextClose);
      if (nextSemi !== -1) declEnd = Math.min(declEnd, nextSemi + 1);
      if (nextComment !== -1) declEnd = Math.min(declEnd, nextComment);

      const chunk = cssText.slice(i, declEnd);
      const colonIdx = chunk.indexOf(':');
      if (colonIdx !== -1) {
        const propPart = chunk.slice(0, colonIdx);
        const valPart = chunk.slice(colonIdx + 1);
        const propMatch = /^(\s*)([a-zA-Z-]+)(\s*)$/.exec(propPart);
        if (propMatch) {
          if (propMatch[1]) nodes.push(propMatch[1]);
          nodes.push(<span key={`${keyPrefix}-p-${k++}`} className="vsc-tok-attr">{propMatch[2]}</span>);
          if (propMatch[3]) nodes.push(propMatch[3]);
        } else {
          nodes.push(propPart);
        }
        nodes.push(<span key={`${keyPrefix}-col-${k++}`} className="vsc-tok-punct">:</span>);
        nodes.push(...highlightCssValue(valPart, `${keyPrefix}-v-${k++}`));
      } else {
        nodes.push(chunk);
      }
      i = declEnd;
    }
  }

  return nodes;
}

function highlightHtmlTag(tagText, keyPrefix) {
  // Matches <, </, <!doctype, tagName, attributes, > or />
  const m = /^(<\/?|<!)([A-Za-z0-9-]+)([\s\S]*?)(\/?>)$/.exec(tagText);
  if (!m) return <span key={keyPrefix} className="vsc-tok-tag">{tagText}</span>;

  const [, openBracket, tagName, attrSection, closeBracket] = m;
  const nodes = [
    <span key={`${keyPrefix}-ob`} className="vsc-tok-punct">{openBracket}</span>,
    <span key={`${keyPrefix}-tn`} className="vsc-tok-tag">{tagName}</span>
  ];

  if (attrSection) {
    const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+)/g;
    let last = 0;
    let am;
    while ((am = attrRe.exec(attrSection)) !== null) {
      if (am.index > last) nodes.push(attrSection.slice(last, am.index));
      const [, attrName, eq, attrVal] = am;
      nodes.push(<span key={`${keyPrefix}-an-${am.index}`} className="vsc-tok-attr">{attrName}</span>);
      nodes.push(<span key={`${keyPrefix}-eq-${am.index}`} className="vsc-tok-punct">{eq}</span>);
      nodes.push(<span key={`${keyPrefix}-av-${am.index}`} className="vsc-tok-string">{attrVal}</span>);
      last = am.index + am[0].length;
    }
    if (last < attrSection.length) {
      // e.g. `html` inside `<!doctype html>`
      nodes.push(<span key={`${keyPrefix}-rem`} className="vsc-tok-attr">{attrSection.slice(last)}</span>);
    }
  }

  nodes.push(<span key={`${keyPrefix}-cb`} className="vsc-tok-punct">{closeBracket}</span>);
  return nodes;
}

function highlightHtmlCss(code) {
  const nodes = [];
  const tokenRe = /(<!--[\s\S]*?-->)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<\/?[A-Za-z!][^>]*>)/gi;
  let last = 0;
  let m;
  let idx = 0;

  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) {
      nodes.push(code.slice(last, m.index));
    }
    const [full, comment, styleOpen, styleBody, styleClose, tag] = m;
    if (comment) {
      nodes.push(<span key={`hc-${idx++}`} className="vsc-tok-comment">{full}</span>);
    } else if (styleOpen) {
      nodes.push(...highlightHtmlTag(styleOpen, `so-${idx++}`));
      nodes.push(...highlightCssBlock(styleBody, `sb-${idx++}`));
      nodes.push(...highlightHtmlTag(styleClose, `sc-${idx++}`));
    } else if (tag) {
      const tagNodes = highlightHtmlTag(tag, `tg-${idx++}`);
      if (Array.isArray(tagNodes)) nodes.push(...tagNodes);
      else nodes.push(tagNodes);
    }
    last = m.index + full.length;
  }

  if (last < code.length) {
    nodes.push(code.slice(last));
  }

  return nodes;
}

function getFileIconClass(langName) {
  if (langName === 'PHP') return 'vsc-file-ico is-php';
  if (langName === 'JavaScript') return 'vsc-file-ico is-js';
  if (langName === 'HTML') return 'vsc-file-ico is-html';
  return 'vsc-file-ico is-dart';
}

export const VSCodeApp = ({ initialFileId = 'tatagih-analyzer' }) => {
  const { lang, t } = useLanguage();
  const [expandedFolders, setExpandedFolders] = useState(() => ({
    tatagih: true,
    sigap: true,
    lintas: true,
    'windows-os': true,
    playground: true
  }));

  const allFiles = useMemo(() => {
    const map = {};
    CODE_PROJECTS.forEach((proj) => {
      proj.files.forEach((f) => {
        map[f.id] = { ...f, folder: proj.folder, repo: proj.repo };
      });
    });
    return map;
  }, []);

  const [activeFileId, setActiveFileId] = useState(() => (allFiles[initialFileId] ? initialFileId : 'tatagih-analyzer'));
  const [openTabs, setOpenTabs] = useState(() => [allFiles[initialFileId] ? initialFileId : 'tatagih-analyzer', 'playground-html']);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [playgroundCode, setPlaygroundCode] = useState(PLAYGROUND_DEFAULT);
  const pgHighlightRef = useRef(null);
  const pgGutterRef = useRef(null);

  const activeFile = allFiles[activeFileId] || allFiles['tatagih-analyzer'];

  const highlightedPlayground = useMemo(() => highlightHtmlCss(playgroundCode), [playgroundCode]);
  const playgroundLineCount = useMemo(() => playgroundCode.split('\n').length, [playgroundCode]);

  const handlePlaygroundScroll = (e) => {
    const { scrollTop, scrollLeft } = e.target;
    if (pgHighlightRef.current) {
      pgHighlightRef.current.scrollTop = scrollTop;
      pgHighlightRef.current.scrollLeft = scrollLeft;
    }
    if (pgGutterRef.current) {
      pgGutterRef.current.scrollTop = scrollTop;
    }
  };

  const handlePlaygroundKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${playgroundCode.slice(0, start)}  ${playgroundCode.slice(end)}`;
      setPlaygroundCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleOpenFile = (fileId) => {
    playClickSound();
    setActiveFileId(fileId);
    setOpenTabs((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]));
  };

  const handleCloseTab = (fileId, e) => {
    e.stopPropagation();
    playClickSound();
    const nextTabs = openTabs.filter((id) => id !== fileId);
    if (nextTabs.length === 0) return;
    setOpenTabs(nextTabs);
    if (activeFileId === fileId) {
      setActiveFileId(nextTabs[nextTabs.length - 1]);
    }
  };

  const handleCopy = () => {
    playClickSound();
    const content = activeFile.isPlayground ? playgroundCode : activeFile.code;
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const codeLines = useMemo(() => {
    if (activeFile.isPlayground) return [];
    return activeFile.code.split('\n');
  }, [activeFile]);

  return (
    <div className="vsc-app">
      {/* Main Workbench */}
      <div className="vsc-workbench">
        {/* Compact Activity Bar */}
        <div className="vsc-activity">
          <button
            type="button"
            className={`vsc-act-btn ${sidebarOpen ? 'is-active' : ''}`}
            onClick={() => { playClickSound(); setSidebarOpen((p) => !p); }}
            title={t('Tampilkan / Sembunyikan Explorer', 'Toggle Explorer')}
            aria-label="Toggle Explorer"
          >
            <Files size={18} />
          </button>
          <button
            type="button"
            className={`vsc-act-btn ${activeFile.isPlayground ? 'is-active' : ''}`}
            onClick={() => handleOpenFile('playground-html')}
            title={t('Buka Live Playground', 'Open Live Playground')}
            aria-label="Live Playground"
          >
            <Play size={17} />
          </button>
        </div>

        {/* File Tree Sidebar */}
        {sidebarOpen && (
          <aside className="vsc-sidebar" aria-label="Explorer">
            <div className="vsc-sidebar-header">
              <span>EXPLORER</span>
              <button
                type="button"
                className="vsc-sidebar-close"
                onClick={() => setSidebarOpen(false)}
                title={t('Tutup panel', 'Hide panel')}
              >
                <PanelLeft size={14} />
              </button>
            </div>

            <div className="vsc-tree">
              {CODE_PROJECTS.map((proj) => {
                const isOpen = Boolean(expandedFolders[proj.folder]);
                return (
                  <div key={proj.folder} className="vsc-folder-group">
                    <button
                      type="button"
                      className="vsc-folder-btn"
                      onClick={() => {
                        playClickSound();
                        setExpandedFolders((prev) => ({ ...prev, [proj.folder]: !prev[proj.folder] }));
                      }}
                    >
                      {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <span>{proj.label}</span>
                    </button>

                    {isOpen && (
                      <div className="vsc-file-list">
                        {proj.files.map((file) => (
                          <button
                            key={file.id}
                            type="button"
                            className={`vsc-file-btn ${activeFileId === file.id ? 'is-active' : ''}`}
                            onClick={() => handleOpenFile(file.id)}
                          >
                            <FileCode2 size={14} className={getFileIconClass(file.lang)} />
                            <span>{file.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Editor Area */}
        <section className="vsc-editor-area">
          {/* Tabs Strip */}
          <div className="vsc-tabs-bar">
            <div className="vsc-tabs-scroll">
              {openTabs.map((tabId) => {
                const file = allFiles[tabId];
                if (!file) return null;
                const isActive = tabId === activeFileId;
                return (
                  <div
                    key={tabId}
                    role="tab"
                    tabIndex={0}
                    aria-selected={isActive}
                    className={`vsc-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleOpenFile(tabId)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleOpenFile(tabId); }}
                  >
                    <FileCode2 size={13} className={getFileIconClass(file.lang)} />
                    <span>{file.name}</span>
                    {openTabs.length > 1 && (
                      <button
                        type="button"
                        className="vsc-tab-close"
                        onClick={(e) => handleCloseTab(tabId, e)}
                        aria-label={`Close ${file.name}`}
                      >
                        x
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="vsc-editor-actions">
              {activeFile.isPlayground && (
                <button
                  type="button"
                  className="vsc-mini-btn"
                  onClick={() => { playClickSound(); setPlaygroundCode(PLAYGROUND_DEFAULT); }}
                  title={t('Reset kode playground', 'Reset playground code')}
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
              <button type="button" className="vsc-mini-btn" onClick={handleCopy}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? t('Disalin', 'Copied') : t('Salin', 'Copy')}</span>
              </button>
              {activeFile.repo && (
                <a
                  href={activeFile.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vsc-mini-btn"
                >
                  <ExternalLink size={13} />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* Architecture Rationale Note */}
          <div className="vsc-note-bar">
            <Info size={14} className="vsc-note-icon" />
            <span>{lang === 'en' ? activeFile.noteEn : activeFile.noteId}</span>
          </div>

          {/* Code Viewer OR Live Playground */}
          {activeFile.isPlayground ? (
            <div className="vsc-playground">
              <div className="vsc-pg-editor">
                <div className="vsc-pg-label">HTML / CSS Editor</div>
                <div className="vsc-pg-codewrap">
                  <div ref={pgGutterRef} className="vsc-pg-gutter" aria-hidden="true">
                    {Array.from({ length: playgroundLineCount }, (_, idx) => (
                      <div key={idx} className="vsc-pg-ln">{idx + 1}</div>
                    ))}
                  </div>
                  <div className="vsc-pg-surface">
                    <pre ref={pgHighlightRef} className="vsc-pg-highlight" aria-hidden="true">
                      <code>{highlightedPlayground}{'\n'}</code>
                    </pre>
                    <textarea
                      className="vsc-pg-textarea selectable"
                      value={playgroundCode}
                      onChange={(e) => setPlaygroundCode(e.target.value)}
                      onScroll={handlePlaygroundScroll}
                      onKeyDown={handlePlaygroundKeyDown}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                    />
                  </div>
                </div>
              </div>
              <div className="vsc-pg-preview">
                <div className="vsc-pg-label">{t('Pratinjau Langsung', 'Live Preview')}</div>
                <iframe
                  title="Live HTML Playground"
                  srcDoc={playgroundCode}
                  sandbox="allow-scripts"
                  className="vsc-pg-iframe"
                />
              </div>
            </div>
          ) : (
            <div className="vsc-code-scroll selectable">
              <table className="vsc-code-table">
                <tbody>
                  {codeLines.map((line, i) => (
                    <tr key={i}>
                      <td className="vsc-ln">{i + 1}</td>
                      <td className="vsc-lc">{highlightLine(line)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Authentic VS Code Status Bar */}
      <footer className="vsc-statusbar">
        <div className="vsc-status-left">
          <span>main</span>
          <span>{activeFile.folder}/{activeFile.name}</span>
        </div>
        <div className="vsc-status-right">
          <span>{activeFile.lang}</span>
          <span>UTF-8</span>
          <span>Spaces: 2</span>
        </div>
      </footer>
    </div>
  );
};
