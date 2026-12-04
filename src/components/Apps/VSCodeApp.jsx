import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  Info,
  Terminal,
  Smartphone,
  Monitor,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { playClickSound } from '../../utils/sound';
import './VSCodeApp.css';

const PLAYGROUND_PRESETS = [
  {
    id: 'particles',
    labelId: 'Kanvas Partikel',
    labelEn: 'Particle Canvas',
    code: `<!doctype html>
<html>
<head>
  <style>
    body {
      margin: 0;
      overflow: hidden;
      background: #0d1117;
      font-family: "Segoe UI", sans-serif;
    }
    canvas { display: block; }
    .hud {
      position: fixed;
      top: 14px;
      left: 14px;
      color: #e6edf3;
      font-size: 12px;
      background: rgba(22, 27, 34, 0.8);
      border: 1px solid rgba(255,255,255,0.12);
      padding: 8px 12px;
      border-radius: 6px;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <div class="hud">Gerakkan mouse & klik untuk efek partikel</div>
  <canvas id="c"></canvas>
  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dots = [];
    const mouse = { x: -999, y: -999 };
    function init() {
      w = canvas.width = Math.max(innerWidth, 300);
      h = canvas.height = Math.max(innerHeight, 300);
      if (dots.length === 0) {
        dots = Array.from({ length: 48 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4
        }));
      }
    }
    init();
    addEventListener('resize', init);
    addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    addEventListener('click', e => {
      for (let i = 0; i < 6; i++) {
        dots.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4
        });
      }
      if (dots.length > 90) dots.splice(0, 6);
      console.log('Total partikel:', dots.length);
    });

    function loop() {
      ctx.fillStyle = 'rgba(13, 17, 23, 0.28)';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        const dx = mouse.x - d.x;
        const dy = mouse.y - d.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + (1 - dist / 130) + ')';
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    loop();
  </script>
</body>
</html>`
  },
  {
    id: 'synth',
    labelId: 'Mini Synth Pad',
    labelEn: 'Mini Synth Pad',
    code: `<!doctype html>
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
    .wrap { text-align: center; }
    h3 { margin: 0 0 6px; font-size: 16px; }
    p { margin: 0 0 16px; font-size: 12px; color: #9ca3af; }
    .grid {
      display: grid;
      grid-template-columns: repeat(3, 86px);
      gap: 10px;
    }
    .pad {
      height: 76px;
      border: 1px solid rgba(255,255,255,0.14);
      border-radius: 8px;
      background: #1f2430;
      color: #f8fafc;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.08s, background 0.12s;
    }
    .pad:active, .pad.hit {
      transform: scale(0.94);
      background: #0078d4;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <h3>Web Audio Synth Pad</h3>
    <p>Klik tombol atau tekan keyboard A S D F G H</p>
    <div class="grid" id="pads"></div>
  </div>
  <script>
    const notes = [
      { key: 'a', label: 'C4', freq: 261.6 },
      { key: 's', label: 'D4', freq: 293.7 },
      { key: 'd', label: 'E4', freq: 329.6 },
      { key: 'f', label: 'G4', freq: 392.0 },
      { key: 'g', label: 'A4', freq: 440.0 },
      { key: 'h', label: 'C5', freq: 523.3 }
    ];
    let audioCtx = null;
    function playNote(note, el) {
      if (!audioCtx) audioCtx = new AudioContext();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note.freq;
      gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
      el.classList.add('hit');
      setTimeout(() => el.classList.remove('hit'), 140);
      console.log('Play:', note.label, note.freq + 'Hz');
    }

    const box = document.getElementById('pads');
    notes.forEach(n => {
      const btn = document.createElement('button');
      btn.className = 'pad';
      btn.id = 'pad-' + n.key;
      btn.textContent = n.label + ' (' + n.key.toUpperCase() + ')';
      btn.onclick = () => playNote(n, btn);
      box.appendChild(btn);
    });

    addEventListener('keydown', e => {
      const n = notes.find(x => x.key === e.key.toLowerCase());
      if (n) playNote(n, document.getElementById('pad-' + n.key));
    });
  </script>
</body>
</html>`
  },
  {
    id: 'stopwatch',
    labelId: 'Stopwatch',
    labelEn: 'Stopwatch',
    code: `<!doctype html>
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
    .panel { text-align: center; width: 260px; }
    .time {
      font-family: Consolas, monospace;
      font-size: 38px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 16px;
      color: #38bdf8;
    }
    .row { display: flex; gap: 8px; justify-content: center; }
    button {
      padding: 8px 14px;
      border-radius: 6px;
      border: 1px solid rgba(255,255,255,0.14);
      background: #1f2430;
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    button.primary { background: #0078d4; border-color: #0078d4; }
    ul {
      list-style: none;
      padding: 0;
      margin: 14px 0 0;
      font-family: Consolas, monospace;
      font-size: 12px;
      color: #9ca3af;
      max-height: 110px;
      overflow: auto;
    }
  </style>
</head>
<body>
  <div class="panel">
    <div class="time" id="disp">00:00.00</div>
    <div class="row">
      <button class="primary" id="toggle">Start</button>
      <button id="lap">Lap</button>
      <button id="reset">Reset</button>
    </div>
    <ul id="laps"></ul>
  </div>
  <script>
    let ms = 0, timer = null;
    const disp = document.getElementById('disp');
    const toggle = document.getElementById('toggle');
    const laps = document.getElementById('laps');

    function fmt(t) {
      const m = String(Math.floor(t / 60000)).padStart(2, '0');
      const s = String(Math.floor((t % 60000) / 1000)).padStart(2, '0');
      const c = String(Math.floor((t % 1000) / 10)).padStart(2, '0');
      return m + ':' + s + '.' + c;
    }

    toggle.onclick = () => {
      if (timer) {
        clearInterval(timer); timer = null;
        toggle.textContent = 'Start';
      } else {
        const start = Date.now() - ms;
        timer = setInterval(() => {
          ms = Date.now() - start;
          disp.textContent = fmt(ms);
        }, 30);
        toggle.textContent = 'Pause';
      }
    };
    document.getElementById('lap').onclick = () => {
      if (!ms) return;
      const li = document.createElement('li');
      li.textContent = 'Lap ' + (laps.children.length + 1) + ' — ' + fmt(ms);
      laps.prepend(li);
      console.log(li.textContent);
    };
    document.getElementById('reset').onclick = () => {
      clearInterval(timer); timer = null; ms = 0;
      disp.textContent = '00:00.00';
      toggle.textContent = 'Start';
      laps.innerHTML = '';
    };
  </script>
</body>
</html>`
  },
  {
    id: 'card',
    labelId: 'Kartu',
    labelEn: 'Card',
    code: `<!doctype html>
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
      max-width: 280px;
    }
    h3 { margin: 0 0 8px; font-size: 18px; }
    p { margin: 0 0 16px; font-size: 13px; color: #9ca3af; }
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
    <p>Edit HTML, CSS, atau JS di kiri lalu lihat hasilnya langsung.</p>
    <button id="btn">Klik: 0</button>
  </div>
  <script>
    let count = 0;
    const btn = document.getElementById('btn');
    btn.onclick = () => {
      count++;
      btn.textContent = 'Klik: ' + count;
      console.log('Tombol diklik:', count);
    };
  </script>
</body>
</html>`
  }
];

