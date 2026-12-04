import React, { useState, useMemo } from 'react';
import {
  Inbox,
  Send,
  PenSquare,
  Copy,
  Check,
  ExternalLink,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail as MailIcon
} from 'lucide-react';
import { INITIAL_USER } from '../../data/fileSystem';
import { useLanguage } from '../../context/LanguageContext';
import { playClickSound, playHackerSuccessSound } from '../../utils/sound';
import './MailApp.css';

const getInboxMessages = (lang) => [
  {
    id: 'msg-availability',
    from: 'Agung Krisna',
    fromEmail: INITIAL_USER.email,
    subject: lang === 'en'
      ? 'Open to Work: Full-Time, Remote & Freelance Availability'
      : 'Ketersediaan Kerja: Full-Time, Remote & Freelance',
    preview: lang === 'en'
      ? 'Available for Full-Stack Web & Mobile Developer roles (Flutter, React, Laravel)...'
      : 'Tersedia untuk posisi Full-Stack Web & Mobile Developer (Flutter, React, Laravel)...',
    date: lang === 'en' ? 'Pinned' : 'Disematkan',
    body: lang === 'en'
      ? `Hello,\n\nThank you for visiting my Windows 11 interactive portfolio.\n\nI am currently open to:\n- Full-Time Roles (Remote, Hybrid, or Onsite in Bali / Indonesia)\n- Freelance & Contract Projects (Mobile Apps, Web Platforms, AI Integration)\n- Technical Collaboration & Product Prototyping\n\nCore Stack:\n- Mobile: Flutter, Dart, Native Sensors & Camera APIs\n- Web: React, Next.js, Laravel, FastAPI, Tailwind CSS\n- Security & Systems: Clean Architecture, REST APIs, Cybersecurity fundamentals\n\nTimezone: WITA (UTC+8) — Typical response time under 24 hours.\nClick "Compose" to send a direct message to my inbox.`
      : `Halo,\n\nTerima kasih sudah mengunjungi portofolio interaktif Windows 11 saya.\n\nSaat ini saya terbuka untuk:\n- Posisi Full-Time (Remote, Hybrid, atau Onsite di Bali / Indonesia)\n- Proyek Freelance & Kontrak (Aplikasi Mobile, Web Full-Stack, Integrasi AI)\n- Kolaborasi Teknis & Pengembangan MVP\n\nKeahlian Utama:\n- Mobile: Flutter, Dart, Sensor Perangkat & Camera API\n- Web: React, Next.js, Laravel, FastAPI, Tailwind CSS\n- Keamanan & Sistem: Clean Architecture, REST API, dasar Cybersecurity\n\nZona Waktu: WITA (UTC+8) — Rata-rata balasan di bawah 24 jam.\nKlik "Tulis Pesan" untuk langsung mengirim email ke kotak masuk saya.`
  },
  {
    id: 'msg-process',
    from: 'Agung Krisna',
    fromEmail: INITIAL_USER.email,
    subject: lang === 'en'
      ? 'How I Build Products (Engineering Standards)'
      : 'Cara Kerja & Standar Pengembangan Proyek',
    preview: lang === 'en'
      ? 'From requirement scoping and architecture to responsive UI and deployment...'
      : 'Mulai dari perancangan arsitektur, antarmuka responsif, hingga rilis produksi...',
    date: lang === 'en' ? 'Guide' : 'Panduan',
    body: lang === 'en'
      ? `How I approach software engineering:\n\n1. Clarity First\n   Define the core user problem, data model, and edge cases before writing UI.\n\n2. Maintainable Architecture\n   Separate business logic from presentation, keep dependencies lean, and optimize bundle size.\n\n3. Performance & Security\n   Lazy-loaded routes, responsive layouts across desktop and mobile, and secure input/API handling.\n\nYou can inspect real code samples and architectural decisions directly in the "VS Code" app on the Desktop.`
      : `Pendekatan saya dalam membangun aplikasi:\n\n1. Fokus pada Masalah Utama\n   Memastikan alur pengguna, struktur data, dan edge case jelas sebelum menulis kode UI.\n\n2. Arsitektur Rapi & Ringan\n   Memisahkan logika bisnis dari tampilan, menghindari library berat yang tidak perlu, dan menjaga ukuran bundle tetap kecil.\n\n3. Performa & Keamanan\n   Lazy-loading modul, tampilan responsif di desktop maupun mobile, serta validasi input dan API yang aman.\n\nAnda dapat melihat contoh kode asli dan catatan arsitektur proyek langsung melalui aplikasi "VS Code" di Desktop.`
  },
  {
    id: 'msg-tour',
    from: 'Agung Krisna',
    fromEmail: INITIAL_USER.email,
    subject: lang === 'en'
      ? 'Quick Guide: Useful Apps Inside This Portfolio'
      : 'Panduan Singkat: Aplikasi Berguna di Portofolio Ini',
    preview: lang === 'en'
      ? 'Explore Recruiter Hub, VS Code Explorer, DevToys utilities, and interactive games...'
      : 'Jelajahi CV & Recruiter Hub, VS Code Explorer, utilitas DevToys, dan game interaktif...',
    date: lang === 'en' ? 'Info' : 'Info',
    body: lang === 'en'
      ? `Quick map of what you can try here:\n\n- Curriculum Vitae (Recruiter Hub): Filter projects by tech stack, switch ID/EN, and export CV.\n- VS Code: Inspect architecture & code snippets from Tatagih, SIGAP, and this OS, plus a live HTML/CSS playground.\n- DevToys: Real client-side developer tools (JSON Formatter, JWT/Base64, Color Contrast, Password/UUID, Regex).\n- Code Breaker, Solitaire & Chess: Win any game to unlock a downloadable achievement certificate (PNG).\n- Language Toggle: Switch IND / ENG anytime from the bottom-right taskbar.`
      : `Peta singkat aplikasi yang bisa Anda coba di sini:\n\n- Curriculum Vitae (Recruiter Hub): Filter proyek berdasarkan tech stack, ganti bahasa ID/EN, dan cetak/unduh CV.\n- VS Code: Lihat cuplikan kode dan catatan arsitektur dari Tatagih, SIGAP, dan OS ini, ditambah live playground HTML/CSS.\n- DevToys: Alat bantu developer 100% client-side (JSON Formatter, JWT/Base64, Color Contrast, Password/UUID, Regex).\n- Code Breaker, Solitaire & Catur: Menangkan salah satu game untuk mendapatkan sertifikat pencapaian yang bisa diunduh (PNG).\n- Ganti Bahasa: Klik tombol IND / ENG di taskbar kanan bawah kapan saja.`
  }
];

