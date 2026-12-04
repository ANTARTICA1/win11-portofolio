import React, { useState, useMemo } from 'react';
import {
  Inbox,
  Send,
  FileEdit,
  Trash2,
  Reply,
  Search,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Mail as MailIcon
} from 'lucide-react';
import { INITIAL_USER } from '../../data/fileSystem';
import { useLanguage } from '../../context/LanguageContext';
import { playClickSound, playHackerSuccessSound } from '../../utils/sound';
import './MailApp.css';

const getInboxMessages = (lang) => [
  {
    id: 'msg-welcome',
    from: 'Agung Krisna',
    role: 'Full-Stack & Mobile Developer',
    subject: lang === 'en'
      ? 'Welcome — Open for Full-Time & Freelance'
      : 'Halo — Terbuka untuk Full-Time & Freelance',
    preview: lang === 'en'
      ? 'Thanks for stopping by. Hit Reply or New Mail to reach my inbox directly.'
      : 'Terima kasih sudah mampir. Klik Balas atau Pesan Baru untuk langsung menghubungi saya.',
    date: lang === 'en' ? 'Today' : 'Hari ini',
    body: lang === 'en'
      ? `Hi,\n\nThanks for exploring my Windows 11 portfolio.\n\nIf you are reaching out regarding a Full-Time role (Remote, Hybrid, or Onsite), a freelance web/mobile project, or technical collaboration, you can reply directly to this message or click "New mail" in the top bar.\n\nCore focus:\n- Mobile apps with Flutter & Dart\n- Web applications with React, Next.js, Laravel, and FastAPI\n- Clean UI, responsive performance, and security fundamentals\n\nI am based in Denpasar, Bali (UTC+8) and usually respond within 24 hours.\n\nBest regards,\nAgung Krisna`
      : `Halo,\n\nTerima kasih sudah mengunjungi portofolio Windows 11 saya.\n\nJika Anda ingin berdiskusi soal peluang kerja Full-Time (Remote, Hybrid, atau Onsite), proyek freelance web/mobile, maupun kolaborasi teknis, silakan langsung klik "Balas" atau "Pesan baru" di bilah atas.\n\nFokus utama saya:\n- Aplikasi mobile menggunakan Flutter & Dart\n- Aplikasi web menggunakan React, Next.js, Laravel, dan FastAPI\n- Antarmuka rapi, performa ringan, serta dasar keamanan aplikasi\n\nSaya berdomisili di Denpasar, Bali (WITA / UTC+8) dan biasanya membalas dalam waktu kurang dari 24 jam.\n\nSalam hangat,\nAgung Krisna`
  },
  {
    id: 'msg-workflow',
    from: 'Agung Krisna',
    role: 'Engineering Notes',
    subject: lang === 'en'
      ? 'How I work on client & team projects'
      : 'Alur kerja saya saat menangani proyek',
    preview: lang === 'en'
      ? 'Scoping requirements clearly, clean architecture, and fast production builds.'
      : 'Memetakan kebutuhan secara jelas, arsitektur rapi, dan rilis produksi yang ringan.',
    date: lang === 'en' ? 'Pinned' : 'Disematkan',
    body: lang === 'en'
      ? `A quick overview of how I handle projects:\n\n1. Scope & clarity first — align on user flows and constraints before coding.\n2. Lean implementation — keep dependencies minimal so apps stay fast on mobile and desktop.\n3. Transparent progress — regular updates, clean Git history, and testable milestones.\n\nYou can also inspect real code snippets from my projects inside the VS Code app on the desktop.`
      : `Gambaran singkat cara saya mengerjakan proyek:\n\n1. Kejelasan kebutuhan — menyepakati alur pengguna dan batasan teknis sebelum menulis kode.\n2. Implementasi ringan — menjaga dependensi tetap efisien agar aplikasi cepat di desktop maupun ponsel.\n3. Progres transparan — pembaruan berkala, riwayat Git rapi, dan target rilis yang terukur.\n\nAnda juga bisa melihat contoh cuplikan kode proyek saya langsung melalui aplikasi VS Code di desktop.`
  }
];

