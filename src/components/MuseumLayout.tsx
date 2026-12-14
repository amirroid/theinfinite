import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Globe, X } from 'lucide-react';
import { AmbientSoundToggle } from './AmbientSoundToggle';
import { useLanguage } from '../i18n/LanguageContext';

export const PHENOMENA_SUBMENU = [
  {
    to: '/quantum',
    en: 'Quantum',
    fa: 'کوانتوم',
    subEn: 'Planck, Bohr & Heisenberg uncertainty',
    subFa: 'کوانتوم پلانک، بور و اصل عدم قطعیت هایزنبرگ',
  },
  {
    to: '/waves',
    en: 'Waves',
    fa: 'امواج و صدا',
    subEn: 'Frequency generator, FFT & 3D resonance',
    subFa: 'مولد فرکانس، طیف صوتی و تشدید سه‌بعدی کلادنی',
  },
  {
    to: '/electric-age',
    en: 'Electric Age',
    fa: 'عصر الکتریسیته',
    subEn: 'Tesla coil, fractal lightning & Maxwell fields',
    subFa: 'کویل تسلا، آذرخش سه‌بعدی و معادلات ماکسول',
  },
];

export const ALL_EXHIBITS = [
  {
    num: '01',
    to: '/',
    en: 'Discover',
    fa: 'سفر آغازین',
    subEn: '11-Era Scroll-Driven 3D Physics Timeline',
    subFa: 'تایم‌لاین سه‌بعدی ۱۱ دوره‌ای تاریخ فیزیک',
  },
  {
    num: '02',
    to: '/universe',
    en: 'The Universe',
    fa: 'کیهان‌شناسی',
    subEn: 'Cosmic Microwave Background, Stars & Black Holes',
    subFa: 'تابش زمینه کیهانی، ستارگان و سیاه‌چاله‌ها',
  },
  {
    num: '03',
    to: '/great-minds',
    en: 'Architects of Physics',
    fa: 'معماران فیزیک و دانشمندان',
    subEn: 'Einstein (Centerpiece), Newton, Curie, Heisenberg & Pioneers',
    subFa: 'اینشتین (محور اصلی)، نیوتن، کوری، هایزنبرگ و پیشگامان',
  },
  {
    num: '04',
    to: '/quantum',
    en: 'The Quantum World',
    fa: 'جهان کوانتومی',
    subEn: 'Wave-Particle Duality & Fourier Uncertainty',
    subFa: 'دوگانگی موج–ذره و عدم قطعیت فوریه',
  },
  {
    num: '05',
    to: '/waves',
    en: 'Waves & Sound',
    fa: 'امواج، نوسان و صدا',
    subEn: 'Frequency Generator, Audio Preview & Chladni Modes',
    subFa: 'مولد فرکانس، پیش‌نمایش صوتی زنده و امواج سه‌بعدی',
  },
  {
    num: '06',
    to: '/electric-age',
    en: 'The Electric Age',
    fa: 'عصر الکتریسیته',
    subEn: 'Nikola Tesla, Fractal Lightning & Six Field Labs',
    subFa: 'نیکولا تسلا، آذرخش فرکتال و آزمایشگاه الکترومغناطیس',
  },
  {
    num: '07',
    to: '/timeline',
    en: 'Chronicle 1687–2022',
    fa: 'گاه‌شمار اکتشافات',
    subEn: 'Archival Plates from Principia to JWST',
    subFa: 'از پرینکیپیای نیوتن تا تلسکوپ جیمز وب',
  },
  {
    num: '08',
    to: '/lab',
    en: 'Science Lab',
    fa: 'آزمایشگاه علمی',
    subEn: 'Six Quantitative Physics Apparatuses',
    subFa: 'شش ابزار شبیه‌سازی کمی قوانین فیزیک',
  },
];

