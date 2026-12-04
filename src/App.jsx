import React, { useState, useEffect, Suspense, lazy, useRef } from 'react';
import { Desktop } from './components/Desktop/Desktop';
import { Taskbar } from './components/Taskbar/Taskbar';
import { Window } from './components/Windows/Window';
import { ExternalLink } from 'lucide-react';

import { WinIcon } from './components/Common/WinIcon';
import { ClippyAssistant } from './components/Common/ClippyAssistant';
import { DESKTOP_ITEMS, INTRO_NOTE_CONTENT, INITIAL_USER } from './data/fileSystem';
import { isMobileDevice } from './utils/device';
import { 
  playWindowSound, 
  playStartupChime, 
  playClickSound, 
  playKonamiFanfare, 
  playClippySound, 
  setMasterVolume, 
  setSoundEnabled 
} from './utils/sound';

// Lazy-loaded auxiliary and easter-egg components
const RunDialog = lazy(() => import('./components/Common/RunDialog').then(m => ({ default: m.RunDialog })));
const BSODScreen = lazy(() => import('./components/Common/BSODScreen').then(m => ({ default: m.BSODScreen })));
const ConfettiOverlay = lazy(() => import('./components/Common/ConfettiOverlay').then(m => ({ default: m.ConfettiOverlay })));

// Code-split heavy application modules for lightning-fast initial page loads
const FileExplorerApp = lazy(() => import('./components/Apps/FileExplorerApp').then(m => ({ default: m.FileExplorerApp })));
const NotepadApp = lazy(() => import('./components/Apps/NotepadApp').then(m => ({ default: m.NotepadApp })));
const TerminalApp = lazy(() => import('./components/Apps/TerminalApp').then(m => ({ default: m.TerminalApp })));
const BrowserApp = lazy(() => import('./components/Apps/BrowserApp').then(m => ({ default: m.BrowserApp })));
const PhotosApp = lazy(() => import('./components/Apps/PhotosApp').then(m => ({ default: m.PhotosApp })));
const RecruiterHubApp = lazy(() => import('./components/Apps/RecruiterHubApp').then(m => ({ default: m.RecruiterHubApp })));
const SettingsApp = lazy(() => import('./components/Apps/SettingsApp').then(m => ({ default: m.SettingsApp })));
const CalculatorApp = lazy(() => import('./components/Apps/CalculatorApp').then(m => ({ default: m.CalculatorApp })));
const WhatsAppApp = lazy(() => import('./components/Apps/WhatsAppApp').then(m => ({ default: m.WhatsAppApp })));
const ChromeDinoGame = lazy(() => import('./components/Apps/ChromeDinoGame').then(m => ({ default: m.ChromeDinoGame })));
const NeuroFlyApp = lazy(() => import('./components/Apps/NeuroFlyApp').then(m => ({ default: m.NeuroFlyApp })));
const SolitaireApp = lazy(() => import('./components/Apps/SolitaireApp').then(m => ({ default: m.SolitaireApp })));
const ChessApp = lazy(() => import('./components/Apps/ChessApp').then(m => ({ default: m.ChessApp })));
const CodeBreakerApp = lazy(() => import('./components/Apps/CodeBreakerApp').then(m => ({ default: m.CodeBreakerApp })));
const MailApp = lazy(() => import('./components/Apps/MailApp').then(m => ({ default: m.MailApp })));
const VSCodeApp = lazy(() => import('./components/Apps/VSCodeApp').then(m => ({ default: m.VSCodeApp })));
const DevToysApp = lazy(() => import('./components/Apps/DevToysApp').then(m => ({ default: m.DevToysApp })));
const MicrosoftStoreApp = lazy(() => import('./components/Apps/VisionDeckApp').then(m => ({ default: m.VisionDeckApp })));

const AppLoadingSkeleton = () => (
  <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#181824', color: '#94a3b8', gap: '14px' }}>
    <div style={{ width: '30px', height: '30px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.15)', borderTopColor: '#38bdf8', animation: 'spin 0.8s linear infinite' }} />
    <span style={{ fontSize: '12.5px', fontWeight: 500, letterSpacing: '0.3px', color: '#cbd5e1' }}>Memuat Aplikasi...</span>
  </div>
);

const PROJECT_TITLES = {
  theotown: 'ITB STIKOM Bali - Building Plugin for TheoTown',
  nenacare: 'NenaCare - AI-Powered K3 Incident Reporting System',
  tatagih: 'Tatagih - Subscription & Bill Manager',
  temuin: 'Temuin - Lost & Found Platform',
  lintas: 'Lintas - Phone-to-PC Companion Utility',
  neurofly: 'NeuroFly - 3D Pong vs Drosophila MaleCNS v1.0',
  makalah: 'Makalah Generator - AI Academic Assistant',
  sigap: 'SIGAP - Sistem Gerak Aman dari Pencurian',
  bingkai: 'Bingkai - Galeri Foto Komputer Lokal',
  onlyus: 'OnlyUs - Bilateral Proximity Vault',
  motto: 'Koleksi Moto & Visi Proyek - Google Chrome'
};