const TOPIC_PRESETS = {
  fulltime: {
    id: 'fulltime',
    labelId: 'Tawaran Kerja Full-Time',
    labelEn: 'Full-Time Role Inquiry',
    subjectId: 'Diskusi Peluang Kerja — Full-Stack / Mobile Developer',
    subjectEn: 'Role Inquiry — Full-Stack / Mobile Developer',
    bodyId: 'Halo Agung,\n\nKami tertarik berdiskusi mengenai posisi developer di tim kami.\n\nPerusahaan / Posisi:\nSistem Kerja (Remote / Hybrid / Onsite):\nJadwal yang cocok:',
    bodyEn: 'Hi Agung,\n\nWe would like to discuss a developer role on our team.\n\nCompany / Role:\nWork Model (Remote / Hybrid / Onsite):\nPreferred time to connect:'
  },
  freelance: {
    id: 'freelance',
    labelId: 'Proyek Freelance / Kontrak',
    labelEn: 'Freelance / Contract Project',
    subjectId: 'Diskusi Proyek — Aplikasi Web / Mobile',
    subjectEn: 'Project Inquiry — Web / Mobile App',
    bodyId: 'Halo Agung,\n\nSaya ingin mendiskusikan pembuatan proyek aplikasi.\n\nGambaran singkat proyek:\nPlatform target (Web / Android / iOS):\nTarget waktu:',
    bodyEn: 'Hi Agung,\n\nI would like to discuss building a project with you.\n\nBrief overview:\nTarget platform (Web / Android / iOS):\nTimeline:'
  },
  collab: {
    id: 'collab',
    labelId: 'Kolaborasi / Diskusi Umum',
    labelEn: 'Collaboration / General',
    subjectId: 'Kolaborasi & Diskusi Teknis',
    subjectEn: 'Collaboration & Technical Discussion',
    bodyId: 'Halo Agung,\n\nSaya ingin berdiskusi mengenai:',
    bodyEn: 'Hi Agung,\n\nI would love to connect and discuss:'
  }
};

