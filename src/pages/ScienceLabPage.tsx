import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowRight, ArrowUp, Compass, Focus, Layers } from 'lucide-react';
import { RelativityExplorer } from '../components/simulations/RelativityExplorer';
import { EinsteinFieldExplorer } from '../components/simulations/EinsteinFieldExplorer';
import { BlackHoleExplorer } from '../components/simulations/BlackHoleExplorer';
import { CosmicScaleExplorer } from '../components/simulations/CosmicScaleExplorer';
import { ElectricAgeLab } from '../components/simulations/ElectricAgeLab';
import { OrbitSimulator } from '../components/simulations/OrbitSimulator';
import { FrequencyGeneratorLab } from '../components/simulations/FrequencyGeneratorLab';
import { KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { EpistemicBadge, EpistemicStatus } from '../components/EpistemicBadge';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

type ChamberId = 'relativity' | 'gravity' | 'blackhole' | 'scale' | 'em' | 'orbit' | 'audio';
type LabInstrument = 'all' | ChamberId;

interface ChamberSpec {
  id: ChamberId;
  code: string;
  num: string;
  en: string;
  fa: string;
  domainEn: string;
  domainFa: string;
  modelEn: string;
  modelFa: string;
  status: EpistemicStatus;
  render: () => React.ReactNode;
}

const CHAMBERS: ChamberSpec[] = [
  {
    id: 'relativity',
    code: 'SR-01',
    num: '01',
    en: 'Relativity Explorer',
    fa: 'نسبیت خاص',
    domainEn: 'Special Relativity · 1905',
    domainFa: 'نسبیت خاص · ۱۹۰۵',
    modelEn: 'Exact Lorentz Kinematics · Light Clock & Minkowski Cone',
    modelFa: 'سینماتیک دقیق لورنتس · ساعت نوری و مخروط مینکوفسکی',
    status: 'established',
    render: () => <RelativityExplorer />,
  },
  {
    id: 'gravity',
    code: 'GR-02',
    num: '02',
    en: 'Gravity & Spacetime',
    fa: 'نسبیت عام',
    domainEn: 'General Relativity · 1915',
    domainFa: 'نسبیت عام · ۱۹۱۵',
    modelEn: 'Einstein Field Tensor · Null Geodesic Deflection',
    modelFa: 'تانسور میدان اینشتین · خمیدگی ژئودزیک‌های نوری',
    status: 'established',
    render: () => <EinsteinFieldExplorer />,
  },
  {
    id: 'blackhole',
    code: 'BH-03',
    num: '03',
    en: 'Black Hole Explorer',
    fa: 'سیاه‌چاله',
    domainEn: 'Strong-Field Gravity · 1916 / 1974',
    domainFa: 'گرانش میدان قوی · ۱۹۱۶ / ۱۹۷۴',
    modelEn: 'Schwarzschild Horizon · Photon Sphere & Hawking Scale',
    modelFa: 'افق شوارتزشیلد · کرهٔ فوتونی و دمای هاوکینگ',
    status: 'established',
    render: () => <BlackHoleExplorer />,
  },
  {
    id: 'scale',
    code: 'SC-04',
    num: '04',
    en: 'Cosmic Scale Explorer',
    fa: 'مقیاس کیهان',
    domainEn: 'Physical Orders of Magnitude',
    domainFa: 'مرتبه‌های بزرگی در فیزیک',
    modelEn: '62 Decades · Planck Length to Particle Horizon',
    modelFa: '۶۲ مرتبهٔ بزرگی · از طول پلانک تا افق کیهانی',
    status: 'established',
    render: () => <CosmicScaleExplorer />,
  },
  {
    id: 'em',
    code: 'EM-05',
    num: '05',
    en: 'Electromagnetic Lab',
    fa: 'الکترومغناطیس',
    domainEn: 'Maxwell–Faraday–Tesla Apparatuses',
    domainFa: 'آزمایشگاه ماکسول–فارادی–تسلا',
    modelEn: 'Six Live Field & Circuit Solvers',
    modelFa: 'شش شبیه‌ساز زندهٔ میدان، القا و سیم‌پیچ تشدید',
    status: 'established',
    render: () => <ElectricAgeLab />,
  },
  {
    id: 'orbit',
    code: 'OR-06',
    num: '06',
    en: 'Planetary Orbit Simulator',
    fa: 'مدار سیارات',
    domainEn: 'Celestial Mechanics & Precession',
    domainFa: 'مکانیک سماوی و تقدیم حضیض',
    modelEn: 'Symplectic Two-Body + Post-Newtonian 1/r⁴ Term',
    modelFa: 'انتگرال‌گیر سمپلکتیک دو جسم + اصلاح پسانیوتنی',
    status: 'established',
    render: () => <OrbitSimulator />,
  },
  {
    id: 'audio',
    code: 'WV-07',
    num: '07',
    en: 'Frequency & FFT Lab',
    fa: 'مولد فرکانس',
    domainEn: 'Acoustics & Harmonic Synthesis',
    domainFa: 'آکوستیک و سنتز هارمونیک',
    modelEn: 'Web Audio Dual-Oscillator · Live FFT & Lissajous',
    modelFa: 'نوسانگر دوگانهٔ صوتی · طیف زنده FFT و لیساژو',
    status: 'established',
    render: () => <FrequencyGeneratorLab />,
  },
];

export const ScienceLabPage: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [isolated, setIsolated] = useState<LabInstrument>('all');
  const [activeSpy, setActiveSpy] = useState<ChamberId>('relativity');
  const [scrollPct, setScrollPct] = useState<number>(0);

  const benchRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const chamberRefs = useRef<Record<string, HTMLElement | null>>({});

  // Smooth Lenis scrolling + GSAP ScrollTrigger scroll progress + chamber scroll-spy & reveals
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let tickFn: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (x) => 1 - Math.pow(1 - x, 3.6),
        smoothWheel: true,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickFn);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (benchRef.current) {
        ScrollTrigger.create({
          trigger: benchRef.current,
          start: 'top 65%',
          end: 'bottom 85%',
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextPct = Math.round(self.progress * 100);
            setScrollPct((prev) => (prev !== nextPct ? nextPct : prev));
          },
        });
      }

      if (isolated === 'all') {
        CHAMBERS.forEach((ch) => {
          const el = chamberRefs.current[ch.id];
          if (!el) return;

          ScrollTrigger.create({
            trigger: el,
            start: 'top 46%',
            end: 'bottom 42%',
            onEnter: () => setActiveSpy(ch.id),
            onEnterBack: () => setActiveSpy(ch.id),
          });

          if (!prefersReduced) {
            gsap.fromTo(
              el,
              { y: 26, opacity: 0.32 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 88%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          }
        });
      }
    });

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
      if (tickFn) gsap.ticker.remove(tickFn);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [isolated]);

  const smoothScrollToEl = (target: HTMLElement | number) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenisRef.current && !prefersReduced) {
      if (typeof target === 'number') {
        lenisRef.current.scrollTo(target, { duration: 1.0 });
      } else {
        lenisRef.current.scrollTo(target, { offset: -136, duration: 1.05 });
      }
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: prefersReduced ? 'auto' : 'smooth' });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleJumpChamber = (id: ChamberId) => {
    if (isolated !== 'all') {
      setIsolated('all');
      setActiveSpy(id);
      setTimeout(() => {
        const el = chamberRefs.current[id];
        if (el) smoothScrollToEl(el);
      }, 90);
      return;
    }
    const el = chamberRefs.current[id];
    if (el) {
      setActiveSpy(id);
      smoothScrollToEl(el);
    }
  };

  const handleIsolate = (id: ChamberId) => {
    setIsolated(id);
    setActiveSpy(id);
    requestAnimationFrame(() => {
      if (benchRef.current) smoothScrollToEl(benchRef.current);
    });
  };

  const visibleChambers = isolated === 'all' ? CHAMBERS : CHAMBERS.filter((c) => c.id === isolated);

  return (
    <div className="science-lab-world">
      {/* Header */}
      <section
        style={{
          padding: '6.5rem 0 3.75rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 22% 20%, rgba(106, 161, 232, 0.09), transparent 48%), var(--bg-void)',
        }}
      >
        <div className="museum-container">
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Workbench · Quantitative Physics Observatory', 'رصدخانهٔ محاسباتی · ابزارهای کمی فیزیک')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('The Science Lab', 'آزمایشگاهِ علمی')}
            accentWord={t('Lab', 'علمی')}
            active={true}
            style={{ maxWidth: '840px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '740px', marginBottom: '1.5rem' }}>
              {t(
                'Seven interactive instruments built directly on CODATA physical constants and dynamical equations. Vary velocities, masses, charges, frequencies, and orbital eccentricities.',
                'هفت دستگاه تعاملی مبتنی بر ثابت‌های فیزیکی CODATA و معادلات دینامیکی؛ سرعت، جرم، بار الکتریکی، بسامد صوتی و خروج از مرکز مداری را با دقت آزمایشگاهی تغییر دهید.'
              )}
            </p>
            <div
              style={{
                padding: '0.9rem 1.25rem',
                borderInlineStart: '1px solid var(--accent-gold)',
                background: 'linear-gradient(90deg, rgba(212, 169, 106, 0.07), transparent 75%)',
                maxWidth: '760px',
                fontSize: '0.86rem',
                color: 'var(--ink-parchment)',
                lineHeight: 1.68,
              }}
            >
              <strong className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--accent-gold)', letterSpacing: '0.1em' }}>
                {t('SCIENTIFIC MODELING NOTICE:', 'یادداشت مدل‌سازی علمی:')}
              </strong>{' '}
              {t(
                'All apparatuses compute exact textbook mathematical relations while clearly labeling idealized assumptions (non-rotating Schwarzschild metrics, point charges, frictionless vacua).',
                'تمامی ابزارها روابط دقیق ریاضی را محاسبه می‌کنند و فرض‌های ساده‌ساز (متریک شوارتزشیلد بدون چرخش، بارهای نقطه‌ای، خلأ بدون اصطکاک) را به‌وضوح مشخص می‌سازند.'
              )}
            </div>

            {/* Observatory Telemetry Bar */}
            <div className="lab-telemetry-strip">
              <div className="lab-telemetry-cell">
                <div className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--accent-gold)', letterSpacing: '0.14em' }}>
                  {t('INSTRUMENT SUITE', 'مجموعه ابزارها')}
                </div>
                <div className="font-serif" style={{ fontSize: '1.2rem', color: 'var(--ink-ivory)', marginTop: '0.2rem' }}>
                  {t('07 Live Chambers', '۰۷ محفظهٔ زندهٔ فیزیک')}
                </div>
              </div>
              <div className="lab-telemetry-cell">
                <div className="font-mono" style={{ fontSize: '0.62rem', color: 'var(--accent-blue)', letterSpacing: '0.14em' }}>
                  {t('REFERENCE STANDARD', 'مبنای محاسباتی')}
                </div>
                <div className="font-serif" style={{ fontSize: '1.2rem', color: 'var(--ink-ivory)', marginTop: '0.2rem' }}>
                  {t('CODATA · SI Exact Constants', 'ثابت‌های دقیق SI و CODATA')}
                </div>
              </div>
              <div className="lab-telemetry-cell">
                <div className="font-mono" style={{ fontSize: '0.62rem', color: '#9ec7ac', letterSpacing: '0.14em' }}>
                  {t('NAVIGATION MODE', 'حالت مرور آزمایشگاه')}
                </div>
                <div className="font-serif" style={{ fontSize: '1.2rem', color: 'var(--ink-ivory)', marginTop: '0.2rem' }}>
                  {isolated === 'all'
                    ? t('Continuous Smooth Scroll', 'اسکرول پیوسته در کل میز کار')
                    : t('Isolated Chamber Focus', 'تمرکز بر یک دستگاه انتخابی')}
                </div>
              </div>
            </div>
          </KineticBlock>
        </div>
      </section>

      {/* Sticky Apparatus Navigation & Live Scroll Progress Track */}
      <div className="chapter-anchor-nav" style={{ position: 'sticky', top: 'var(--nav-height)', zIndex: 25 }}>
        <div
          className="museum-container lab-scroll-strip"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.55rem',
            padding: '0.8rem clamp(1.25rem, 4.5vw, 3.75rem)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <button
              type="button"
              className="museum-btn-ghost"
              data-active={isolated === 'all'}
              style={{ padding: '0.42rem 0.85rem', fontSize: '0.67rem' }}
              onClick={() => {
                setIsolated('all');
                if (benchRef.current) smoothScrollToEl(benchRef.current);
              }}
            >
              <Layers size={12} />
              <span>{t('All Chambers (7)', 'همه محفظه‌ها (۷)')}</span>
            </button>

            {CHAMBERS.map((ch) => {
              const isHighlighted = isolated === 'all' ? activeSpy === ch.id : isolated === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className="museum-btn-ghost"
                  data-active={isHighlighted}
                  style={{ whiteSpace: 'nowrap', padding: '0.42rem 0.8rem', fontSize: '0.67rem' }}
                  onClick={() => (isolated === 'all' ? handleJumpChamber(ch.id) : handleIsolate(ch.id))}
                >
                  <span style={{ color: 'var(--accent-gold)', marginInlineEnd: '0.32rem' }}>{ch.code}</span>
                  <span>{t(ch.en, ch.fa)}</span>
                </button>
              );
            })}
          </div>

          <div
            className="font-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.65rem',
              color: 'var(--ink-silver)',
            }}
          >
            <span>
              <Compass size={12} style={{ verticalAlign: 'middle', marginInlineEnd: '0.3rem', color: 'var(--accent-gold)' }} />
              {isolated === 'all' ? `${String(scrollPct).padStart(2, '0')}%` : t('SOLO', 'تک‌ابزار')}
            </span>
          </div>
        </div>

        {/* Continuous Scroll Progress Bar */}
        <div
          style={{
            height: '2px',
            width: '100%',
            background: 'rgba(244, 239, 230, 0.06)',
            overflow: 'hidden',
          }}
        >
          <div
            ref={progressBarRef}
            style={{
              height: '100%',
              width: '100%',
              background: 'linear-gradient(90deg, var(--accent-gold), var(--accent-blue))',
              transformOrigin: isFa ? 'right center' : 'left center',
              transform: isolated === 'all' ? 'scaleX(0)' : 'scaleX(1)',
              transition: 'transform 0.12s linear',
            }}
          />
        </div>
      </div>

      {/* Floating Desktop Vernier Scroll-Spy Rail (portaled to body so viewport-fixed positioning is never trapped) */}
      {isolated === 'all' &&
        typeof document !== 'undefined' &&
        createPortal(
          <aside className="lab-vernier-rail" aria-label={t('Lab Apparatus Scroll Index', 'فهرست اسکرول ابزارهای آزمایشگاه')}>
            <div
              className="font-mono"
              style={{
                fontSize: '0.58rem',
                color: 'var(--accent-gold)',
                letterSpacing: '0.14em',
                marginBottom: '0.2rem',
              }}
            >
              {String(scrollPct).padStart(2, '0')}%
            </div>
            {CHAMBERS.map((ch) => {
              const current = activeSpy === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleJumpChamber(ch.id)}
                  title={`${ch.code} · ${t(ch.en, ch.fa)}`}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.61rem',
                    color: current ? 'var(--accent-gold)' : 'rgba(207, 200, 187, 0.48)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    padding: '0.18rem 0.3rem',
                    borderInlineEnd: current ? '2px solid var(--accent-gold)' : '2px solid transparent',
                    transition: 'color 0.25s ease, border-color 0.25s ease',
                  }}
                >
                  <span>{ch.code}</span>
                </button>
              );
            })}
          </aside>,
          document.body
        )}

      {/* Apparatus Bench Stack */}
      <section ref={benchRef} style={{ padding: '3.25rem 0 5.5rem' }}>
        <div className="museum-container" style={{ display: 'grid', gap: '4.25rem' }}>
          {visibleChambers.map((ch) => (
            <div
              key={ch.id}
              id={`chamber-${ch.id}`}
              ref={(el) => {
                chamberRefs.current[ch.id] = el;
              }}
              className="lab-chamber"
            >
              {/* Chamber Plinth Spec Header */}
              <div className="lab-chamber-plinth">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', letterSpacing: '0.16em' }}>
                      {t(`CHAMBER ${ch.num} / 07`, `محفظه ${ch.num} از ۰۷`)} · {ch.code}
                    </span>
                    <EpistemicBadge status={ch.status} detail={t(ch.domainEn, ch.domainFa)} />
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-silver)' }}>
                    {t(ch.modelEn, ch.modelFa)}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {isolated === 'all' ? (
                    <button
                      type="button"
                      className="museum-btn-ghost"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.64rem' }}
                      onClick={() => handleIsolate(ch.id)}
                    >
                      <Focus size={12} />
                      <span>{t('Isolate Chamber', 'تمرکز روی این ابزار')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="museum-btn-ghost"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.64rem' }}
                      onClick={() => setIsolated('all')}
                    >
                      <Layers size={12} />
                      <span>{t('Return to All 7 Chambers', 'بازگشت به همه ۷ محفظه')}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Architectural Reticle Frame around Simulation */}
              <div className="lab-chamber-frame">{ch.render()}</div>
            </div>
          ))}

          {/* Bottom Bench Navigation Deck */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingTop: '2rem',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <button
              type="button"
              className="museum-btn-ghost"
              onClick={() => smoothScrollToEl(0)}
            >
              <ArrowUp size={14} />
              <span>{t('Scroll to Top of Observatory', 'بازگشت روان به بالای آزمایشگاه')}</span>
            </button>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to="/waves" className="museum-btn-ghost">
                <span>{t('3D Wave Chamber', 'تالار سه‌بعدی موج')}</span>
              </Link>
              <Link to="/electric-age" className="museum-btn-ghost">
                <span>{t('3D Tesla Coil Stage', 'صحنهٔ ۳بعدی تسلا')}</span>
              </Link>
              <Link to="/timeline" className="museum-btn">
                <span>{t('Explore Historical Chronicle', 'مرور گاه‌شمار تاریخی')}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