export const MuseumLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [indexOpen, setIndexOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();

  const isElectric = location.pathname.startsWith('/electric-age');
  const isHome = location.pathname === '/';
  const isPhenomenaActive = ['/quantum', '/waves', '/electric-age'].some((p) =>
    location.pathname.startsWith(p)
  );

  useEffect(() => {
    setIndexOpen(false);
    setSubmenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Keep custom filled-track CSS variable (--slider-pct) in sync across all instrument sliders
  useEffect(() => {
    const updateOne = (el: HTMLInputElement) => {
      const min = parseFloat(el.min || '0');
      const max = parseFloat(el.max || '100');
      const val = parseFloat(el.value || '0');
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      el.style.setProperty('--slider-pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
    };

    const syncAll = () => {
      document
        .querySelectorAll<HTMLInputElement>('input[type="range"].instrument-slider')
        .forEach(updateOne);
    };

    const onInput = (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (target?.matches?.('input[type="range"].instrument-slider')) {
        updateOne(target);
      }
    };

    const onClick = () => {
      requestAnimationFrame(syncAll);
    };

    syncAll();
    const rafId = requestAnimationFrame(syncAll);
    document.addEventListener('input', onInput, { passive: true });
    document.addEventListener('change', onInput, { passive: true });
    document.addEventListener('click', onClick, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('input', onInput);
      document.removeEventListener('change', onInput);
      document.removeEventListener('click', onClick);
    };
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIndexOpen(false);
        setSubmenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openSubmenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!submenuOpen) {
      hoverOpenedAtRef.current = Date.now();
    }
    setSubmenuOpen(true);
  };

  const scheduleCloseSubmenu = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setSubmenuOpen(false);
    }, 180);
  };

  const navLinkStyle = (active: boolean): React.CSSProperties => ({
    fontFamily: 'var(--font-sans)',
    fontSize: '0.8rem',
    fontWeight: 400,
    letterSpacing: lang === 'fa' ? '0' : '0.06em',
    color: active ? 'var(--accent-gold)' : 'rgba(244, 239, 230, 0.8)',
    borderBottom: active ? '1px solid var(--accent-gold)' : '1px solid transparent',
    paddingBottom: '3px',
    whiteSpace: 'nowrap',
    transition: 'color 0.3s var(--ease-cinema), border-color 0.3s var(--ease-cinema)',
  });

  return (
    <div
      className={isElectric ? 'electric-world' : undefined}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      <a href="#main-content" className="skip-link">
        {t('Skip to exhibit content', 'پرش به محتوای نمایشگاه')}
      </a>

      {/* Minimal Transparent-to-Obsidian Floating Header */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--nav-height)',
          zIndex: 60,
          background: scrolled || !isHome ? 'rgba(5, 6, 8, 0.82)' : 'transparent',
          backdropFilter: scrolled || !isHome ? 'blur(14px)' : 'none',
          borderBottom: `1px solid ${scrolled || !isHome ? 'var(--border-hairline)' : 'transparent'}`,
          transition: 'background-color 0.45s var(--ease-cinema), border-color 0.45s var(--ease-cinema)',
        }}
      >
        <div
          className="museum-container"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              flexShrink: 0,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9.2" stroke="#d4a96a" strokeWidth="1" />
              <ellipse
                cx="12"
                cy="12"
                rx="9.2"
                ry="3.4"
                transform="rotate(-24 12 12)"
                stroke="#f4efe6"
                strokeOpacity="0.6"
                strokeWidth="0.9"
              />
              <circle cx="12" cy="12" r="1.4" fill="#d4a96a" />
            </svg>
            <span
              className="font-display"
              style={{
                fontSize: '1.22rem',
                letterSpacing: lang === 'fa' ? '0.02em' : '0.2em',
                textTransform: 'uppercase',
                color: 'var(--ink-ivory)',
                lineHeight: 1,
              }}
            >
              {t('THE INFINITE', 'بی‌نهایت')}
            </span>
          </Link>

          <nav
            aria-label="Primary Museum Galleries"
            className="desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2.2rem',
            }}
          >
            <NavLink to="/universe" style={({ isActive }) => navLinkStyle(isActive)}>
              {t('Universe', 'کیهان')}
            </NavLink>

            {/* Submenu for Quantum, Waves, and Electric Age */}
            <div
              style={{ position: 'relative' }}
              onMouseEnter={openSubmenu}
              onMouseLeave={scheduleCloseSubmenu}
            >
              <button
                type="button"
                aria-expanded={submenuOpen}
                aria-haspopup="menu"
                onClick={() => {
                  if (submenuOpen && Date.now() - hoverOpenedAtRef.current < 400) {
                    return;
                  }
                  setSubmenuOpen((v) => !v);
                }}
                style={{
                  ...navLinkStyle(isPhenomenaActive || submenuOpen),
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <span>{t('Phenomena', 'پدیده‌ها')}</span>
                <ChevronDown
                  size={13}
                  style={{
                    transform: submenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                  }}
                />
              </button>

              {submenuOpen && (
                <div role="menu" className="nav-submenu-panel">
                  {PHENOMENA_SUBMENU.map((sub) => {
                    const active = location.pathname === sub.to;
                    return (
                      <Link
                        key={sub.to}
                        role="menuitem"
                        to={sub.to}
                        onClick={() => setSubmenuOpen(false)}
                        style={{
                          display: 'block',
                          padding: '0.75rem 1.15rem',
                          borderBottom: '1px solid rgba(244, 239, 230, 0.05)',
                          background: active ? 'rgba(212, 169, 106, 0.08)' : 'transparent',
                          transition: 'background-color 0.2s ease',
                        }}
                      >
                        <div
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '1.15rem',
                            color: active ? 'var(--accent-gold)' : 'var(--ink-ivory)',
                            lineHeight: 1.2,
                          }}
                        >
                          {t(sub.en, sub.fa)}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--ink-silver)', marginTop: '0.15rem' }}>
                          {t(sub.subEn, sub.subFa)}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <NavLink to="/great-minds" style={({ isActive }) => navLinkStyle(isActive)}>
              {t('Scientists', 'دانشمندان')}
            </NavLink>

            <NavLink to="/timeline" style={({ isActive }) => navLinkStyle(isActive)}>
              {t('Chronicle', 'گاه‌شمار')}
            </NavLink>

            <NavLink to="/lab" style={({ isActive }) => navLinkStyle(isActive)}>
              {t('Science Lab', 'آزمایشگاه')}
            </NavLink>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AmbientSoundToggle />
            <button
              type="button"
              onClick={() => setIndexOpen((v) => !v)}
              aria-expanded={indexOpen}
              aria-label={indexOpen ? 'Close museum index' : 'Open museum index'}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.66rem',
                letterSpacing: lang === 'fa' ? '0' : '0.18em',
                textTransform: 'uppercase',
                color: indexOpen ? 'var(--accent-gold)' : 'var(--ink-ivory)',
                border: '1px solid var(--border-strong)',
                padding: '0.42rem 0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                transition: 'border-color 0.3s ease, color 0.3s ease',
              }}
            >
              <span>{indexOpen ? t('Close', 'بستن') : t('Index', 'فهرست')}</span>
              {indexOpen && <X size={13} />}
            </button>
          </div>
        </div>
      </header>

      {/* Architectural Full-Screen Exhibition Index Overlay */}
      {indexOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Museum Exhibition Index"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            background: 'rgba(5, 6, 8, 0.96)',
            backdropFilter: 'blur(18px)',
            paddingTop: 'calc(var(--nav-height) + 2.5rem)',
            paddingBottom: '3rem',
            overflowY: 'auto',
            animation: 'pageFadeIn 0.35s var(--ease-cinema) both',
          }}
        >
          <div className="museum-container">
            <div className="eyebrow" style={{ marginBottom: '1.75rem' }}>
              {t('Museum Exhibition Index · Eight Galleries', 'فهرست تالارهای موزه · هشت بخش')}
            </div>

            <div style={{ borderTop: '1px solid var(--border-hairline)' }}>
              {ALL_EXHIBITS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setIndexOpen(false)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '48px 1fr auto',
                      alignItems: 'baseline',
                      gap: '1.25rem',
                      padding: '1.15rem 0',
                      borderBottom: '1px solid var(--border-hairline)',
                      color: active ? 'var(--accent-gold)' : 'var(--ink-ivory)',
                      transition: 'padding-left 0.35s var(--ease-cinema), color 0.3s ease',
                    }}
                  >
                    <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-gold)' }}>
                      {item.num}
                    </span>
                    <div>
                      <span
                        className="font-display"
                        style={{ fontSize: 'clamp(1.45rem, 2.7vw, 2.2rem)', display: 'block', lineHeight: 1.15 }}
                      >
                        {t(item.en, item.fa)}
                      </span>
                      <span style={{ fontSize: '0.84rem', color: 'var(--ink-silver)' }}>
                        {t(item.subEn, item.subFa)}
                      </span>
                    </div>
                    <ArrowUpRight size={17} style={{ color: 'var(--ink-silver)' }} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main
        id="main-content"
        key={location.pathname}
        className="page-transition-enter"
        style={{ flex: 1, paddingTop: isHome ? 0 : 'var(--nav-height)' }}
      >
        {children}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-hairline)',
          background: '#040507',
          padding: '4.5rem 0 3rem',
          marginTop: '5rem',
        }}
      >
        <div className="museum-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '3rem',
              marginBottom: '3.5rem',
            }}
          >
            <div>
              <div
                className="font-display"
                style={{
                  fontSize: '1.45rem',
                  letterSpacing: lang === 'fa' ? '0.02em' : '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-ivory)',
                  marginBottom: '0.85rem',
                }}
              >
                {t('THE INFINITE', 'بی‌نهایت')}
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-silver)', lineHeight: 1.75, margin: 0 }}>
                {t(
                  'An independent archive of astrophysics, mathematical laws, and the instruments through which humanity measured the cosmos.',
                  'آرشیوی مستقل درباره اخترفیزیک، قوانین ریاضی طبیعت و ابزارهایی که انسان با آن‌ها کیهان را اندازه گرفت.'
                )}
              </p>
            </div>

            <div>
              <div
                className="font-mono"
                style={{
                  fontSize: '0.64rem',
                  letterSpacing: lang === 'fa' ? '0' : '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.9rem',
                }}
              >
                {t('Galleries', 'تالارها')}
              </div>
              <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.86rem', color: 'var(--ink-parchment)' }}>
                {ALL_EXHIBITS.map((item) => (
                  <Link key={item.to} to={item.to} style={{ opacity: 0.82 }}>
                    {item.num} · {t(item.en, item.fa)}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div
                className="font-mono"
                style={{
                  fontSize: '0.64rem',
                  letterSpacing: lang === 'fa' ? '0' : '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-gold)',
                  marginBottom: '0.9rem',
                }}
              >
                {t('Archival & Scientific Sources', 'منابع علمی و آرشیوی')}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-silver)', lineHeight: 1.72, margin: 0 }}>
                {t(
                  'Plates and measurements curated from NASA, ESA, CSA, STScI, the Event Horizon Telescope, LIGO, the Nobel Archives, ETH-Bibliothek Zürich, and the Einstein Papers Project.',
                  'تصاویر و داده‌های علمی برگرفته از آرشیوهای NASA، ESA، STScI، تلسکوپ افق رویداد (EHT)، رصدخانه LIGO، بنیاد نوبل و بایگانی دانشگاه ETH زوریخ.'
                )}
              </p>
            </div>
          </div>

          <hr className="hairline-divider" />

          {/* Bottom Bar + Prominent Footer Language Switcher */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              paddingTop: '1.5rem',
            }}
          >
            <div
              className="font-mono"
              style={{
                fontSize: '0.64rem',
                color: 'var(--ink-muted)',
                letterSpacing: lang === 'fa' ? '0' : '0.1em',
              }}
            >
              {t(
                'CODATA PHYSICAL CONSTANTS · ILLUSTRATIVE MODELS EXPLICITLY LABELED',
                'ثابت‌های فیزیکی CODATA · مدل‌های آموزشی با مرزبندی دقیق علمی'
              )}
            </div>

            <div
              role="group"
              aria-label="Language Switcher"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                border: '1px solid var(--border-strong)',
                padding: '0.3rem',
              }}
            >
              <span
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.64rem',
                  color: 'var(--ink-silver)',
                  padding: '0 0.45rem',
                }}
              >
                <Globe size={12} />
                <span>{t('Language', 'زبان')}</span>
              </span>
              <button
                type="button"
                onClick={() => setLang('en')}
                className="font-mono"
                aria-pressed={lang === 'en'}
                style={{
                  fontSize: '0.66rem',
                  padding: '0.3rem 0.65rem',
                  background: lang === 'en' ? 'rgba(212, 169, 106, 0.18)' : 'transparent',
                  color: lang === 'en' ? 'var(--accent-gold)' : 'var(--ink-silver)',
                  border: `1px solid ${lang === 'en' ? 'var(--border-gold)' : 'transparent'}`,
                }}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('fa')}
                style={{
                  fontFamily: 'Vazirmatn, sans-serif',
                  fontSize: '0.72rem',
                  padding: '0.26rem 0.7rem',
                  background: lang === 'fa' ? 'rgba(212, 169, 106, 0.18)' : 'transparent',
                  color: lang === 'fa' ? 'var(--accent-gold)' : 'var(--ink-silver)',
                  border: `1px solid ${lang === 'fa' ? 'var(--border-gold)' : 'transparent'}`,
                }}
              >
                فارسی
              </button>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 960px) {
          .desktop-nav {
            display: none !important;
          }
        }
        @media (max-width: 520px) {
          .sound-label {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