const getTemplates = (lang) => [
  {
    id: 'fulltime',
    label: lang === 'en' ? 'Full-Time Role' : 'Tawaran Full-Time',
    subject: lang === 'en'
      ? 'Interview Invitation — Full-Stack / Mobile Developer'
      : 'Undangan Diskusi — Posisi Full-Stack / Mobile Developer',
    body: lang === 'en'
      ? 'Hi Agung,\n\nWe reviewed your portfolio and would like to discuss a developer opportunity on our team.\n\nRole / Company:\nWork Model (Remote / Hybrid / Onsite):\nPreferred Schedule:'
      : 'Halo Agung,\n\nKami sudah melihat portofolio Anda dan tertarik berdiskusi mengenai posisi developer di tim kami.\n\nPosisi / Perusahaan:\nSistem Kerja (Remote / Hybrid / Onsite):\nJadwal Diskusi:'
  },
  {
    id: 'freelance',
    label: lang === 'en' ? 'Freelance Project' : 'Proyek Freelance',
    subject: lang === 'en'
      ? 'Project Inquiry — Web / Mobile App Development'
      : 'Diskusi Proyek — Pembuatan Aplikasi Web / Mobile',
    body: lang === 'en'
      ? 'Hi Agung,\n\nI would like to discuss building a project with you.\n\nProject Overview:\nTarget Platform (Web / Android / iOS):\nEstimated Timeline:'
      : 'Halo Agung,\n\nSaya ingin berdiskusi untuk pembuatan proyek aplikasi.\n\nGambaran Proyek:\nPlatform (Web / Android / iOS):\nPerkiraan Timeline:'
  },
  {
    id: 'collab',
    label: lang === 'en' ? 'Collaboration' : 'Kolaborasi',
    subject: lang === 'en'
      ? 'Collaboration Opportunity'
      : 'Ajakan Kolaborasi Teknis',
    body: lang === 'en'
      ? 'Hi Agung,\n\nI loved exploring your Windows 11 portfolio and would love to connect or collaborate on:'
      : 'Halo Agung,\n\nSaya tertarik dengan karya Anda di portofolio Windows 11 ini dan ingin berdiskusi / berkolaborasi mengenai:'
  }
];