export const MailApp = ({ initialTemplate = null }) => {
  const { lang, t } = useLanguage();
  const inboxMessages = useMemo(() => getInboxMessages(lang), [lang]);

  const [folder, setFolder] = useState('inbox'); // 'inbox' | 'sent'
  const [selectedId, setSelectedId] = useState('msg-welcome');
  const [readIds, setReadIds] = useState(() => ({ 'msg-welcome': true }));
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposing, setIsComposing] = useState(true);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(true);

  const [sentMessages, setSentMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('ak_mail_sent_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sendState, setSendState] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'
  const [sendNotice, setSendNotice] = useState('');

  const rawList = folder === 'inbox' ? inboxMessages : sentMessages;
  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rawList;
    return rawList.filter((m) =>
      m.subject.toLowerCase().includes(q) ||
      m.from.toLowerCase().includes(q) ||
      m.body.toLowerCase().includes(q)
    );
  }, [rawList, searchQuery]);

  const activeMessage = filteredList.find((m) => m.id === selectedId) || filteredList[0] || null;
  const unreadCount = inboxMessages.filter((m) => !readIds[m.id]).length;

  const openCompose = (prefillSubject = '', prefillBody = '') => {
    playClickSound();
    setIsComposing(true);
    setMobileDetailOpen(true);
    setSendState('idle');
    setSendNotice('');
    if (prefillSubject) setSubject(prefillSubject);
    if (prefillBody) setMessageBody(prefillBody);
  };

  const handleSelectMessage = (msg) => {
    playClickSound();
    setSelectedId(msg.id);
    setReadIds((prev) => ({ ...prev, [msg.id]: true }));
    setIsComposing(false);
    setMobileDetailOpen(true);
  };

  const handleDiscard = () => {
    playClickSound();
    setIsComposing(false);
    setMobileDetailOpen(false);
    setSubject('');
    setMessageBody('');
    setSendState('idle');
    setSendNotice('');
  };

  const handleDeleteSent = (id) => {
    playClickSound();
    const updated = sentMessages.filter((m) => m.id !== id);
    setSentMessages(updated);
    try {
      localStorage.setItem('ak_mail_sent_v1', JSON.stringify(updated));
    } catch {}
    setSelectedId(updated[0]?.id || null);
  };

  const handlePresetChange = (e) => {
    const key = e.target.value;
    if (!key || !TOPIC_PRESETS[key]) return;
    const p = TOPIC_PRESETS[key];
    playClickSound();
    setSubject(lang === 'en' ? p.subjectEn : p.subjectId);
    setMessageBody(lang === 'en' ? p.bodyEn : p.bodyId);
    setSendState('idle');
    setSendNotice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || !messageBody.trim()) {
      setSendState('error');
      setSendNotice(t('Lengkapi nama, email, subjek, dan isi pesan.', 'Please fill in your name, email, subject, and message.'));
      return;
    }

    playClickSound();
    setSendState('sending');
    setSendNotice('');

    const payload = {
      name: senderName.trim(),
      email: senderEmail.trim(),
      _subject: `[Portfolio Mail] ${subject.trim()}`,
      message: messageBody.trim(),
      _captcha: 'false'
    };

    const newSent = {
      id: `sent-${Date.now()}`,
      from: senderName.trim(),
      role: senderEmail.trim(),
      subject: subject.trim(),
      preview: messageBody.trim().replace(/\s+/g, ' ').slice(0, 90),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      body: messageBody.trim()
    };

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${INITIAL_USER.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Delivery failed');

      const updated = [newSent, ...sentMessages].slice(0, 20);
      setSentMessages(updated);
      try {
        localStorage.setItem('ak_mail_sent_v1', JSON.stringify(updated));
      } catch {}

      playHackerSuccessSound();
      setSendState('sent');
      setSendNotice(t('Pesan berhasil terkirim ke kotak masuk Agung Krisna.', 'Message delivered to Agung Krisna\'s inbox.'));
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessageBody('');
    } catch {
      setSendState('error');
      setSendNotice(t(
        'Pengiriman langsung gagal. Anda dapat menggunakan tombol Buka Aplikasi Email.',
        'Direct delivery failed. You can use the Open Email Client button.'
      ));
    }
  };

  const mailtoHref = `mailto:${INITIAL_USER.email}?subject=${encodeURIComponent(subject || 'Halo Agung')}&body=${encodeURIComponent(
    `${messageBody}\n\n--\n${senderName} (${senderEmail})`
  )}`;

  return (
    <div className={`wmail ${mobileDetailOpen ? 'is-mobile-detail' : ''}`}>
      {/* Authentic Windows 11 Mail Top Command Bar */}
      <header className="wmail-ribbon">
        <div className="wmail-ribbon-left">
          <button type="button" className="wmail-primary-cmd" onClick={() => openCompose()}>
            <FileEdit size={14} />
            <span>{t('Pesan baru', 'New mail')}</span>
          </button>

          {!isComposing && activeMessage && (
            <button
              type="button"
              className="wmail-cmd-btn"
              onClick={() => openCompose(`Re: ${activeMessage.subject}`)}
            >
              <Reply size={14} />
              <span>{t('Balas', 'Reply')}</span>
            </button>
          )}

          {!isComposing && folder === 'sent' && activeMessage && (
            <button
              type="button"
              className="wmail-cmd-btn"
              onClick={() => handleDeleteSent(activeMessage.id)}
              title={t('Hapus dari Terkirim', 'Delete from Sent')}
            >
              <Trash2 size={14} />
              <span>{t('Hapus', 'Delete')}</span>
            </button>
          )}
        </div>

        <div className="wmail-search-box">
          <Search size={13} />
          <input
            type="text"
            className="selectable"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Cari pesan...', 'Search mail...')}
            aria-label="Search mail"
          />
        </div>
      </header>

      {/* Main 3-Pane Windows Mail Layout */}
      <div className="wmail-body">
        {/* Left Navigation Rail */}
        <aside className="wmail-folders" aria-label="Folders">
          <div className="wmail-folder-group-label">{t('Folder', 'Folders')}</div>
          <button
            type="button"
            className={`wmail-folder-btn ${folder === 'inbox' && !isComposing ? 'is-active' : ''}`}
            onClick={() => {
              playClickSound();
              setFolder('inbox');
              setIsComposing(false);
              setMobileDetailOpen(false);
              setSelectedId(inboxMessages[0]?.id || null);
            }}
          >
            <Inbox size={15} />
            <span className="wmail-folder-name">{t('Kotak Masuk', 'Inbox')}</span>
            {unreadCount > 0 && <span className="wmail-folder-badge">{unreadCount}</span>}
          </button>

          <button
            type="button"
            className={`wmail-folder-btn ${folder === 'sent' && !isComposing ? 'is-active' : ''}`}
            onClick={() => {
              playClickSound();
              setFolder('sent');
              setIsComposing(false);
              setMobileDetailOpen(false);
              setSelectedId(sentMessages[0]?.id || null);
            }}
          >
            <Send size={15} />
            <span className="wmail-folder-name">{t('Terkirim', 'Sent Items')}</span>
            {sentMessages.length > 0 && <span className="wmail-folder-count">{sentMessages.length}</span>}
          </button>
        </aside>

        {/* Middle Message List */}
        <section className="wmail-list" aria-label="Messages">
          <div className="wmail-list-head">
            <span>{folder === 'inbox' ? t('Kotak Masuk', 'Inbox') : t('Terkirim', 'Sent Items')}</span>
            <span className="wmail-list-total">{filteredList.length}</span>
          </div>

          <div className="wmail-list-rows">
            {filteredList.length === 0 ? (
              <div className="wmail-empty">
                <MailIcon size={22} opacity={0.35} />
                <span>{t('Tidak ada pesan.', 'No messages.')}</span>
              </div>
            ) : (
              filteredList.map((msg) => {
                const isSelected = !isComposing && activeMessage?.id === msg.id;
                const isUnread = folder === 'inbox' && !readIds[msg.id];
                return (
                  <button
                    key={msg.id}
                    type="button"
                    className={`wmail-row ${isSelected ? 'is-selected' : ''} ${isUnread ? 'is-unread' : ''}`}
                    onClick={() => handleSelectMessage(msg)}
                  >
                    <div className="wmail-row-avatar">
                      {msg.from.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="wmail-row-content">
                      <div className="wmail-row-top">
                        <span className="wmail-row-sender">{msg.from}</span>
                        <span className="wmail-row-date">{msg.date}</span>
                      </div>
                      <div className="wmail-row-subject">{msg.subject}</div>
                      <div className="wmail-row-preview">{msg.preview}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Reading / Compose Surface */}
        <main className="wmail-pane">
          <div className="wmail-mobile-bar">
            <button
              type="button"
              className="wmail-cmd-btn"
              onClick={() => { playClickSound(); setMobileDetailOpen(false); }}
            >
              <ArrowLeft size={14} />
              <span>{t('Kembali', 'Back')}</span>
            </button>
          </div>

          {isComposing ? (
            <form className="wmail-compose" onSubmit={handleSubmit}>
              {/* Compose Action Strip */}
              <div className="wmail-compose-bar">
                <div className="wmail-compose-actions">
                  <button
                    type="submit"
                    className="wmail-primary-cmd"
                    disabled={sendState === 'sending'}
                  >
                    {sendState === 'sending' ? <Loader2 size={14} className="wmail-spin" /> : <Send size={14} />}
                    <span>{sendState === 'sending' ? t('Mengirim...', 'Sending...') : t('Kirim', 'Send')}</span>
                  </button>

                  <button type="button" className="wmail-cmd-btn" onClick={handleDiscard}>
                    <Trash2 size={14} />
                    <span>{t('Batal', 'Discard')}</span>
                  </button>
                </div>

                <select
                  className="wmail-preset-select"
                  defaultValue=""
                  onChange={handlePresetChange}
                  aria-label="Template topik"
                >
                  <option value="" disabled>{t('Isi cepat topik...', 'Quick topic...')}</option>
                  {Object.values(TOPIC_PRESETS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === 'en' ? p.labelEn : p.labelId}
                    </option>
                  ))}
                </select>
              </div>

              {/* Authentic Borderless Email Header Lines */}
              <div className="wmail-compose-hint">
                {t(
                  'Kirim email langsung ke Agung Krisna — lengkapi nama, email balasan, dan pesan Anda lalu klik Kirim.',
                  'Send an email directly to Agung Krisna — fill in your name, reply email, and message, then click Send.'
                )}
              </div>
              <div className="wmail-compose-headers">
                <div className="wmail-header-line">
                  <span className="wmail-line-label">{t('Kepada', 'To')}</span>
                  <span className="wmail-recipient-pill">Agung Krisna</span>
                </div>

                <div className="wmail-header-line wmail-from-line">
                  <span className="wmail-line-label">{t('Dari', 'From')}</span>
                  <input
                    type="text"
                    className="wmail-line-input selectable"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={t('Nama Anda', 'Your name')}
                    autoFocus
                    required
                  />
                  <span className="wmail-line-sep" aria-hidden="true">|</span>
                  <input
                    type="email"
                    className="wmail-line-input selectable"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder={t('Email Anda (untuk balasan)', 'Your email (for reply)')}
                    required
                  />
                </div>

                <div className="wmail-header-line">
                  <input
                    type="text"
                    className="wmail-subject-input selectable"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t('Subjek pesan (atau pilih "Isi cepat topik..." di kanan atas)', 'Subject (or choose "Quick topic..." above)')}
                    required
                  />
                </div>
              </div>

              {sendNotice && (
                <div className={`wmail-status-banner is-${sendState}`} role="status">
                  {sendState === 'sent' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <span>{sendNotice}</span>
                  {sendState === 'error' && (
                    <a href={mailtoHref} className="wmail-fallback-link">
                      <span>{t('Buka Aplikasi Email', 'Open Email Client')}</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}

              <textarea
                className="wmail-editor selectable"
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder={t('Tulis pesan Anda di sini...', 'Type your message here...')}
                required
              />
            </form>
          ) : activeMessage ? (
            <article className="wmail-reader">
              <header className="wmail-reader-head">
                <h1 className="wmail-reader-subject">{activeMessage.subject}</h1>
                <div className="wmail-reader-sender-row">
                  <div className="wmail-row-avatar is-lg">
                    {activeMessage.from.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="wmail-reader-meta">
                    <div className="wmail-reader-name">{activeMessage.from}</div>
                    <div className="wmail-reader-role">{activeMessage.role}</div>
                  </div>
                  <div className="wmail-reader-right">
                    <span className="wmail-reader-date">{activeMessage.date}</span>
                    <button
                      type="button"
                      className="wmail-cmd-btn"
                      onClick={() => openCompose(`Re: ${activeMessage.subject}`)}
                    >
                      <Reply size={14} />
                      <span>{t('Balas', 'Reply')}</span>
                    </button>
                  </div>
                </div>
              </header>

              <div className="wmail-reader-body selectable">{activeMessage.body}</div>

              <div className="wmail-reader-footer">
                <button
                  type="button"
                  className="wmail-primary-cmd"
                  onClick={() => openCompose(`Re: ${activeMessage.subject}`)}
                >
                  <Reply size={14} />
                  <span>{t('Balas / Hubungi Agung Krisna', 'Reply / Contact Agung Krisna')}</span>
                </button>
              </div>
            </article>
          ) : (
            <div className="wmail-empty">
              <MailIcon size={28} opacity={0.3} />
              <span>{t('Pilih pesan untuk dibaca.', 'Select a message to read.')}</span>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
