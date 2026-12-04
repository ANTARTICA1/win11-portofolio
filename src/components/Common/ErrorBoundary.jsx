import React from 'react';

const CHUNK_ERR_RE = /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i;
const RELOAD_GUARD_KEY = 'ak_os_chunk_reload_ts';

export function triggerSafeChunkReload() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    const now = Date.now();
    if (now - last > 15000) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan saat memuat modul.'
    };
  }

  componentDidCatch(error) {
    const msg = String(error?.message || error || '');
    if (CHUNK_ERR_RE.test(msg)) {
      triggerSafeChunkReload();
    }
  }

  handleReload = () => {
    if (this.props.inline) {
      this.setState({ hasError: false, message: '' });
    } else {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isInline = Boolean(this.props.inline);
    return (
      <div
        style={{
          width: '100%',
          height: isInline ? '100%' : '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          padding: '24px',
          backgroundColor: '#14151c',
          color: '#f1f5f9',
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
          textAlign: 'center',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: isInline ? '15px' : '18px', fontWeight: 600 }}>
          {isInline ? 'Aplikasi gagal dimuat' : 'Sesi perlu dimuat ulang'}
        </div>
        <div style={{ fontSize: '12.5px', color: '#94a3b8', maxWidth: '380px', lineHeight: 1.55 }}>
          {isInline
            ? 'Pembaruan versi terbaru atau gangguan jaringan terdeteksi. Coba muat ulang jendela ini.'
            : 'Versi terbaru situs baru saja dirilis atau terjadi gangguan jaringan saat memuat modul.'}
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              height: '32px',
              padding: '0 14px',
              borderRadius: '5px',
              border: 'none',
              backgroundColor: '#0078d4',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {isInline ? 'Coba Lagi' : 'Muat Ulang Halaman'}
          </button>
          {isInline && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                height: '32px',
                padding: '0 12px',
                borderRadius: '5px',
                border: '1px solid rgba(255,255,255,0.16)',
                backgroundColor: 'transparent',
                color: '#e2e8f0',
                fontSize: '12.5px',
                cursor: 'pointer'
              }}
            >
              Muat Ulang OS
            </button>
          )}
        </div>
      </div>
    );
  }
}
