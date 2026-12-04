import React, { useState, useEffect, useRef } from 'react';
import { 
  Wifi, Volume2, Battery, ChevronUp, Sun, CloudSun, Cloud, CloudRain, CloudLightning,
  LayoutGrid, Sliders, Monitor, MapPin, Wind, Droplets, Thermometer
} from 'lucide-react';
import { WinIcon } from '../Common/WinIcon';
import { StartMenu } from './StartMenu';
import { QuickSettings } from './QuickSettings';
import { CalendarFlyout } from './CalendarFlyout';
import { SystemTrayFlyout } from './SystemTrayFlyout';
import { playClickSound } from '../../utils/sound';
import { useLanguage } from '../../context/LanguageContext';
import './Taskbar.css';

const WEATHER_CACHE_KEY = 'ak_denpasar_weather_v1';

const DEFAULT_WEATHER = {
  temp: 29,
  feelsLike: 32,
  humidity: 74,
  wind: 14,
  code: 2,
  todayMin: 25,
  todayMax: 31,
  daily: [
    { date: null, min: 25, max: 31, code: 2 },
    { date: null, min: 25, max: 32, code: 1 },
    { date: null, min: 24, max: 30, code: 61 }
  ]
};

function decodeWeather(code) {
  if (code === 0) return { id: 'Cerah', en: 'Clear Sky', icon: Sun, color: '#f59e0b' };
  if (code <= 2) return { id: 'Cerah Berawan', en: 'Partly Cloudy', icon: CloudSun, color: '#f59e0b' };
  if (code === 3 || code === 45 || code === 48) return { id: 'Berawan', en: 'Cloudy', icon: Cloud, color: '#94a3b8' };
  if (code >= 95) return { id: 'Badai Petir', en: 'Thunderstorm', icon: CloudLightning, color: '#a855f7' };
  if (code >= 51) return { id: 'Hujan', en: 'Rain', icon: CloudRain, color: '#38bdf8' };
  return { id: 'Cerah Berawan', en: 'Partly Cloudy', icon: CloudSun, color: '#f59e0b' };
}