const PLAYGROUND_DEFAULT = PLAYGROUND_PRESETS[0].code;

const CONSOLE_BRIDGE_SCRIPT = `<script>
(function(){
  const post = (type, args) => {
    try {
      parent.postMessage({
        __vscPgLog: true,
        type,
        text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')
      }, '*');
    } catch {}
  };
  const origLog = console.log;
  console.log = function(...args) { post('log', args); origLog.apply(console, args); };
  window.addEventListener('error', (e) => post('error', [e.message]));
})();
</script>`;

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

function highlightJsBlock(jsText, keyPrefix) {
  const nodes = [];
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)(?=\s*\()|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)|([{}()])/g;
  let last = 0;
  let m;
  let k = 0;
  while ((m = re.exec(jsText)) !== null) {
    if (m.index > last) nodes.push(jsText.slice(last, m.index));
    const [full, comment, str, num, fnCall, ident, brace] = m;
    if (comment) {
      nodes.push(<span key={`${keyPrefix}-c-${k++}`} className="vsc-tok-comment">{full}</span>);
    } else if (str) {
      nodes.push(<span key={`${keyPrefix}-s-${k++}`} className="vsc-tok-string">{full}</span>);
    } else if (num) {
      nodes.push(<span key={`${keyPrefix}-n-${k++}`} className="vsc-tok-number">{full}</span>);
    } else if (fnCall) {
      if (KEYWORDS.has(fnCall)) {
        nodes.push(<span key={`${keyPrefix}-kw-${k++}`} className="vsc-tok-keyword">{full}</span>);
      } else {
        nodes.push(<span key={`${keyPrefix}-fn-${k++}`} className="vsc-tok-fn">{full}</span>);
      }
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        nodes.push(<span key={`${keyPrefix}-kw-${k++}`} className="vsc-tok-keyword">{full}</span>);
      } else if (/^[A-Z]/.test(ident)) {
        nodes.push(<span key={`${keyPrefix}-ty-${k++}`} className="vsc-tok-type">{full}</span>);
      } else {
        nodes.push(full);
      }
    } else if (brace) {
      nodes.push(<span key={`${keyPrefix}-br-${k++}`} className="vsc-tok-brace">{full}</span>);
    }
    last = m.index + full.length;
  }
  if (last < jsText.length) nodes.push(jsText.slice(last));
  return nodes;
}

