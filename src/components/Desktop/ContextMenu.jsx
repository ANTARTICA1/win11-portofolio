import React, { useState } from 'react';
import { 
  RefreshCw, LayoutGrid, ArrowUpDown, Check,
  Monitor, Palette, Terminal, FilePlus 
} from 'lucide-react';
import { playClickSound } from '../../utils/sound';
import { useLanguage } from '../../context/LanguageContext';

export const ContextMenu = ({
  x,
  y,
  onClose,
  onRefresh,
  onOpenSettings,
  onOpenTerminal,
  onNewTextFile,
  iconSize = 'medium',
  onChangeIconSize,
  showIcons = true,
  onToggleShowIcons,
  sortMode = 'default',
  onChangeSortMode
}) => {
  const { t } = useLanguage();
  const [openSub, setOpenSub] = useState(null); // 'view' | 'sort' | null

  const menuW = 220;
  const subW = 195;
  const safeX = Math.min(x, window.innerWidth - menuW - 12);
  const safeY = Math.min(y, window.innerHeight - 280);
  const openLeft = safeX + menuW + subW > window.innerWidth - 8;

  const subStyle = {
    position: 'absolute',
    top: '-4px',
    left: openLeft ? `${-subW - 4}px` : `${menuW - 4}px`,
    width: `${subW}px`,
    zIndex: 10001
  };

  return (
    <div
      className="win-context-menu anim-flyout"
      style={{ top: `${safeY}px`, left: `${safeX}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* View / Tampilan */}
      <div
        className="context-menu-item"
        style={{ position: 'relative' }}
        onMouseEnter={() => setOpenSub('view')}
        onClick={() => {
          playClickSound();
          setOpenSub((prev) => (prev === 'view' ? null : 'view'));
        }}
      >
        <div className="context-menu-item-left">
          <LayoutGrid size={15} color="#9ca3af" />
          <span>{t('Tampilan', 'View')}</span>
        </div>
        <span style={{ color: '#6b7280' }}>&gt;</span>

        {openSub === 'view' && (
          <div className="win-context-menu anim-flyout" style={subStyle} onClick={(e) => e.stopPropagation()}>
            {[
              { id: 'large', label: t('Ikon besar', 'Large icons') },
              { id: 'medium', label: t('Ikon sedang', 'Medium icons') },
              { id: 'small', label: t('Ikon kecil', 'Small icons') }
            ].map((opt) => (
              <div
                key={opt.id}
                className="context-menu-item"
                onClick={() => {
                  playClickSound();
                  if (onChangeIconSize) onChangeIconSize(opt.id);
                  onClose();
                }}
              >
                <div className="context-menu-item-left">
                  <span style={{ width: '14px', display: 'inline-flex', justifyContent: 'center', color: '#e2e8f0' }}>
                    {iconSize === opt.id ? '•' : ''}
                  </span>
                  <span>{opt.label}</span>
                </div>
              </div>
            ))}
            <div className="context-menu-divider" />
            <div
              className="context-menu-item"
              onClick={() => {
                playClickSound();
                if (onToggleShowIcons) onToggleShowIcons();
                onClose();
              }}
            >
              <div className="context-menu-item-left">
                <span style={{ width: '14px', display: 'inline-flex', justifyContent: 'center', color: '#38bdf8' }}>
                  {showIcons ? <Check size={13} /> : null}
                </span>
                <span>{t('Tampilkan ikon desktop', 'Show desktop icons')}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sort by / Urutkan */}
      <div
        className="context-menu-item"
        style={{ position: 'relative' }}
        onMouseEnter={() => setOpenSub('sort')}
        onClick={() => {
          playClickSound();
          setOpenSub((prev) => (prev === 'sort' ? null : 'sort'));
        }}
      >
        <div className="context-menu-item-left">
          <ArrowUpDown size={15} color="#9ca3af" />
          <span>{t('Urutkan', 'Sort by')}</span>
        </div>
        <span style={{ color: '#6b7280' }}>&gt;</span>

        {openSub === 'sort' && (
          <div className="win-context-menu anim-flyout" style={subStyle} onClick={(e) => e.stopPropagation()}>
            {[
              { id: 'default', label: t('Urutan bawaan', 'Default order') },
              { id: 'name-asc', label: t('Nama (A - Z)', 'Name (A - Z)') },
              { id: 'name-desc', label: t('Nama (Z - A)', 'Name (Z - A)') },
              { id: 'projects', label: t('Proyek terlebih dulu', 'Projects first') },
              { id: 'shuffle', label: t('Acak posisi', 'Shuffle icons') }
            ].map((opt) => (
              <div
                key={opt.id}
                className="context-menu-item"
                onClick={() => {
                  playClickSound();
                  if (onChangeSortMode) onChangeSortMode(opt.id);
                  onClose();
                }}
              >
                <div className="context-menu-item-left">
                  <span style={{ width: '14px', display: 'inline-flex', justifyContent: 'center', color: '#e2e8f0' }}>
                    {sortMode === opt.id ? '•' : ''}
                  </span>
                  <span>{opt.label}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div 
        className="context-menu-item"
        onMouseEnter={() => setOpenSub(null)}
        onClick={() => {
          playClickSound();
          onRefresh();
          onClose();
        }}
      >
        <div className="context-menu-item-left">
          <RefreshCw size={15} color="#9ca3af" />
          <span>{t('Segarkan', 'Refresh')}</span>
        </div>
      </div>

      <div className="context-menu-divider" />

      <div 
        className="context-menu-item"
        onMouseEnter={() => setOpenSub(null)}
        onClick={() => {
          playClickSound();
          if (onNewTextFile) onNewTextFile();
          onClose();
        }}
      >
        <div className="context-menu-item-left">
          <FilePlus size={15} color="#38bdf8" />
          <span>{t('Dokumen Teks Baru', 'New Text Document')}</span>
        </div>
      </div>

      <div className="context-menu-divider" />

      <div 
        className="context-menu-item"
        onMouseEnter={() => setOpenSub(null)}
        onClick={() => {
          playClickSound();
          onOpenSettings('system');
          onClose();
        }}
      >
        <div className="context-menu-item-left">
          <Monitor size={15} color="#9ca3af" />
          <span>{t('Pengaturan layar', 'Display settings')}</span>
        </div>
      </div>

      <div 
        className="context-menu-item"
        onMouseEnter={() => setOpenSub(null)}
        onClick={() => {
          playClickSound();
          onOpenSettings('personalization');
          onClose();
        }}
      >
        <div className="context-menu-item-left">
          <Palette size={15} color="#c084fc" />
          <span>{t('Personalisasi', 'Personalize')}</span>
        </div>
      </div>

      <div className="context-menu-divider" />

      <div 
        className="context-menu-item"
        onMouseEnter={() => setOpenSub(null)}
        onClick={() => {
          playClickSound();
          onOpenTerminal();
          onClose();
        }}
      >
        <div className="context-menu-item-left">
          <Terminal size={15} color="#60a5fa" />
          <span>{t('Buka di Terminal', 'Open in Terminal')}</span>
        </div>
      </div>
    </div>
  );
};