export const MailApp = ({ onLaunchApp, initialTemplate = null }) => {
  const { lang, t } = useLanguage();
  const inboxMessages = useMemo(() => getInboxMessages(lang), [lang]);
  const templates = useMemo(() => getTemplates(lang), [lang]);

  const [folder, setFolder] = useState('inbox'); // 'inbox' | 'sent'
  const [selectedId, setSelectedId] = useState('msg-availability');
  const [isComposing, setIsComposing] = useState(Boolean(initialTemplate));
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(initialTemplate));
  const [copiedEmail, setCopiedEmail] = useState(false);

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

  const list = folder === 'inbox' ? inboxMessages : sentMessages;
  const activeMessage = list.find((m) => m.id === selectedId) || list[0] || null;

  const applyTemplate = (tpl) => {
    playClickSound();
    setSubject(tpl.subject);
    setMessageBody(tpl.body);
    setSendState('idle');
    setSendNotice('');
  };

  const handleCopyEmail = () => {
    playClickSound();
    navigator.clipboard?.writeText(INITIAL_USER.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleOpenCompose = () => {
    playClickSound();
    setIsComposing(true);
    setMobileDetailOpen(true);
    setSendState('idle');
    setSendNotice('');
  };

  const handleSelectMessage = (id) => {
    playClickSound();
    setSelectedId(id);
    setIsComposing(false);
    setMobileDetailOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || !messageBody.trim()) {
      setSendState('error');
      setSendNotice(t('Mohon lengkapi seluruh kolom sebelum mengirim.', 'Please fill in all fields before sending.'));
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

    const newSentRecord = {
      id: `sent-${Date.now()}`,
      from: `${senderName.trim()} (${senderEmail.trim()})`,
      fromEmail: senderEmail.trim(),
      to: INITIAL_USER.email,
      subject: subject.trim(),
      preview: messageBody.trim().slice(0, 90),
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

      if (!res.ok) throw new Error('Network error');

      const updatedSent = [newSentRecord, ...sentMessages].slice(0, 20);
      setSentMessages(updatedSent);
      try {
        localStorage.setItem('ak_mail_sent_v1', JSON.stringify(updatedSent));
      } catch {}

      playHackerSuccessSound();
      setSendState('sent');
      setSendNotice(t(
        'Pesan berhasil dikirim ke kotak masuk Agung Krisna.',
        'Message sent successfully to Agung Krisna\'s inbox.'
      ));
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessageBody('');
    } catch {
      setSendState('error');
      setSendNotice(t(
        'Pengiriman langsung gagal (mungkin offline atau diblokir). Gunakan tombol Buka Aplikasi Email atau WhatsApp di bawah.',
        'Direct delivery failed (possibly offline or blocked). Use Open Email Client or WhatsApp below.'
      ));
    }
  };

  const mailtoHref = `mailto:${INITIAL_USER.email}?subject=${encodeURIComponent(subject || 'Diskusi Portofolio')}&body=${encodeURIComponent(
    `${messageBody}\n\n--\n${senderName} (${senderEmail})`
  )}`;

  return (
    <div className={`mail-app ${mobileDetailOpen ? 'is-mobile-detail' : ''}`}>
      {/* Left Folders Sidebar */}
      <aside className="mail-sidebar">
        <button type="button" className="mail-compose-btn" onClick={handleOpenCompose}>
          <PenSquare size={15} />
          <span>{t('Tulis Pesan', 'New Mail')}</span>
        </button>

        <nav className="mail-nav" aria-label="Mail folders">
          <button
            type="button"
            className={`mail-nav-item ${folder === 'inbox' && !isComposing ? 'is-active' : ''}`}
            onClick={() => {
              playClickSound();
              setFolder('inbox');
              setIsComposing(false);
              setSelectedId(inboxMessages[0]?.id || null);
              setMobileDetailOpen(false);
            }}
          >
            <Inbox size={15} />
            <span className="mail-nav-label">{t('Kotak Masuk', 'Inbox')}</span>
            <span className="mail-nav-count">{inboxMessages.length}</span>
          </button>

          <button
            type="button"
            className={`mail-nav-item ${folder === 'sent' && !isComposing ? 'is-active' : ''}`}
            onClick={() => {
              playClickSound();
              setFolder('sent');
              setIsComposing(false);
              setSelectedId(sentMessages[0]?.id || null);
              setMobileDetailOpen(false);
            }}
          >
            <Send size={15} />
            <span className="mail-nav-label">{t('Terkirim', 'Sent')}</span>
            {sentMessages.length > 0 && <span className="mail-nav-count">{sentMessages.length}</span>}
          </button>
        </nav>

        <div className="mail-account-card">
          <div className="mail-account-label">{t('Tujuan Kontak', 'Direct Contact')}</div>
          <div className="mail-account-email" title={INITIAL_USER.email}>{INITIAL_USER.email}</div>
          <button type="button" className="mail-copy-btn" onClick={handleCopyEmail}>
            {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedEmail ? t('Tersalin', 'Copied') : t('Salin Email', 'Copy Email')}</span>
          </button>
        </div>
      </aside>

      {/* Middle Message List */}
      <section className="mail-list-pane" aria-label="Message list">
        <div className="mail-pane-header">
          <span className="mail-pane-title">
            {folder === 'inbox' ? t('Kotak Masuk', 'Inbox') : t('Terkirim', 'Sent')}
          </span>
          <span className="mail-pane-count">{list.length}</span>
        </div>

        <div className="mail-list-scroll">
          {list.length === 0 ? (
            <div className="mail-empty-list">
              <MailIcon size={24} opacity={0.4} />
              <span>{t('Belum ada pesan terkirim.', 'No sent messages yet.')}</span>
            </div>
          ) : (
            list.map((msg) => (
              <button
                key={msg.id}
                type="button"
                className={`mail-list-item ${!isComposing && activeMessage?.id === msg.id ? 'is-selected' : ''}`}
                onClick={() => handleSelectMessage(msg.id)}
              >
                <div className="mail-item-top">
                  <span className="mail-item-from">{msg.from}</span>
                  <span className="mail-item-date">{msg.date}</span>
                </div>
                <div className="mail-item-subject">{msg.subject}</div>
                <div className="mail-item-preview">{msg.preview}</div>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Right Reading / Compose Pane */}
      <main className="mail-detail-pane">
        <div className="mail-mobile-backbar">
          <button
            type="button"
            className="mail-back-btn"
            onClick={() => { playClickSound(); setMobileDetailOpen(false); }}
          >
            <ArrowLeft size={14} />
            <span>{t('Kembali ke Daftar', 'Back to List')}</span>
          </button>
        </div>

        {isComposing ? (
          <div className="mail-compose-view">
            <div className="mail-compose-head">
              <h2>{t('Kirim Pesan ke Agung Krisna', 'Send Message to Agung Krisna')}</h2>
              <p>
                {t(
                  'Pilih template cepat atau tulis pesan langsung. Pesan akan diteruskan ke email pribadi Agung.',
                  'Pick a quick template or write directly. Messages are delivered to Agung\'s personal inbox.'
                )}
              </p>
            </div>

            <div className="mail-templates-row">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="mail-tpl-chip"
                  onClick={() => applyTemplate(tpl)}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <form className="mail-form" onSubmit={handleSubmit}>
              <div className="mail-form-row">
                <label className="mail-field">
                  <span>{t('Nama Anda', 'Your Name')}</span>
                  <input
                    type="text"
                    className="selectable"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={t('Contoh: Budi (HR Tech)', 'e.g. Alex (Tech Recruiter)')}
                    required
                  />
                </label>

                <label className="mail-field">
                  <span>{t('Email Anda', 'Your Email')}</span>
                  <input
                    type="email"
                    className="selectable"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                  />
                </label>
              </div>

              <label className="mail-field">
                <span>{t('Subjek', 'Subject')}</span>
                <input
                  type="text"
                  className="selectable"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t('Topik pesan...', 'Message subject...')}
                  required
                />
              </label>

              <label className="mail-field mail-field-grow">
                <span>{t('Pesan', 'Message')}</span>
                <textarea
                  className="selectable"
                  rows={6}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder={t('Tulis detail kebutuhan, tawaran kerja, atau jadwal diskusi...', 'Write project details, role info, or preferred schedule...')}
                  required
                />
              </label>

              {sendNotice && (
                <div className={`mail-notice is-${sendState}`} role="status">
                  {sendState === 'sent' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <span>{sendNotice}</span>
                </div>
              )}

              <div className="mail-form-footer">
                <div className="mail-fallbacks">
                  <a href={mailtoHref} className="mail-secondary-btn">
                    <ExternalLink size={13} />
                    <span>{t('Buka App Email', 'Email Client')}</span>
                  </a>
                  {onLaunchApp && (
                    <button
                      type="button"
                      className="mail-secondary-btn"
                      onClick={() => { playClickSound(); onLaunchApp('whatsapp'); }}
                    >
                      <MessageSquare size={13} />
                      <span>WhatsApp</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="mail-submit-btn"
                  disabled={sendState === 'sending'}
                >
                  {sendState === 'sending' ? <Loader2 size={14} className="mail-spin" /> : <Send size={14} />}
                  <span>{sendState === 'sending' ? t('Mengirim...', 'Sending...') : t('Kirim Email', 'Send Email')}</span>
                </button>
              </div>
            </form>
          </div>
        ) : activeMessage ? (
          <article className="mail-read-view">
            <header className="mail-read-header">
              <h2 className="mail-read-subject">{activeMessage.subject}</h2>
              <div className="mail-read-meta">
                <div className="mail-avatar-badge">AK</div>
                <div>
                  <div className="mail-read-from">{activeMessage.from}</div>
                  <div className="mail-read-email">{activeMessage.fromEmail}</div>
                </div>
                <span className="mail-read-date">{activeMessage.date}</span>
              </div>
            </header>

            <div className="mail-read-body selectable">{activeMessage.body}</div>

            <footer className="mail-read-actions">
              <button type="button" className="mail-submit-btn" onClick={handleOpenCompose}>
                <PenSquare size={14} />
                <span>{t('Balas / Tulis Pesan', 'Reply / Compose')}</span>
              </button>
              {onLaunchApp && (
                <>
                  <button
                    type="button"
                    className="mail-secondary-btn"
                    onClick={() => { playClickSound(); onLaunchApp('vscode'); }}
                  >
                    <span>{t('Buka VS Code', 'Open VS Code')}</span>
                  </button>
                  <button
                    type="button"
                    className="mail-secondary-btn"
                    onClick={() => { playClickSound(); onLaunchApp('recruiter'); }}
                  >
                    <span>{t('Lihat CV', 'View CV')}</span>
                  </button>
                </>
              )}
            </footer>
          </article>
        ) : (
          <div className="mail-empty-detail">
            <MailIcon size={30} opacity={0.35} />
            <p>{t('Pilih pesan untuk dibaca atau klik Tulis Pesan.', 'Select a message to read or click New Mail.')}</p>
          </div>
        )}
      </main>
    </div>
  );
};