const getInitialWindows = () => {
  if (typeof window !== 'undefined' && isMobileDevice()) {
    return [];
  }

  const screenW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;

  const rawPosX = Math.max(80, Math.min(180, Math.floor(screenW * 0.1)));
  const rawPosY = Math.max(16, Math.min(32, Math.floor(screenH * 0.035)));
  const winW = Math.min(940, Math.max(340, screenW - rawPosX - 24));
  const winH = Math.min(590, Math.max(300, screenH - rawPosY - 68));
  const posX = Math.max(8, Math.min(rawPosX, screenW - winW - 12));
  const posY = Math.max(8, Math.min(rawPosY, screenH - winH - 52));

  return [
    {
      id: 'win-krisnaartha-initial',
      appId: 'krisnaartha_site',
      title: 'portofolio.krisnaartha.my.id - Personal Portfolio Website',
      icon: 'krisnaartha',
      isMinimized: false,
      isMaximized: false,
      zIndex: 101,
      initialPosition: { x: posX, y: posY },
      initialSize: { width: winW, height: winH },
      data: { url: 'https://portofolio.krisnaartha.my.id' }
    }
  ];
};

const loadSavedPrefs = () => {
  try {
    const raw = localStorage.getItem('ak_os_prefs_v1');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export function App() {
  const initialPrefs = useRef(loadSavedPrefs()).current;
  const [wallpaper, setWallpaper] = useState(initialPrefs.wallpaper || '/wallpapers/win11_bloom_dark.jpg');
  const [accentColor, setAccentColor] = useState(initialPrefs.accentColor || '#0078d4');
  const [isDarkTheme, setIsDarkTheme] = useState(initialPrefs.isDarkTheme !== undefined ? initialPrefs.isDarkTheme : true);
  const [topZIndex, setTopZIndex] = useState(100);
  const [runDialogOpen, setRunDialogOpen] = useState(false);
  const [powerScreen, setPowerScreen] = useState(null);

  // Dynamic system adjustments (Brightness, Night Light, Volume)
  const [brightness, setBrightness] = useState(typeof initialPrefs.brightness === 'number' ? initialPrefs.brightness : 70);
  const [nightLight, setNightLight] = useState(Boolean(initialPrefs.nightLight));
  const [volume, setVolume] = useState(typeof initialPrefs.volume === 'number' ? initialPrefs.volume : 80);
  const [closeFlyoutsSignal, setCloseFlyoutsSignal] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        'ak_os_prefs_v1',
        JSON.stringify({ wallpaper, accentColor, isDarkTheme, brightness, nightLight, volume })
      );
    } catch {}
  }, [wallpaper, accentColor, isDarkTheme, brightness, nightLight, volume]);

  // Easter Eggs States
  const [bsodActive, setBsodActive] = useState(false);
  const [bsodData, setBsodData] = useState(null);
  const [clippyActive, setClippyActive] = useState(true);
  const [confettiActive, setConfettiActive] = useState(false);
  const [konamiToast, setKonamiToast] = useState(false);
  const konamiSeqRef = useRef([]);
  const KONAMI_CODE = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

  const [windows, setWindows] = useState(() => getInitialWindows());
  const [activeWindowId, setActiveWindowId] = useState(() => {
    const initWins = getInitialWindows();
    return initWins.length > 0 ? initWins[0].id : null;
  });

  const triggerKonamiAchievement = () => {
    playKonamiFanfare();
    setConfettiActive(true);
    setKonamiToast(true);
    setAccentColor('#10b981'); // Emerald Gamer Green
    setTimeout(() => setKonamiToast(false), 6000);
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
    document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');

    const handleFirstUserClick = () => {
      playStartupChime();
      window.removeEventListener('pointerdown', handleFirstUserClick);
    };
    window.addEventListener('pointerdown', handleFirstUserClick);

    const handleKeyDown = (e) => {
      // Escape: Close all flyouts, dialogs & BSOD
      if (e.key === 'Escape') {
        if (bsodActive) setBsodActive(false);
        setCloseFlyoutsSignal(prev => prev + 1);
        setRunDialogOpen(false);
      }

      // Alt+R / Meta+R: Run Dialog
      if ((e.altKey && e.key.toLowerCase() === 'r') || (e.metaKey && e.key.toLowerCase() === 'r')) {
        e.preventDefault();
        setRunDialogOpen(prev => !prev);
      }

      // Alt+D / Meta+D: Toggle Show Desktop
      if ((e.altKey && e.key.toLowerCase() === 'd') || (e.metaKey && e.key.toLowerCase() === 'd')) {
        e.preventDefault();
        toggleMinimizeAll();
      }

      // Alt+Tab: Cycle open windows
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        setWindows(prev => {
          if (prev.length <= 1) return prev;
          const currentIdx = prev.findIndex(w => w.id === activeWindowId);
          const nextIdx = (currentIdx + 1) % prev.length;
          const nextWin = prev[nextIdx];
          focusWindow(nextWin.id);
          return prev;
        });
      }

      // Ctrl + Shift + C: Toggle Clippy
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        playClippySound();
        setClippyActive(prev => !prev);
      }

      // Konami Code Sequence Tracker: ↑ ↑ ↓ ↓ ← → ← → B A
      const k = e.key.toLowerCase();
      konamiSeqRef.current = [...konamiSeqRef.current, k].slice(-10);
      if (
        konamiSeqRef.current.length === 10 && 
        konamiSeqRef.current.every((key, idx) => key === KONAMI_CODE[idx])
      ) {
        konamiSeqRef.current = [];
        triggerKonamiAchievement();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Throttled idle timer for gentle Clippy appearance
    let idleTimer = setTimeout(() => {
      setClippyActive(true);
      playClippySound();
    }, 110000); // 110 seconds

    let lastReset = 0;
    const resetIdle = () => {
      const now = Date.now();
      if (now - lastReset < 10000) return; // Throttled to at most once per 10 seconds
      lastReset = now;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        setClippyActive(true);
        playClippySound();
      }, 110000);
    };

    window.addEventListener('pointermove', resetIdle, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstUserClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', resetIdle);
      clearTimeout(idleTimer);
    };
  }, [activeWindowId, bsodActive]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
  }, [accentColor]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);

  const focusWindow = (id) => {
    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    setActiveWindowId(id);
    setWindows(prev => prev.map(w => w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w));
  };

  const launchApp = (appId, customData = null) => {
    if (appId === 'linkedin') {
      window.open(INITIAL_USER.linkedin || 'https://linkedin.com/in/krisnaartha', '_blank', 'noopener,noreferrer');
      return;
    }
    if (appId === 'github') {
      window.open(INITIAL_USER.github || 'https://github.com/ANTARTICA1', '_blank', 'noopener,noreferrer');
      return;
    }
    if (appId === 'bsod' || appId === 'crash') {
      if (customData && typeof customData === 'object') {
        setBsodData(customData);
      } else {
        setBsodData(null);
      }
      setBsodActive(true);
      return;
    }
    if (appId === 'clippy') {
      playClippySound();
      setClippyActive(true);
      return;
    }
    if (appId === 'konami') {
      triggerKonamiAchievement();
      return;
    }

    const projectKeys = ['theotown', 'nenacare', 'tatagih', 'temuin', 'lintas', 'neurofly', 'makalah', 'sigap', 'bingkai', 'onlyus', 'motto', 'visiondeck'];
    if (projectKeys.includes(appId)) {
      launchApp('chrome', { projectId: appId === 'visiondeck' ? 'motto' : appId, ...(typeof customData === 'object' ? customData : {}) });
      return;
    }
    playWindowSound('open');

    const normalizedData = typeof customData === 'string'
      ? { path: customData }
      : (customData ? { ...customData } : (appId === 'explorer' ? { path: 'This PC' } : null));

    const existing = windows.find(w => w.appId === appId);

    if (existing) {
      const nextZ = topZIndex + 1;
      setTopZIndex(nextZ);
      setActiveWindowId(existing.id);
      setWindows(prev => prev.map(w => w.id === existing.id ? { 
        ...w, 
        isMinimized: false, 
        zIndex: nextZ,
        data: normalizedData ? { ...w.data, ...normalizedData } : w.data,
        title: (appId === 'chrome' || appId === 'browser') && normalizedData?.projectId
          ? `${PROJECT_TITLES[normalizedData.projectId] || 'Project Showcase'} - Google Chrome`
          : (appId === 'explorer' && normalizedData?.path ? normalizedData.path : w.title)
      } : w));
      return;
    }

    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    const newId = `win-${appId}-${Date.now()}`;

    const appConfigs = {
      explorer: {
        title: normalizedData?.path || 'This PC',
        icon: (normalizedData?.path === 'Recycle Bin' || normalizedData?.path?.toLowerCase().includes('recycle')) ? 'trash' : 'explorer',
        initialSize: { width: 880, height: 560 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 40 + (windows.length % 5) * 20 }
      },
      recycle_bin: {
        title: 'Recycle Bin',
        icon: 'trash',
        initialSize: { width: 880, height: 560 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 40 + (windows.length % 5) * 20 }
      },
      notepad: {
        title: customData?.name ? `${customData.name} - Notepad` : 'Pengantar.txt - Notepad',
        icon: 'notepad',
        initialSize: { width: 720, height: 520 },
        initialPosition: { x: 120 + (windows.length % 5) * 25, y: 60 + (windows.length % 5) * 20 }
      },
      terminal: {
        title: 'Command Prompt',
        icon: 'terminal',
        initialSize: { width: 760, height: 480 },
        initialPosition: { x: 140 + (windows.length % 5) * 25, y: 70 + (windows.length % 5) * 20 }
      },
      cmd: {
        title: 'Command Prompt',
        icon: 'terminal',
        initialSize: { width: 760, height: 480 },
        initialPosition: { x: 140 + (windows.length % 5) * 25, y: 70 + (windows.length % 5) * 20 }
      },
      browser: {
        title: 'Agung Krisna - Projects Showcase - Google Chrome',
        icon: 'chrome',
        initialSize: { width: 920, height: 600 },
        initialPosition: { x: 60 + (windows.length % 5) * 25, y: 30 + (windows.length % 5) * 20 }
      },
      photos: {
        title: customData?.title || 'Photos - Gallery',
        icon: 'image',
        initialSize: {
          width: typeof window !== 'undefined' ? Math.min(680, Math.max(480, window.innerWidth - 180)) : 680,
          height: typeof window !== 'undefined' ? Math.min(760, Math.max(520, window.innerHeight - 85)) : 740
        },
        initialPosition: {
          x: 140 + (windows.length % 5) * 20,
          y: typeof window !== 'undefined' ? Math.max(30, Math.floor((window.innerHeight - 760 - 50) / 2)) : 38
        }
      },
      recruiter: {
        title: 'Curriculum Vitae (CV) - Agung Krisna',
        icon: 'pdf',
        initialSize: { width: 860, height: 600 },
        initialPosition: { x: 90 + (windows.length % 5) * 25, y: 45 + (windows.length % 5) * 20 }
      },
      settings: {
        title: 'Settings',
        icon: 'settings',
        initialSize: { width: 780, height: 520 },
        initialPosition: { x: 110 + (windows.length % 5) * 25, y: 55 + (windows.length % 5) * 20 }
      },
      calculator: {
        title: 'Calculator',
        icon: 'calculator',
        initialSize: { width: 340, height: 460 },
        initialPosition: { x: 200 + (windows.length % 5) * 25, y: 80 + (windows.length % 5) * 20 }
      },
      antigravity: {
        title: 'Antigravity AI Agent Terminal',
        icon: 'antigravity',
        initialSize: { width: 760, height: 480 },
        initialPosition: { x: 150 + (windows.length % 5) * 25, y: 75 + (windows.length % 5) * 20 }
      },
      theotown: {
        title: 'ITB STIKOM Bali - Building Plugin for TheoTown',
        icon: 'theotown',
        initialSize: { width: 960, height: 620 },
        initialPosition: { x: 60 + (windows.length % 5) * 25, y: 25 + (windows.length % 5) * 20 }
      },
      nenacare: {
        title: 'NenaCare',
        icon: 'nenacare',
        initialSize: { width: 940, height: 600 },
        initialPosition: { x: 65 + (windows.length % 5) * 25, y: 30 + (windows.length % 5) * 20 }
      },
      tatagih: {
        title: 'Tatagih',
        icon: 'tatagih',
        initialSize: { width: 920, height: 600 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      lintas: {
        title: 'Lintas',
        icon: 'lintas',
        initialSize: { width: 780, height: 560 },
        initialPosition: { x: 90 + (windows.length % 5) * 25, y: 45 + (windows.length % 5) * 20 }
      },
      neurofly: {
        title: 'NeuroFly - 3D Pong vs Drosophila MaleCNS v1.0',
        icon: 'neurofly',
        initialSize: { width: 1040, height: 680 },
        initialPosition: { x: 60 + (windows.length % 5) * 25, y: 30 + (windows.length % 5) * 20 }
      },
      sigap: {
        title: 'SIGAP - Sistem Gerak Aman dari Pencurian',
        icon: 'sigap',
        initialSize: { width: 980, height: 640 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      bingkai: {
        title: 'Bingkai - Galeri Foto Komputer Lokal',
        icon: 'bingkai',
        initialSize: { width: 980, height: 640 },
        initialPosition: { x: 75 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      onlyus: {
        title: 'OnlyUs - Bilateral Proximity Vault',
        icon: 'onlyus',
        initialSize: { width: 940, height: 620 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      chrome: {
        title: customData?.projectId 
          ? `${PROJECT_TITLES[customData.projectId] || 'Project Showcase'} - Google Chrome`
          : 'Google Chrome',
        icon: 'chrome',
        initialSize: { width: 980, height: 640 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      'ms-store': {
        title: 'Microsoft Store',
        icon: 'store',
        initialSize: { width: 980, height: 640 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      xbox: {
        title: 'XBOX',
        icon: 'xbox',
        initialSize: { width: 840, height: 540 },
        initialPosition: { x: 90 + (windows.length % 5) * 25, y: 45 + (windows.length % 5) * 20 }
      },
      todo: {
        title: 'Microsoft To Do',
        icon: 'todo',
        initialSize: { width: 720, height: 500 },
        initialPosition: { x: 100 + (windows.length % 5) * 25, y: 50 + (windows.length % 5) * 20 }
      },
      clock: {
        title: 'Clock',
        icon: 'clock',
        initialSize: { width: 480, height: 420 },
        initialPosition: { x: 150 + (windows.length % 5) * 25, y: 70 + (windows.length % 5) * 20 }
      },
      paint: {
        title: 'Paint',
        icon: 'paint',
        initialSize: { width: 840, height: 560 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 40 + (windows.length % 5) * 20 }
      },
      onenote: {
        title: 'OneNote',
        icon: 'onenote',
        initialSize: { width: 800, height: 520 },
        initialPosition: { x: 90 + (windows.length % 5) * 25, y: 45 + (windows.length % 5) * 20 }
      },
      ldplayer: {
        title: 'LDPlayer 14',
        icon: 'ldplayer',
        initialSize: { width: 880, height: 560 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 40 + (windows.length % 5) * 20 }
      },
      whatsapp: {
        title: 'WhatsApp',
        icon: 'whatsapp',
        initialSize: { width: 920, height: 620 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      discord: {
        title: 'WhatsApp',
        icon: 'whatsapp',
        initialSize: { width: 920, height: 620 },
        initialPosition: { x: 70 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      krisnaartha_site: {
        title: 'portofolio.krisnaartha.my.id - Personal Portfolio Website',
        icon: 'krisnaartha',
        initialSize: { 
          width: typeof window !== 'undefined' ? Math.min(940, window.innerWidth - 160) : 940, 
          height: typeof window !== 'undefined' ? Math.min(600, window.innerHeight - 90) : 600 
        },
        initialPosition: { 
          x: typeof window !== 'undefined' ? Math.max(120, Math.min(180, Math.floor(window.innerWidth * 0.1))) : 160, 
          y: 25 
        }
      },
      dino: {
        title: 'chrome://dino - T-Rex Dinosaur Game',
        icon: 'chrome_dino',
        initialSize: { width: 840, height: 480 },
        initialPosition: { x: 95 + (windows.length % 5) * 25, y: 45 + (windows.length % 5) * 20 }
      },
      solitaire: {
        title: 'Solitaire',
        icon: 'solitaire',
        initialSize: { width: 920, height: 640 },
        initialPosition: { x: 75 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      chess: {
        title: 'Chess (Catur)',
        icon: 'chess',
        initialSize: { width: 880, height: 640 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      codebreaker: {
        title: 'Code Breaker',
        icon: 'codebreaker',
        initialSize: { width: 820, height: 590 },
        initialPosition: { x: 85 + (windows.length % 5) * 25, y: 35 + (windows.length % 5) * 20 }
      },
      mail: {
        title: 'Mail',
        icon: 'mail',
        initialSize: { width: 920, height: 600 },
        initialPosition: { x: 75 + (windows.length % 5) * 25, y: 30 + (windows.length % 5) * 20 }
      },
      vscode: {
        title: 'Visual Studio Code',
        icon: 'vscode',
        initialSize: { width: 960, height: 620 },
        initialPosition: { x: 65 + (windows.length % 5) * 25, y: 28 + (windows.length % 5) * 20 }
      },
      devtoys: {
        title: 'DevToys',
        icon: 'devtoys',
        initialSize: { width: 880, height: 600 },
        initialPosition: { x: 80 + (windows.length % 5) * 25, y: 32 + (windows.length % 5) * 20 }
      }
    };

    const cfg = appConfigs[appId] || {
      title: 'Application',
      icon: 'folder',
      initialSize: { width: 700, height: 500 },
      initialPosition: { x: 100, y: 60 }
    };

    const screenW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;
    const isMobile = screenW <= 768;

    const targetW = isMobile ? screenW : Math.min(cfg.initialSize.width, Math.max(340, screenW - 32));
    const targetH = isMobile ? Math.max(300, screenH - 48) : Math.min(cfg.initialSize.height, Math.max(300, screenH - 64));
    const targetX = isMobile ? 0 : Math.max(8, Math.min(cfg.initialPosition.x, screenW - targetW - 12));
    const targetY = isMobile ? 0 : Math.max(8, Math.min(cfg.initialPosition.y, screenH - targetH - 52));

    const newWindow = {
      id: newId,
      appId,
      title: cfg.title,
      icon: cfg.icon,
      isMinimized: false,
      isMaximized: isMobile,
      zIndex: nextZ,
      initialPosition: { x: targetX, y: targetY },
      initialSize: { width: targetW, height: targetH },
      data: normalizedData
    };

    setWindows(prev => [...prev, newWindow]);
    setActiveWindowId(newId);
  };

  const openFile = (fileItem) => {
    if (fileItem.extension === 'jpg' || fileItem.extension === 'png' || (fileItem.type === 'file' && fileItem.imageUrl)) {
      launchApp('photos', {
        imageUrl: fileItem.imageUrl || fileItem.previewImage,
        title: fileItem.title || fileItem.name
      });
      return;
    }
    if (fileItem.projectId) {
      launchApp('chrome', { projectId: fileItem.projectId });
      return;
    }
    if (fileItem.appId === 'chrome' || fileItem.name === 'Google Chrome') {
      launchApp('chrome', fileItem.projectId ? { projectId: fileItem.projectId } : null);
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('theotown')) {
      launchApp('chrome', { projectId: 'theotown' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('stikom')) {
      launchApp('chrome', { projectId: 'theotown' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('nenacare')) {
      launchApp('chrome', { projectId: 'nenacare' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('tatagih')) {
      launchApp('chrome', { projectId: 'tatagih' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('temuin')) {
      launchApp('chrome', { projectId: 'temuin' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('lintas')) {
      launchApp('chrome', { projectId: 'lintas' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('neurofly')) {
      launchApp('chrome', { projectId: 'neurofly' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('makalah')) {
      launchApp('chrome', { projectId: 'makalah' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('sigap')) {
      launchApp('chrome', { projectId: 'sigap' });
      return;
    }
    if (fileItem.name && fileItem.name.toLowerCase().includes('bingkai')) {
      launchApp('chrome', { projectId: 'bingkai' });
      return;
    }
    if (fileItem.extension === 'txt' || fileItem.content) {
      launchApp('notepad', {
        name: fileItem.name,
        content: fileItem.content
      });
    } else if (fileItem.extension === 'pdf') {
      launchApp('recruiter', {
        downloadCV: true
      });
    } else if (fileItem.extension === 'jpg' || fileItem.extension === 'png' || fileItem.imageUrl) {
      launchApp('photos', {
        imageUrl: fileItem.imageUrl || fileItem.previewImage,
        title: fileItem.title || fileItem.name
      });
    } else {
      launchApp('notepad', {
        name: fileItem.name,
        content: fileItem.content || `File: ${fileItem.name}`
      });
    }
  };

  const closeWindow = (id) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    if (activeWindowId === id) {
      const remaining = windows.filter(w => w.id !== id && !w.isMinimized);
      if (remaining.length > 0) {
        setActiveWindowId(remaining[remaining.length - 1].id);
      } else {
        setActiveWindowId(null);
      }
    }
  };

  const minimizeWindow = (id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
    if (activeWindowId === id) {
      const remaining = windows.filter(w => w.id !== id && !w.isMinimized);
      if (remaining.length > 0) {
        setActiveWindowId(remaining[remaining.length - 1].id);
      } else {
        setActiveWindowId(null);
      }
    }
  };

  const maximizeWindow = (id) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
  };

  const toggleWindow = (id) => {
    const win = windows.find(w => w.id === id);
    if (!win) return;

    if (win.isMinimized) {
      playWindowSound('open');
      focusWindow(id);
    } else if (activeWindowId === id) {
      playWindowSound('min');
      minimizeWindow(id);
    } else {
      focusWindow(id);
    }
  };

  const toggleMinimizeAll = () => {
    const anyOpen = windows.some(w => !w.isMinimized);
    if (anyOpen) {
      setWindows(prev => prev.map(w => ({ ...w, isMinimized: true })));
      setActiveWindowId(null);
    } else {
      setWindows(prev => prev.map(w => ({ ...w, isMinimized: false })));
      if (windows.length > 0) {
        setActiveWindowId(windows[windows.length - 1].id);
      }
    }
  };

  const restartOS = () => {
    playWindowSound('min');
    setPowerScreen('restarting');
    setTimeout(() => {
      playStartupChime();
      setWindows([]);
      setPowerScreen(null);
      setTimeout(() => {
        launchApp('explorer', { path: 'This PC' });
      }, 350);
    }, 1200);
  };

  const shutDownOS = () => {
    playWindowSound('min');
    setPowerScreen('shutting_down');
    setTimeout(() => {
      setWindows([]);
      setPowerScreen('off');
    }, 1200);
  };

  const sleepOS = () => {
    setPowerScreen('sleep');
  };

  const renderAppContent = (win) => {
    switch (win.appId) {
      case 'explorer':
      case 'recycle_bin':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <FileExplorerApp
              initialPath={win.appId === 'recycle_bin' ? 'Recycle Bin' : (win.data?.path || 'This PC')}
              onOpenFile={openFile}
              onOpenFolder={(folder) => {}}
              onLaunchApp={launchApp}
            />
          </Suspense>
        );
      case 'notepad':
      case 'todo':
      case 'onenote':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <NotepadApp
              initialContent={win.data?.content || DESKTOP_ITEMS.find(d => d.id === 'notepad')?.content || INTRO_NOTE_CONTENT}
              fileName={win.data?.name || (win.appId === 'todo' ? 'To_Do_List.txt' : win.appId === 'onenote' ? 'Catatan_OneNote.txt' : 'Pengantar.txt')}
            />
          </Suspense>
        );
      case 'terminal':
      case 'antigravity':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <TerminalApp onLaunchApp={launchApp} />
          </Suspense>
        );
      case 'neurofly':
        if (win.data?.openInBrowser) {
          return (
            <Suspense fallback={<AppLoadingSkeleton />}>
              <BrowserApp
                onOpenFile={openFile}
                initialProject="neurofly"
                initialUrl={win.data?.url}
                onLaunchApp={launchApp}
              />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <NeuroFlyApp onLaunchApp={launchApp} />
          </Suspense>
        );
      case 'theotown':
      case 'nenacare':
      case 'tatagih':
      case 'temuin':
      case 'lintas':
      case 'makalah':
      case 'sigap':
      case 'bingkai':
      case 'onlyus':
      case 'motto':
      case 'visiondeck':
      case 'browser':
      case 'chrome':
      case 'ldplayer':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <BrowserApp
              onOpenFile={openFile}
              initialProject={win.data?.projectId || (['theotown', 'nenacare', 'tatagih', 'temuin', 'lintas', 'neurofly', 'makalah', 'sigap', 'bingkai', 'onlyus', 'motto'].includes(win.appId) ? win.appId : 'theotown')}
              initialUrl={win.data?.url}
              onLaunchApp={launchApp}
            />
          </Suspense>
        );
      case 'photos':
      case 'paint':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <PhotosApp
              initialImage={win.data?.imageUrl || '/certificates/foto_krisna.jpg'}
              initialTitle={win.data?.title || (win.appId === 'paint' ? 'Paint Studio Showcase' : 'Photos - Gallery')}
            />
          </Suspense>
        );
      case 'recruiter':
      case 'xbox':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <RecruiterHubApp onOpenFile={openFile} onOpenApp={launchApp} />
          </Suspense>
        );
      case 'ms-store':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <MicrosoftStoreApp onLaunchApp={launchApp} />
          </Suspense>
        );
      case 'whatsapp':
      case 'discord':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <WhatsAppApp onLaunchApp={launchApp} />
          </Suspense>
        );
      case 'krisnaartha_site':
        return (
          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a', color: '#fff' }}>
            <div style={{ height: '42px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#94a3b8' }}>
                <span style={{ color: '#38bdf8', fontWeight: 600 }}>https://portofolio.krisnaartha.my.id</span>
              </div>
              <a 
                href="https://portofolio.krisnaartha.my.id" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#93c5fd', textDecoration: 'none', padding: '3px 8px', borderRadius: '4px', backgroundColor: 'rgba(56, 189, 248, 0.15)' }}
                title="Buka situs di tab browser baru"
              >
                <span>Buka Tab Baru</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <iframe 
              src="https://portofolio.krisnaartha.my.id" 
              title="portofolio.krisnaartha.my.id"
              loading="lazy"
              style={{ flex: 1, width: '100%', border: 'none', backgroundColor: '#ffffff' }}
            />
          </div>
        );
      case 'dino':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <ChromeDinoGame />
          </Suspense>
        );
      case 'solitaire':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <SolitaireApp />
          </Suspense>
        );
      case 'chess':
      case 'catur':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <ChessApp />
          </Suspense>
        );
      case 'codebreaker':
      case 'cipher':
      case 'vault':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <CodeBreakerApp />
          </Suspense>
        );
      case 'mail':
      case 'email':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <MailApp onLaunchApp={launchApp} initialTemplate={win.data?.template} />
          </Suspense>
        );
      case 'vscode':
      case 'code':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <VSCodeApp initialFileId={win.data?.fileId} />
          </Suspense>
        );
      case 'devtoys':
      case 'devtools':
      case 'tools':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <DevToysApp />
          </Suspense>
        );
      case 'settings':
      case 'clock':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <SettingsApp
              currentWallpaper={wallpaper}
              onSelectWallpaper={setWallpaper}
              accentColor={accentColor}
              onSelectAccentColor={setAccentColor}
              isDarkTheme={isDarkTheme}
              onToggleTheme={() => setIsDarkTheme(!isDarkTheme)}
              onLaunchApp={launchApp}
            />
          </Suspense>
        );
      case 'calculator':
        return (
          <Suspense fallback={<AppLoadingSkeleton />}>
            <CalculatorApp 
              onLaunchApp={launchApp} 
              onTriggerClippy={() => setClippyActive(true)}
              onTriggerBSOD={() => setBsodActive(true)}
            />
          </Suspense>
        );
      default:
        return (
          <div style={{ padding: '24px', color: '#fff' }}>
            <h3>{win.title}</h3>
            <p>Aplikasi ini siap digunakan.</p>
          </div>
        );
    }
  };

  const calculateFilterBrightness = (val) => {
    // Pada dasarnya nilai 70% di slider tetap 100% pencahayaan normal (tidak digelapkan)
    if (val === 70) return null;
    if (val > 70) {
      // Jika dinaikkan menuju 100%, layar semakin terang (flashbang boost hingga 135%)
      const boost = 100 + Math.round((val - 70) * 1.15);
      return `brightness(${boost}%)`;
    }
    // Jika diturunkan di bawah 70%, meredup perlahan
    const dim = 100 - Math.round((70 - val) * 0.65);
    return `brightness(${dim}%)`;
  };

  const rootFilterStyle = [
    calculateFilterBrightness(brightness),
    nightLight ? 'sepia(0.24) saturate(0.92)' : null
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div 
      style={{ 
        position: 'relative', 
        width: '100vw', 
        height: '100vh', 
        overflow: 'hidden',
        filter: rootFilterStyle,
        transition: 'filter 0.2s ease-out'
      }}
    >
      <Desktop
        wallpaper={wallpaper}
        onLaunchApp={launchApp}
        onOpenFile={openFile}
        onOpenSettings={(tab) => launchApp('settings')}
        accentColor={accentColor}
      />

      {windows.map((win) => (
        <Window
          key={win.id}
          id={win.id}
          title={win.title}
          icon={win.icon}
          isActive={activeWindowId === win.id}
          isMinimized={win.isMinimized}
          isMaximized={win.isMaximized}
          zIndex={win.zIndex}
          initialPosition={win.initialPosition}
          initialSize={win.initialSize}
          onFocus={() => focusWindow(win.id)}
          onMinimize={() => minimizeWindow(win.id)}
          onMaximize={() => maximizeWindow(win.id)}
          onClose={() => closeWindow(win.id)}
          hideTitlebar={[
            'chrome', 'browser', 'theotown', 'nenacare', 'tatagih', 'temuin', 'lintas',
            'neurofly', 'makalah', 'sigap', 'bingkai', 'ldplayer',
            'explorer', 'recycle_bin', 'notepad', 'todo', 'onenote', 'terminal', 'antigravity',
            'ms-store', 'visiondeck'
          ].includes(win.appId) || Boolean(win.data?.projectId)}
        >
          {renderAppContent(win)}
        </Window>
      ))}

      <Taskbar
        openWindows={windows}
        activeWindowId={activeWindowId}
        onToggleWindow={toggleWindow}
        onLaunchApp={launchApp}
        onToggleMinimizeAll={toggleMinimizeAll}
        onOpenSettings={() => launchApp('settings')}
        onRestart={restartOS}
        onShutDown={shutDownOS}
        onSleep={sleepOS}
        accentColor={accentColor}
        brightness={brightness}
        setBrightness={setBrightness}
        nightLight={nightLight}
        setNightLight={setNightLight}
        volume={volume}
        setVolume={setVolume}
        closeFlyoutsSignal={closeFlyoutsSignal}
      />

      {runDialogOpen && (
        <Suspense fallback={null}>
          <RunDialog
            isOpen={runDialogOpen}
            onClose={() => setRunDialogOpen(false)}
            onRunCommand={(cmd) => {
              if (cmd === 'resume' || cmd === 'cv') launchApp('recruiter');
              else if (cmd === 'cmd' || cmd === 'powershell') launchApp('terminal');
              else if (cmd === 'explorer') launchApp('explorer');
              else if (cmd === 'notepad') launchApp('notepad');
              else if (cmd === 'calc') launchApp('calculator');
              else if (cmd === 'settings') launchApp('settings');
              else if (cmd === 'linkedin') launchApp('linkedin');
              else if (cmd === 'github' || cmd === 'git') launchApp('github');
              else if (cmd === 'wa' || cmd === 'whatsapp') launchApp('whatsapp');
              else if (cmd === 'web' || cmd === 'krisnaartha' || cmd === 'krisnaartha.my.id' || cmd === 'portofolio.krisnaartha.my.id' || cmd === 'porto') launchApp('krisnaartha_site');
              else if (cmd === 'dino' || cmd === 'chrome://dino') launchApp('dino');
              else if (cmd === 'solitaire' || cmd === 'sol') launchApp('solitaire');
              else if (cmd === 'chess' || cmd === 'catur') launchApp('chess');
              else if (cmd === 'codebreaker' || cmd === 'cipher' || cmd === 'vault' || cmd === 'hack' || cmd === 'cyber' || cmd === 'fallout') launchApp('codebreaker');
              else if (cmd === 'mail' || cmd === 'email' || cmd === 'contact') launchApp('mail');
              else if (cmd === 'code' || cmd === 'vscode' || cmd === 'ide') launchApp('vscode');
              else if (cmd === 'devtoys' || cmd === 'devtools' || cmd === 'json' || cmd === 'jwt') launchApp('devtoys');
              else if (cmd === 'store' || cmd === 'ms-store' || cmd === 'market' || cmd === 'katalog') launchApp('ms-store');
              else if (cmd === 'visiondeck' || cmd === 'motto' || cmd === 'deck' || cmd === 'manifesto') launchApp('ms-store');
              else if (cmd === 'onlyus') launchApp('chrome', { projectId: 'onlyus' });
              else if (cmd.toLowerCase().includes('final_final')) {
                launchApp('bsod', {
                  stopCode: 'VERSION_CONFUSION',
                  headline: 'Which final version is actually final?',
                  whatFailed: 'FINAL_FINAL_V3.EXE',
                  desc: 'Sistem mengalami kebingungan identitas versi berkas yang tidak berujung.'
                });
              }
              else if (cmd.toLowerCase().includes('rm -rf') || cmd.toLowerCase().includes('sudo rm') || cmd.toLowerCase().includes('del /f /s /q')) {
                launchApp('bsod', {
                  stopCode: 'BAD_DECISION',
                  headline: 'You knew what you were doing. Probably.',
                  whatFailed: 'SUDO_ROOT_DELETE.SYS',
                  desc: 'Menghapus seluruh sistem root bukanlah ide terbaik yang pernah ada.'
                });
              }
              else if (cmd === 'bsod' || cmd === 'crash') {
                setBsodData(null);
                setBsodActive(true);
              }
              else if (cmd === 'clippy') { playClippySound(); setClippyActive(true); }
              else if (cmd === 'konami') triggerKonamiAchievement();
              else if (cmd === 'secret' || cmd === 'secrets' || cmd === 'easteregg') launchApp('terminal');
              else launchApp(cmd);
            }}
          />
        </Suspense>
      )}

      {/* Easter Egg: BSOD Recruiter Exception Screen */}
      {bsodActive && (
        <Suspense fallback={null}>
          <BSODScreen
            onClose={() => {
              setBsodActive(false);
              setBsodData(null);
            }}
            onOpenRecruiter={() => launchApp('recruiter')}
            errorData={bsodData}
          />
        </Suspense>
      )}

      {/* Easter Egg: Clippy Office Helper */}
      {clippyActive && (
        <ClippyAssistant
          onClose={() => setClippyActive(false)}
          onOpenRecruiter={() => launchApp('recruiter')}
          onOpenWhatsApp={() => window.open(INITIAL_USER.whatsapp, '_blank', 'noopener,noreferrer')}
          onLaunchApp={launchApp}
          onSelectWallpaper={setWallpaper}
          currentWallpaper={wallpaper}
        />
      )}

      {/* Easter Egg: Konami Code Confetti Celebration */}
      {confettiActive && (
        <Suspense fallback={null}>
          <ConfettiOverlay onComplete={() => setConfettiActive(false)} />
        </Suspense>
      )}

      {/* Konami Achievement Unlocked Floating Toast */}
      {konamiToast && (
        <div
          className="anim-flyout"
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            backgroundColor: 'rgba(16, 185, 129, 0.95)',
            backdropFilter: 'blur(16px)',
            color: '#ffffff',
            padding: '14px 20px',
            borderRadius: '10px',
            boxShadow: '0 12px 36px rgba(0,0,0,0.5)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontFamily: 'Segoe UI, sans-serif',
            animation: 'winToastSlideIn 0.3s cubic-bezier(0.1, 0.9, 0.2, 1) forwards'
          }}
        >
          <WinIcon name="xbox" size={26} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '13.5px' }}>ACHIEVEMENT UNLOCKED: The Real Gamer!</div>
            <div style={{ fontSize: '12px', opacity: 0.95, marginTop: '2px' }}>Konami Code (Atas Atas Bawah Bawah Kiri Kanan Kiri Kanan B A) berhasil diaktifkan!</div>
          </div>
        </div>
      )}

      {powerScreen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            backgroundColor: '#000000',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Segoe UI, -apple-system, sans-serif',
            userSelect: 'none',
            cursor: powerScreen === 'sleep' || powerScreen === 'off' ? 'pointer' : 'default'
          }}
          onClick={() => {
            if (powerScreen === 'sleep') {
              setPowerScreen(null);
            } else if (powerScreen === 'off') {
              playStartupChime();
              setPowerScreen(null);
              setTimeout(() => {
                launchApp('explorer', { path: 'This PC' });
              }, 400);
            }
          }}
        >
          {powerScreen === 'restarting' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '3px solid rgba(255, 255, 255, 0.2)',
                  borderTopColor: '#38bdf8',
                  animation: 'spin 1s linear infinite'
                }}
              />
              <span style={{ fontSize: '18px', fontWeight: 400, letterSpacing: '0.5px' }}>
                Restarting
              </span>
            </div>
          )}

          {powerScreen === 'shutting_down' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '3px solid rgba(255, 255, 255, 0.2)',
                  borderTopColor: '#38bdf8',
                  animation: 'spin 1s linear infinite'
                }}
              />
              <span style={{ fontSize: '18px', fontWeight: 400, letterSpacing: '0.5px' }}>
                Shutting down
              </span>
            </div>
          )}

          {powerScreen === 'off' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 24px rgba(56, 189, 248, 0.2)'
                }}
              >
                <WinIcon name="power" size={26} />
              </div>
              <span style={{ fontSize: '14px', color: '#94a3b8' }}>
                Komputer dimatikan. Klik di mana saja untuk menyalakan kembali.
              </span>
            </div>
          )}

          {powerScreen === 'sleep' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontSize: '14px', color: '#64748b' }}>
                Sleep mode. Klik di mana saja untuk melanjutkan sesi.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
