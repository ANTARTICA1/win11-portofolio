import React, { useState, useRef, useMemo } from 'react';
import { Sparkles, X, Send } from 'lucide-react';
import { WinIcon } from '../Common/WinIcon';
import { DESKTOP_ITEMS } from '../../data/fileSystem';
import { ContextMenu } from './ContextMenu';
import { playClickSound } from '../../utils/sound';
import { isMobileDevice } from '../../utils/device';
import './Desktop.css';

export const Desktop = ({
  wallpaper,
  onLaunchApp,
  onOpenFile,
  onOpenSettings,
  accentColor
}) => {
  const [selectedIconId, setSelectedIconId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [iconSize, setIconSize] = useState('medium'); // 'large' | 'medium' | 'small'
  const [showIcons, setShowIcons] = useState(true);
  const [sortMode, setSortMode] = useState('default'); // 'default' | 'name-asc' | 'name-desc' | 'projects' | 'shuffle'
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const displayedItems = useMemo(() => {
    const list = [...DESKTOP_ITEMS];
    if (sortMode === 'name-asc') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortMode === 'name-desc') {
      return list.sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sortMode === 'projects') {
      return list.sort((a, b) => Number(Boolean(b.isProject)) - Number(Boolean(a.isProject)));
    }
    if (sortMode === 'shuffle') {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    return list;
  }, [sortMode, shuffleSeed]);

  const iconPixelSize = iconSize === 'large' ? 46 : iconSize === 'small' ? 28 : 38;

  const [selectionBox, setSelectionBox] = useState(null);
  const selectionStartRef = useRef(null);

  const handleDesktopPointerDown = (e) => {
    if (e.target.closest('.win-context-menu') || e.target.closest('.desktop-icon-item')) {
      return;
    }

    setContextMenu(null);
    setSelectedIconId(null);

    selectionStartRef.current = { x: e.clientX, y: e.clientY };
    setSelectionBox({
      x: e.clientX,
      y: e.clientY,
      width: 0,
      height: 0
    });
  };

  const handleDesktopPointerMove = (e) => {
    if (!selectionStartRef.current) return;

    const startX = selectionStartRef.current.x;
    const startY = selectionStartRef.current.y;

    const currentX = e.clientX;
    const currentY = e.clientY;

    const x = Math.min(startX, currentX);
    const y = Math.min(startY, currentY);
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);

    setSelectionBox({ x, y, width, height });
  };

  const handleDesktopPointerUp = () => {
    selectionStartRef.current = null;
    setSelectionBox(null);
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    playClickSound();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 200);
  };

  const lastOpenTimeRef = useRef(0);

  const handleOpenItem = (item) => {
    const now = Date.now();
    if (now - lastOpenTimeRef.current < 300) return;
    lastOpenTimeRef.current = now;

    playClickSound();

    if (item.app === 'notepad' && item.content) {
      onOpenFile({
        name: item.name,
        type: 'file',
        extension: item.extension || 'txt',
        content: item.content
      });
    } else if (item.app === 'pdf_viewer' || item.app === 'recruiter' || item.id === 'curriculum_vitae') {
      onLaunchApp('recruiter');
    } else if (item.app === 'virus_prank' || item.id === 'virus_do_not_open_exe' || (item.name && item.name.toLowerCase().includes('virus'))) {
      onLaunchApp('bsod', {
        stopCode: 'CURIOSITY_KILLED_THE_PC',
        headline: 'Sudah dibilang JANGAN DIBUKA, eh tetap aja diklik.',
        whatFailed: 'VIRUS_DO_NOT_OPEN.EXE',
        desc: 'Selamat! Rasa penasaran Anda resmi mengalahkan akal sehat. Tenang, perangkat Anda 100% aman — ini cuma simulasi BSOD buatan Agung Krisna buat mengetes seberapa patuh pengunjung terhadap peringatan.'
      });
      return;
    } else if (item.app === 'explorer') {
      const targetPath = item.id === 'this_pc'
        ? 'This PC'
        : item.id === 'file_explorer'
        ? 'Projects'
        : (item.path || 'This PC');
      onLaunchApp('explorer', { path: targetPath });
    } else if (item.app === 'neurofly' || (item.name && item.name.toLowerCase().includes('neurofly'))) {
      onLaunchApp('neurofly');
    } else if (item.projectId) {
      onLaunchApp('chrome', { projectId: item.projectId });
    } else if (['theotown', 'nenacare', 'tatagih', 'temuin', 'lintas', 'makalah', 'sigap', 'bingkai', 'onlyus'].includes(item.app)) {
      onLaunchApp('chrome', { projectId: item.app });
    } else if (item.app === 'visiondeck' || (item.name && item.name.toLowerCase().includes('vision deck'))) {
      onLaunchApp('chrome', { projectId: 'motto' });
    } else if (item.name && item.name.toLowerCase().includes('onlyus')) {
      onLaunchApp('chrome', { projectId: 'onlyus' });
    } else if (item.name && (item.name.toLowerCase().includes('theotown') || item.name.toLowerCase().includes('stikom'))) {
      onLaunchApp('chrome', { projectId: 'theotown' });
    } else if (item.name && item.name.toLowerCase().includes('nenacare')) {
      onLaunchApp('chrome', { projectId: 'nenacare' });
    } else if (item.name && item.name.toLowerCase().includes('tatagih')) {
      onLaunchApp('chrome', { projectId: 'tatagih' });
    } else if (item.name && item.name.toLowerCase().includes('temuin')) {
      onLaunchApp('chrome', { projectId: 'temuin' });
    } else if (item.name && item.name.toLowerCase().includes('lintas')) {
      onLaunchApp('chrome', { projectId: 'lintas' });
    } else if (item.name && item.name.toLowerCase().includes('makalah')) {
      onLaunchApp('chrome', { projectId: 'makalah' });
    } else if (item.name && item.name.toLowerCase().includes('sigap')) {
      onLaunchApp('chrome', { projectId: 'sigap' });
    } else if (item.name && item.name.toLowerCase().includes('bingkai')) {
      onLaunchApp('chrome', { projectId: 'bingkai' });
    } else if (item.name && item.name.toLowerCase().includes('onlyus')) {
      onLaunchApp('chrome', { projectId: 'onlyus' });
    } else if (item.app === 'recycle_bin' || item.id === 'recycle_bin') {
      onLaunchApp('explorer', { path: 'Recycle Bin' });
    } else if (item.app === 'dino' || item.id === 'chrome_dino') {
      onLaunchApp('dino');
    } else if (item.app === 'linkedin' || item.id === 'linkedin') {
      window.open(item.url || 'https://linkedin.com/in/krisnaartha', '_blank', 'noopener,noreferrer');
    } else if (item.app === 'github' || item.id === 'github') {
      window.open(item.url || 'https://github.com/ANTARTICA1', '_blank', 'noopener,noreferrer');
    } else if (item.app === 'krisnaartha_site' || item.id === 'krisnaartha_site' || item.url) {
      onLaunchApp('krisnaartha_site', { url: item.url || 'https://portofolio.krisnaartha.my.id' });
    } else {
      onLaunchApp(item.app || 'explorer');
    }
  };

  const handleIconClick = (e, item) => {
    e.stopPropagation();
    setSelectedIconId(item.id);
    handleOpenItem(item);
  };

  const handleIconDoubleClick = (e, item) => {
    e.stopPropagation();
    handleOpenItem(item);
  };

  const handleIconTouchEnd = (e, item) => {
    e.stopPropagation();
    setSelectedIconId(item.id);
    handleOpenItem(item);
  };

  return (
    <div
      className={`desktop-area ${isRefreshing ? 'opacity-80' : ''}`}
      style={{
        backgroundImage: `url(${wallpaper})`,
        opacity: isRefreshing ? 0.75 : 1,
        transition: 'opacity 0.15s ease'
      }}
      onPointerDown={handleDesktopPointerDown}
      onPointerMove={handleDesktopPointerMove}
      onPointerUp={handleDesktopPointerUp}
      onContextMenu={handleContextMenu}
    >
      {selectionBox && selectionBox.width > 3 && selectionBox.height > 3 && (
        <div
          className="desktop-selection-box"
          style={{
            left: `${selectionBox.x}px`,
            top: `${selectionBox.y}px`,
            width: `${selectionBox.width}px`,
            height: `${selectionBox.height}px`
          }}
        />
      )}
      {showIcons && (
      <div className={`desktop-grid is-size-${iconSize}`}>
        {displayedItems.map((item) => {
          const isSelected = selectedIconId === item.id;

          return (
            <div
              key={item.id}
              className={`desktop-icon-item ${isSelected ? 'is-selected' : ''}`}
              onClick={(e) => handleIconClick(e, item)}
              onDoubleClick={(e) => handleIconDoubleClick(e, item)}
              onTouchEnd={(e) => handleIconTouchEnd(e, item)}
              title={item.name}
            >
              <div className="desktop-icon-img">
                <WinIcon name={item.icon} size={iconPixelSize} />
              </div>
              <span className="desktop-icon-label">{item.name}</span>
            </div>
          );
        })}
      </div>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onRefresh={handleRefresh}
          onOpenSettings={(tab) => onOpenSettings(tab)}
          onOpenTerminal={() => onLaunchApp('terminal')}
          onNewTextFile={() => {
            onOpenFile({
              name: 'New_Document.txt',
              type: 'file',
              extension: 'txt',
              content: 'Ketik catatan baru di sini...'
            });
          }}
          iconSize={iconSize}
          onChangeIconSize={(sz) => {
            setIconSize(sz);
            handleRefresh();
          }}
          showIcons={showIcons}
          onToggleShowIcons={() => setShowIcons((prev) => !prev)}
          sortMode={sortMode}
          onChangeSortMode={(mode) => {
            setSortMode(mode);
            if (mode === 'shuffle') setShuffleSeed((s) => s + 1);
            handleRefresh();
          }}
          accentColor={accentColor}
        />
      )}
    </div>
  );
};