export const Taskbar = ({
  openWindows,
  activeWindowId,
  onToggleWindow,
  onLaunchApp,
  onToggleMinimizeAll,
  onOpenSettings,
  onRestart,
  onShutDown,
  onSleep,
  accentColor,
  brightness = 100,
  setBrightness,
  nightLight = false,
  setNightLight,
  volume = 80,
  setVolume,
  closeFlyoutsSignal = 0
}) => {
  const [startOpen, setStartOpen] = useState(false);
  const { lang, toggleLang, t } = useLanguage();
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [systemTrayOpen, setSystemTrayOpen] = useState(false);
  const [weatherFlyoutOpen, setWeatherFlyoutOpen] = useState(false);
  const [taskbarMenu, setTaskbarMenu] = useState(null);

  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [baliTimeStr, setBaliTimeStr] = useState('');
  const [tempUnit, setTempUnit] = useState('C'); // 'C' | 'F'
  const [weather, setWeather] = useState(() => {
    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.data && Date.now() - parsed.ts < 15 * 60 * 1000) {
          return parsed.data;
        }
      }
    } catch {}
    return DEFAULT_WEATHER;
  });
  const [trayToast, setTrayToast] = useState(null);
  const toastTimeoutRef = useRef(null);
  const weatherRef = useRef(null);
  const startClicksRef = useRef([]);

  useEffect(() => {
    const updateBaliClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Makassar',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
        setBaliTimeStr(`${fmt.format(new Date())} WITA`);
      } catch {
        setBaliTimeStr('WITA');
      }
    };
    updateBaliClock();
    const id = setInterval(updateBaliClock, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.data && Date.now() - parsed.ts < 15 * 60 * 1000) {
          return;
        }
      }
    } catch {}

    const url = 'https://api.open-meteo.com/v1/forecast?latitude=-8.65&longitude=115.22&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FMakassar&forecast_days=4';
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json?.current) return;
        const next = {
          temp: Math.round(json.current.temperature_2m),
          feelsLike: Math.round(json.current.apparent_temperature),
          humidity: Math.round(json.current.relative_humidity_2m),
          wind: Math.round(json.current.wind_speed_10m),
          code: json.current.weather_code,
          todayMin: json.daily?.temperature_2m_min?.[0] != null ? Math.round(json.daily.temperature_2m_min[0]) : 25,
          todayMax: json.daily?.temperature_2m_max?.[0] != null ? Math.round(json.daily.temperature_2m_max[0]) : 31,
          daily: [1, 2, 3].map((idx) => ({
            date: json.daily?.time?.[idx] || null,
            min: json.daily?.temperature_2m_min?.[idx] != null ? Math.round(json.daily.temperature_2m_min[idx]) : 25,
            max: json.daily?.temperature_2m_max?.[idx] != null ? Math.round(json.daily.temperature_2m_max[idx]) : 31,
            code: json.daily?.weather_code?.[idx] ?? 2
          }))
        };
        setWeather(next);
        try {
          sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: next }));
        } catch {}
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

  const fmtTemp = (c) => (tempUnit === 'F' ? `${Math.round((c * 9) / 5 + 32)}°F` : `${c}°C`);
  const weatherMeta = decodeWeather(weather.code);
  const WeatherMainIcon = weatherMeta.icon;

  const formatDayLabel = (isoDate, fallbackIdx) => {
    if (isoDate) {
      try {
        const d = new Date(`${isoDate}T00:00:00`);
        return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', { weekday: 'short' }).format(d);
      } catch {}
    }
    const fbId = ['Besok', 'Lusa', '+3 Hari'];
    const fbEn = ['Tomorrow', '+2 Days', '+3 Days'];
    return lang === 'en' ? fbEn[fallbackIdx] : fbId[fallbackIdx];
  };

  const showTrayToast = (icon, title, message) => {
    playClickSound();
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setTrayToast({ icon, title, message });
    toastTimeoutRef.current = setTimeout(() => {
      setTrayToast(null);
    }, 4000);
  };

  useEffect(() => {
    // When parent signals to close all flyouts (e.g. Esc or desktop click)
    if (closeFlyoutsSignal > 0) {
      setStartOpen(false);
      setQuickSettingsOpen(false);
      setCalendarOpen(false);
      setSystemTrayOpen(false);
      setWeatherFlyoutOpen(false);
      setTaskbarMenu(null);
    }
  }, [closeFlyoutsSignal]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      setDateStr(`${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (weatherFlyoutOpen && weatherRef.current && !weatherRef.current.contains(e.target)) {
        if (!e.target.closest('.weather-widget')) {
          setWeatherFlyoutOpen(false);
        }
      }
    };
    if (weatherFlyoutOpen) {
      document.addEventListener('pointerdown', handleOutsideClick);
    }
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [weatherFlyoutOpen]);

  const handleToggleStart = () => {
    playClickSound();
    const now = Date.now();
    startClicksRef.current = [...startClicksRef.current.filter(t => now - t < 2200), now];
    if (startClicksRef.current.length >= 5) {
      startClicksRef.current = [];
      setStartOpen(false);
      if (onLaunchApp) onLaunchApp('bsod');
      return;
    }

    setStartOpen(!startOpen);
    setQuickSettingsOpen(false);
    setCalendarOpen(false);
    setSystemTrayOpen(false);
    setWeatherFlyoutOpen(false);
    setTaskbarMenu(null);
  };

  const handleToggleQuickSettings = () => {
    playClickSound();
    setQuickSettingsOpen(!quickSettingsOpen);
    setStartOpen(false);
    setCalendarOpen(false);
    setSystemTrayOpen(false);
    setWeatherFlyoutOpen(false);
    setTaskbarMenu(null);
  };

  const handleToggleCalendar = () => {
    playClickSound();
    setCalendarOpen(!calendarOpen);
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setSystemTrayOpen(false);
    setWeatherFlyoutOpen(false);
    setTaskbarMenu(null);
  };

  const handleToggleSystemTray = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    playClickSound();
    setSystemTrayOpen(!systemTrayOpen);
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setCalendarOpen(false);
    setWeatherFlyoutOpen(false);
    setTaskbarMenu(null);
  };

  const handleToggleWeather = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    playClickSound();
    setWeatherFlyoutOpen(!weatherFlyoutOpen);
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setCalendarOpen(false);
    setSystemTrayOpen(false);
    setTaskbarMenu(null);
  };

  const handleTaskbarContextMenu = (e) => {
    e.preventDefault();
    playClickSound();
    setTaskbarMenu({ x: e.clientX, y: e.clientY - 120 });
  };

  const defaultTaskbarApps = [
    { id: 'explorer', name: 'File Explorer', icon: 'explorer' },
    { id: 'chrome', name: 'Google Chrome', icon: 'chrome' },
    { id: 'ms-store', name: 'Microsoft Store', icon: 'store' }
  ];

  return (
    <>
      <div 
        className="win-taskbar"
        onContextMenu={handleTaskbarContextMenu}
        onClick={() => setTaskbarMenu(null)}
      >
        <div className="taskbar-left">
          <div 
            className="weather-widget"
            onClick={handleToggleWeather}
            title={t('Klik untuk melihat detail cuaca Denpasar, Bali', 'Click to view weather details for Denpasar, Bali')}
          >
            <WeatherMainIcon size={20} color={weatherMeta.color} />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span className="weather-temp">{fmtTemp(weather.temp)}</span>
              <span className="weather-condition">
                Denpasar • {lang === 'en' ? weatherMeta.en : weatherMeta.id}
              </span>
            </div>
          </div>
        </div>

        <div className="taskbar-center">
          <button
            className={`taskbar-icon-btn ${startOpen ? 'is-active' : ''}`}
            onClick={handleToggleStart}
            title="Start (Ctrl + Esc / Win)"
          >
            <WinIcon name="win-start" size={24} />
          </button>

          {defaultTaskbarApps.map((app) => {
            const openWin = openWindows.find(w => w.appId === app.id);
            const isOpen = !!openWin;
            const isActive = isOpen && activeWindowId === openWin.id && !openWin.isMinimized;

            return (
              <button
                key={app.id}
                className={`taskbar-icon-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  if (isOpen) {
                    onToggleWindow(openWin.id);
                  } else {
                    playClickSound();
                    onLaunchApp(app.id);
                  }
                }}
                title={app.name}
              >
                <WinIcon name={app.icon} size={25} />
                {isOpen && <span className="taskbar-pill" style={{ backgroundColor: accentColor }} />}
              </button>
            );
          })}

          {openWindows
            .filter(w => !defaultTaskbarApps.some(app => app.id === w.appId))
            .map((win) => {
              const isActive = activeWindowId === win.id && !win.isMinimized;
              return (
                <button
                  key={win.id}
                  className={`taskbar-icon-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onToggleWindow(win.id)}
                  title={win.title}
                >
                  <WinIcon name={win.icon} size={25} />
                  <span className="taskbar-pill" style={{ backgroundColor: accentColor }} />
                </button>
              );
            })}
        </div>

        <div className="taskbar-right">
          <button
            type="button"
            className="tray-btn"
            title={lang === 'id' ? 'Bahasa: Indonesia (Klik untuk ubah ke English)' : 'Language: English (Click to switch to Indonesian)'}
            onClick={() => {
              playClickSound();
              toggleLang();
            }}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.4px',
              padding: '0 7px',
              minWidth: '34px',
              color: 'var(--text-primary)'
            }}
          >
            {lang === 'id' ? 'IND' : 'ENG'}
          </button>

          <button 
            className={`tray-btn ${systemTrayOpen ? 'active' : ''}`} 
            title={t('Tampilkan ikon tersembunyi', 'Show hidden icons')}
            onClick={handleToggleSystemTray}
          >
            <ChevronUp size={14} color={systemTrayOpen ? '#38bdf8' : '#9ca3af'} />
          </button>

          <div 
            className="tray-btn"
            onClick={handleToggleQuickSettings}
            title={t('Pengaturan Cepat (Internet, Suara, Baterai)', 'Quick Settings (Internet, Sound, Battery)')}
            style={{ cursor: 'pointer' }}
          >
            <span style={{ display: 'inline-flex', padding: '2px 4px' }}>
              <Wifi size={15} />
            </span>
            <span style={{ display: 'inline-flex', padding: '2px 3px' }}>
              <Volume2 size={15} />
            </span>
            <span style={{ display: 'inline-flex', padding: '2px 4px' }}>
              <Battery size={16} />
            </span>
          </div>

          <div className="tray-btn tray-clock" onClick={handleToggleCalendar} title="Date and Time">
            <span className="tray-clock-time">{timeStr}</span>
            <span className="tray-clock-date">{dateStr}</span>
          </div>

          <div
            className="desktop-peek-btn"
            onClick={() => {
              playClickSound();
              onToggleMinimizeAll();
            }}
            title="Show desktop (Win + D)"
          />
        </div>
      </div>

      {weatherFlyoutOpen && (
        <div
          ref={weatherRef}
          className="anim-flyout"
          style={{
            position: 'fixed',
            left: '12px',
            bottom: 'calc(var(--taskbar-height) + 12px)',
            width: '320px',
            backgroundColor: 'rgba(28, 28, 36, 0.94)',
            backdropFilter: 'blur(35px) saturate(160%)',
            WebkitBackdropFilter: 'blur(35px) saturate(160%)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.65)',
            padding: '18px',
            zIndex: 10001,
            color: '#ffffff',
            fontFamily: 'Segoe UI, sans-serif'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
              <MapPin size={14} color="#38bdf8" />
              <span style={{ fontWeight: 600, color: '#f8fafc' }}>Denpasar, Bali</span>
              {baliTimeStr && (
                <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>· {baliTimeStr}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'));
              }}
              title={t('Ubah satuan suhu', 'Toggle temperature unit')}
              style={{
                border: '1px solid rgba(255, 255, 255, 0.14)',
                background: 'rgba(255, 255, 255, 0.06)',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              °{tempUnit}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div>
              <div style={{ fontSize: '34px', fontWeight: 700, lineHeight: 1 }}>{fmtTemp(weather.temp)}</div>
              <div style={{ fontSize: '12.5px', color: '#e2e8f0', marginTop: '5px' }}>
                {lang === 'en' ? weatherMeta.en : weatherMeta.id}
              </div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                {t('Terasa seperti', 'Feels like')} {fmtTemp(weather.feelsLike)}
              </div>
            </div>
            <WeatherMainIcon size={46} color={weatherMeta.color} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', padding: '12px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '11.5px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8' }}>
                <Droplets size={12} color="#38bdf8" />
                <span>{t('Kelembapan', 'Humidity')}</span>
              </div>
              <div style={{ fontWeight: 600, marginTop: '3px', color: '#f8fafc' }}>{weather.humidity}%</div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8' }}>
                <Wind size={12} color="#22c55e" />
                <span>{t('Angin', 'Wind')}</span>
              </div>
              <div style={{ fontWeight: 600, marginTop: '3px', color: '#f8fafc' }}>{weather.wind} km/h</div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8' }}>
                <Thermometer size={12} color="#f59e0b" />
                <span>{t('Hari ini', 'Today')}</span>
              </div>
              <div style={{ fontWeight: 600, marginTop: '3px', color: '#f8fafc' }}>
                {fmtTemp(weather.todayMin)} / {fmtTemp(weather.todayMax)}
              </div>
            </div>
          </div>

          <div style={{ paddingTop: '12px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginBottom: '8px', letterSpacing: '0.3px' }}>
              {t('PRAKIRAAN 3 HARI', '3-DAY FORECAST')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {weather.daily.map((day, idx) => {
                const meta = decodeWeather(day.code);
                const DayIcon = meta.icon;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '12px'
                    }}
                  >
                    <span style={{ color: '#cbd5e1', width: '64px' }}>{formatDayLabel(day.date, idx)}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', flex: 1 }}>
                      <DayIcon size={14} color={meta.color} />
                      <span>{lang === 'en' ? meta.en : meta.id}</span>
                    </div>
                    <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                      {fmtTemp(day.min)} / {fmtTemp(day.max)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {taskbarMenu && (
        <div
          className="anim-flyout"
          style={{
            position: 'fixed',
            left: `${taskbarMenu.x}px`,
            bottom: 'calc(var(--taskbar-height) + 6px)',
            backgroundColor: '#282828',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
            padding: '6px',
            zIndex: 20000,
            color: '#fff',
            fontSize: '12px',
            minWidth: '160px'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            onClick={() => {
              playClickSound();
              onOpenSettings();
              setTaskbarMenu(null);
            }}
            style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', borderRadius: '4px' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Sliders size={15} color="#c084fc" />
            <span>Taskbar settings</span>
          </div>

          <div
            onClick={() => {
              playClickSound();
              onToggleMinimizeAll();
              setTaskbarMenu(null);
            }}
            style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', borderRadius: '4px' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Monitor size={15} color="#10b981" />
            <span>Show desktop</span>
          </div>
        </div>
      )}

      <StartMenu
        isOpen={startOpen}
        onClose={() => setStartOpen(false)}
        onLaunchApp={onLaunchApp}
        onRestart={onRestart}
        onShutDown={onShutDown}
        onSleep={onSleep}
      />

      <QuickSettings
        isOpen={quickSettingsOpen}
        onClose={() => setQuickSettingsOpen(false)}
        accentColor={accentColor}
        onOpenSettings={onOpenSettings}
        brightness={brightness}
        setBrightness={setBrightness}
        nightLight={nightLight}
        setNightLight={setNightLight}
        volume={volume}
        setVolume={setVolume}
        onShowTrayToast={showTrayToast}
      />

      <CalendarFlyout
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        accentColor={accentColor}
      />

      <SystemTrayFlyout
        isOpen={systemTrayOpen}
        onClose={() => setSystemTrayOpen(false)}
        onLaunchApp={onLaunchApp}
        onOpenSettings={onOpenSettings}
        onOpenQuickSettings={handleToggleQuickSettings}
        accentColor={accentColor}
      />

      {/* Easter Egg Floating Toast Balloon */}
      {trayToast && (
        <div
          className="anim-flyout"
          style={{
            position: 'fixed',
            bottom: 'calc(var(--taskbar-height) + 16px)',
            right: '16px',
            backgroundColor: 'rgba(32, 32, 36, 0.96)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            color: '#ffffff',
            padding: '12px 16px',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.65)',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            maxWidth: '380px',
            animation: 'winToastSlideIn 0.25s cubic-bezier(0.1, 0.9, 0.2, 1) forwards'
          }}
        >
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            {trayToast.icon}
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {trayToast.title}
            </div>
            <div style={{ fontSize: '12.5px', color: '#f8fafc', fontWeight: 600, marginTop: '2px' }}>
              {trayToast.message}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