function highlightHtmlCss(code) {
  const nodes = [];
  const tokenRe = /(<!--[\s\S]*?-->)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<\/?[A-Za-z!][^>]*>)/gi;
  let last = 0;
  let m;
  let idx = 0;

  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) {
      nodes.push(code.slice(last, m.index));
    }
    const [full, comment, styleOpen, styleBody, styleClose, scriptOpen, scriptBody, scriptClose, tag] = m;
    if (comment) {
      nodes.push(<span key={`hc-${idx++}`} className="vsc-tok-comment">{full}</span>);
    } else if (styleOpen) {
      nodes.push(...highlightHtmlTag(styleOpen, `so-${idx++}`));
      nodes.push(...highlightCssBlock(styleBody, `sb-${idx++}`));
      nodes.push(...highlightHtmlTag(styleClose, `sc-${idx++}`));
    } else if (scriptOpen) {
      nodes.push(...highlightHtmlTag(scriptOpen, `jo-${idx++}`));
      nodes.push(...highlightJsBlock(scriptBody, `jb-${idx++}`));
      nodes.push(...highlightHtmlTag(scriptClose, `jc-${idx++}`));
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

export const VSCodeApp = ({ initialFileId = 'playground-html' }) => {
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

  const startId = allFiles[initialFileId] ? initialFileId : 'playground-html';
  const [activeFileId, setActiveFileId] = useState(startId);
  const [openTabs, setOpenTabs] = useState(() => (
    startId === 'playground-html'
      ? ['playground-html', 'tatagih-analyzer']
      : [startId, 'playground-html']
  ));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activePresetId, setActivePresetId] = useState(PLAYGROUND_PRESETS[0].id);
  const [playgroundCode, setPlaygroundCode] = useState(PLAYGROUND_DEFAULT);
  const [previewViewport, setPreviewViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const pgHighlightRef = useRef(null);
  const pgGutterRef = useRef(null);

  const activeFile = allFiles[activeFileId] || allFiles['playground-html'];

  const highlightedPlayground = useMemo(() => highlightHtmlCss(playgroundCode), [playgroundCode]);
  const playgroundLineCount = useMemo(() => playgroundCode.split('\n').length, [playgroundCode]);

  const sandboxSrcDoc = useMemo(() => {
    if (playgroundCode.includes('<head>')) {
      return playgroundCode.replace('<head>', `<head>${CONSOLE_BRIDGE_SCRIPT}`);
    }
    return `${CONSOLE_BRIDGE_SCRIPT}${playgroundCode}`;
  }, [playgroundCode]);

  useEffect(() => {
    const onMsg = (e) => {
      if (e.data && e.data.__vscPgLog) {
        setConsoleLogs((prev) => [...prev.slice(-24), {
          id: `${Date.now()}-${Math.random()}`,
          type: e.data.type,
          text: e.data.text
        }]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const updateCursorFromTarget = (target) => {
    const pos = target.selectionStart || 0;
    const before = target.value.slice(0, pos);
    const lines = before.split('\n');
    setCursorPos({ line: lines.length, col: lines[lines.length - 1].length + 1 });
  };

  const handleSelectPreset = (presetId) => {
    const preset = PLAYGROUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    playClickSound();
    setActivePresetId(preset.id);
    setPlaygroundCode(preset.code);
    setConsoleLogs([]);
    setCursorPos({ line: 1, col: 1 });
  };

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
                  onClick={() => {
                    playClickSound();
                    const preset = PLAYGROUND_PRESETS.find((p) => p.id === activePresetId) || PLAYGROUND_PRESETS[0];
                    setPlaygroundCode(preset.code);
                    setConsoleLogs([]);
                  }}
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
                <div className="vsc-pg-label">
                  <div className="vsc-pg-presets">
                    <Sparkles size={11} className="vsc-pg-spark" />
                    {PLAYGROUND_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`vsc-pg-preset-btn ${activePresetId === preset.id ? 'is-active' : ''}`}
                        onClick={() => handleSelectPreset(preset.id)}
                      >
                        {lang === 'en' ? preset.labelEn : preset.labelId}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="vsc-pg-codewrap">
                  <div ref={pgGutterRef} className="vsc-pg-gutter" aria-hidden="true">
                    {Array.from({ length: playgroundLineCount }, (_, idx) => (
                      <div
                        key={idx}
                        className={`vsc-pg-ln ${cursorPos.line === idx + 1 ? 'is-current' : ''}`}
                      >
                        {idx + 1}
                      </div>
                    ))}
                  </div>
                  <div className="vsc-pg-surface">
                    <pre ref={pgHighlightRef} className="vsc-pg-highlight" aria-hidden="true">
                      {highlightedPlayground}
                      {'\n'}
                    </pre>
                    <textarea
                      className="vsc-pg-textarea selectable"
                      value={playgroundCode}
                      onChange={(e) => {
                        setPlaygroundCode(e.target.value);
                        updateCursorFromTarget(e.target);
                      }}
                      onScroll={handlePlaygroundScroll}
                      onKeyDown={handlePlaygroundKeyDown}
                      onKeyUp={(e) => updateCursorFromTarget(e.target)}
                      onClick={(e) => updateCursorFromTarget(e.target)}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      wrap="off"
                    />
                  </div>
                </div>
              </div>
              <div className="vsc-pg-preview">
                <div className="vsc-pg-label">
                  <span>{t('Pratinjau Langsung', 'Live Preview')}</span>
                  <div className="vsc-pg-preview-tools">
                    <button
                      type="button"
                      className={`vsc-pg-tool-btn ${previewViewport === 'desktop' ? 'is-active' : ''}`}
                      onClick={() => { playClickSound(); setPreviewViewport('desktop'); }}
                      title="Desktop"
                    >
                      <Monitor size={12} />
                    </button>
                    <button
                      type="button"
                      className={`vsc-pg-tool-btn ${previewViewport === 'mobile' ? 'is-active' : ''}`}
                      onClick={() => { playClickSound(); setPreviewViewport('mobile'); }}
                      title="Mobile (360px)"
                    >
                      <Smartphone size={12} />
                    </button>
                    <button
                      type="button"
                      className={`vsc-pg-tool-btn ${consoleOpen ? 'is-active' : ''}`}
                      onClick={() => { playClickSound(); setConsoleOpen((p) => !p); }}
                      title="Console"
                    >
                      <Terminal size={12} />
                      <span>Console{consoleLogs.length > 0 ? ` (${consoleLogs.length})` : ''}</span>
                    </button>
                  </div>
                </div>
                <div className={`vsc-pg-frame-host ${previewViewport === 'mobile' ? 'is-mobile' : ''}`}>
                  <iframe
                    title="Live HTML Playground"
                    srcDoc={sandboxSrcDoc}
                    sandbox="allow-scripts"
                    className="vsc-pg-iframe"
                  />
                </div>
                {consoleOpen && (
                  <div className="vsc-pg-console">
                    <div className="vsc-pg-console-head">
                      <span>CONSOLE</span>
                      <button
                        type="button"
                        className="vsc-pg-console-clear"
                        onClick={() => setConsoleLogs([])}
                      >
                        {t('Bersihkan', 'Clear')}
                      </button>
                    </div>
                    <div className="vsc-pg-console-body">
                      {consoleLogs.length === 0 ? (
                        <div className="vsc-pg-console-empty">
                          {t('Klik atau berinteraksi dengan pratinjau untuk melihat console.log...', 'Interact with the preview to see console.log output...')}
                        </div>
                      ) : (
                        consoleLogs.map((entry) => (
                          <div key={entry.id} className={`vsc-pg-console-line is-${entry.type}`}>
                            &gt; {entry.text}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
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
          {activeFile.isPlayground && (
            <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
          )}
          <span>{activeFile.lang}</span>
          <span>UTF-8</span>
          <span>Spaces: 2</span>
        </div>
      </footer>
    </div>
  );
};
