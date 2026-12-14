import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { BlackHoleStage } from '../scene3d/BlackHoleStage';
import {
  SCROLL_SCENES,
  Scroll3DState,
  evaluateSceneUniforms,
  getActiveSceneIndex,
  getSceneOverlayWeight,
} from '../scene3d/scrollTimeline';
import { MathFormula } from './MathFormula';
import { KineticBlock, KineticHeadline } from './AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_STATE: Scroll3DState = {
  progress: 0,
  camPos: [0, 4.2, 20.5],
  camTarget: [0, 0, 0],
  camFov: 52,
  camRoll: 0,
  newtonOrbitOpacity: 1,
  electricityOpacity: 0,
  quantumOpacity: 0,
  lightConeOpacity: 0,
  blackHoleOpacity: 0,
  diskIntensity: 0,
  lensingStrength: 0,
  gridOpacity: 0,
  gridWellDepth: 0,
  geodesicOpacity: 0,
  clocksOpacity: 0,
  waveAmplitude: 0,
  binaryMergeFactor: 0,
  pointerX: 0,
  pointerY: 0,
  pointerDown: 0,
};

export const ScrollytellingHero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const sceneLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollStateRef = useRef<Scroll3DState>({
    ...INITIAL_STATE,
    camPos: [...INITIAL_STATE.camPos],
    camTarget: [...INITIAL_STATE.camTarget],
  });
  const lenisRef = useRef<Lenis | null>(null);

  const [activeScene, setActiveScene] = useState<number>(0);
  const [sceneProgress, setSceneProgress] = useState<number>(0);
  const { t } = useLanguage();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReducedMotion(mq.matches);

    window.addEventListener('resize', onResize);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      scrollStateRef.current.pointerX = nx;
      scrollStateRef.current.pointerY = ny;
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input')) return;
      scrollStateRef.current.pointerDown = 1;
    };
    const onUp = () => {
      scrollStateRef.current.pointerDown = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [reducedMotion]);

  const applyOverlayWeights = (p: number) => {
    SCROLL_SCENES.forEach((_, idx) => {
      const el = sceneLayerRefs.current[idx];
      if (!el) return;
      const w = getSceneOverlayWeight(p, idx);
      el.style.opacity = w.toFixed(3);
      el.style.transform = `translate3d(0, ${((1 - w) * 14).toFixed(1)}px, 0)`;
      el.style.visibility = w > 0.01 ? 'visible' : 'hidden';
      el.style.pointerEvents = w > 0.35 ? 'auto' : 'none';
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    evaluateSceneUniforms(0, scrollStateRef.current, isMobile);
    applyOverlayWeights(0);

    let lenis: Lenis | null = null;
    let tickFn: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickFn);
      gsap.ticker.lagSmoothing(0);
    }

    const proxy = { progress: 0 };
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.55,
        onUpdate: (self) => {
          const p = self.progress;
          evaluateSceneUniforms(p, scrollStateRef.current, isMobile);
          applyOverlayWeights(p);
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${p})`;
          }
          const idx = getActiveSceneIndex(p);
          setActiveScene((prev) => (prev !== idx ? idx : prev));
          const quantized = Math.round(p * 50) / 50;
          setSceneProgress((prev) => (prev !== quantized ? quantized : prev));
        },
      },
    });

    SCROLL_SCENES.forEach((sc) => {
      tl.to(
        proxy,
        {
          progress: sc.end,
          duration: sc.end - sc.start,
          ease: 'none',
        },
        sc.id
      );
    });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      if (tickFn) gsap.ticker.remove(tickFn);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [isMobile, reducedMotion]);

  const jumpToScene = (startProgress: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = container.offsetHeight - window.innerHeight;
    const targetY = docTop + scrollable * Math.min(0.988, startProgress + 0.025);

    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(targetY, { duration: 1.35 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const currentMeta = SCROLL_SCENES[activeScene];

  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    willChange: 'opacity, transform',
  };

  return (
    <section
      ref={containerRef}
      aria-label="Scroll-Driven 3D Physics Timeline: From Newton to Black Holes and Gravitational Waves"
      style={{
        position: 'relative',
        height: isMobile ? '900vh' : '1140vh',
        background: '#050608',
      }}
    >
      {/* Pinned Full-Viewport 3D Physics Stage */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
        }}
      >
        <BlackHoleStage
          scrollStateRef={scrollStateRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 48%, transparent 36%, rgba(5, 6, 8, 0.78) 100%)',
          }}
        />

        {/* Trail-Side Physics Timeline Markers (1687 -> 2022–∞) */}
        <div
          style={{
            position: 'absolute',
            insetInlineEnd: 'clamp(0.95rem, 2.6vw, 2.5rem)',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 30,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '0.42rem',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '1px',
              height: isMobile ? '84px' : '135px',
              background: 'rgba(244, 239, 230, 0.14)',
              marginBottom: '0.35rem',
            }}
          >
            <div
              ref={progressBarRef}
              style={{
                position: 'absolute',
                inset: 0,
                background: 'var(--accent-gold)',
                transformOrigin: 'top',
                transform: 'scaleY(0)',
              }}
            />
          </div>
          {!isMobile &&
            SCROLL_SCENES.map((sc) => {
              const isCurrent = sc.index === activeScene;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => jumpToScene(sc.start)}
                  aria-label={`Jump to ${sc.year}: ${sc.title}`}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.6rem',
                    letterSpacing: '0.12em',
                    color: isCurrent ? 'var(--accent-gold)' : 'rgba(196, 189, 176, 0.42)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.08rem 0',
                    transition: 'color 0.35s var(--ease-cinema)',
                  }}
                >
                  <span style={{ opacity: isCurrent ? 1 : 0, transition: 'opacity 0.35s ease' }}>
                    {t(sc.title, sc.titleFa)}
                  </span>
                  <span>{sc.year}</span>
                </button>
              );
            })}
        </div>

        {/* Kinetic Editorial Storytelling Layer Over 3D Physics Timeline */}
        <div
          className="museum-container"
          style={{
            position: 'relative',
            zIndex: 10,
            height: '100%',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingTop: 'calc(var(--nav-height) + 1.85rem)',
            paddingBottom: '2.1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div className="eyebrow">
              {currentMeta.code} · {currentMeta.year} · {t(currentMeta.title, currentMeta.titleFa)}
            </div>
            <div
              className="font-mono"
              style={{ fontSize: '0.62rem', color: 'var(--ink-silver)', letterSpacing: '0.16em' }}
            >
              {t('TIMELINE', 'گاه‌شمار')} · {String(Math.round(sceneProgress * 100)).padStart(2, '0')}%
            </div>
          </div>

          <div style={{ position: 'relative', flex: 1 }}>
            {/* ERA 01 (1687) — Newton & Classical Mechanics */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[0] = el;
              }}
              style={layerStyle}
            >
              <div style={{ maxWidth: '780px' }}>
                <KineticHeadline
                  as="h1"
                  className="display-hero"
                  text={t('WE ARE MADE OF QUESTIONS.', 'ما از پرسش ساخته شده‌ایم.')}
                  accentWord={t('QUESTIONS', 'پرسش')}
                  active={activeScene === 0}
                  style={{ marginBottom: '1.2rem' }}
                />
                <KineticBlock active={activeScene === 0} delay={0.18}>
                  <p className="editorial-lead" style={{ maxWidth: '580px', marginBottom: '1.35rem' }}>
                    {t(
                      'Three centuries of measurement, distilled into one continuous flight—from Newton’s orbital ellipses and Tesla’s alternating sparks to curved spacetime and colliding horizons.',
                      'سه‌صد سال اندازه‌گیری و پرسشگری در یک پرواز پیوسته: از مدارهای بیضوی نیوتن و جرقه‌های تسلا تا ابر کوانتومی، خمیدگی فضا-زمان و امواج گرانشی.'
                    )}
                  </p>
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--accent-gold)',
                      letterSpacing: '0.14em',
                      marginBottom: '1.85rem',
                    }}
                  >
                    1687 · PRINCIPIA MATHEMATICA · <MathFormula tex="F = G\frac{m_1 m_2}{r^2}" />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="museum-btn"
                      onClick={() => jumpToScene(SCROLL_SCENES[1].start)}
                    >
                      <span>{t('Enter Physics Timeline', 'آغاز سفر در تایم‌لاین')}</span>
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 02 (1865–1899) — Electricity, Maxwell & Nikola Tesla */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[1] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.5rem' }}
            >
              <div style={{ maxWidth: '560px' }}>
                <KineticHeadline
                  text={t('THE ELECTRIC AGE & ROTATING FIELDS', 'عصر الکتریسیته و میدان‌های دوار')}
                  accentWord={t('ELECTRIC', 'الکتریسیته')}
                  active={activeScene === 1}
                  style={{ marginBottom: '0.8rem' }}
                />
                <KineticBlock active={activeScene === 1} delay={0.15}>
                  <p style={{ margin: '0 0 1rem', fontSize: '1.02rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                    {t(
                      'Maxwell united electricity, magnetism, and light into four field laws; Nikola Tesla turned phase-shifted currents into rotating torque and high-voltage atmospheric thunderbolts.',
                      'ماکسول الکتریسیته، مغناطیس و نور را در چهار قانون میدان یگانه کرد و نیکولا تسلا با جریان متناوب چندفاز، میدان‌های دوار و سیم‌پیچ‌های تشدیدکننده آذرخش‌هایی مهندسی‌شده آفرید.'
                    )}
                  </p>
                  <div
                    style={{
                      padding: '0.85rem 1.2rem',
                      background: 'linear-gradient(90deg, rgba(5, 6, 8, 0.88), rgba(5, 6, 8, 0.3))',
                      borderLeft: '1px solid var(--electric-copper)',
                    }}
                  >
                    <MathFormula
                      tex="\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}, \qquad \mathcal{E} = -N\frac{d\Phi_B}{dt}"
                      label={t(
                        '3D fractal thunderbolts · Copper E(z,t) & Electric-blue B(z,t) orthogonal waves · Dipole flux lines',
                        'آذرخش‌های فرکتال سه‌بعدی · امواج متعامد E و B · خطوط شار دوقطبی مغناطیسی'
                      )}
                    />
                  </div>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 03 (1900–1927) — The Quantum World */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[2] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.5rem' }}
            >
              <div style={{ maxWidth: '540px' }}>
                <KineticHeadline
                  text={t('THE QUANTUM WORLD & UNCERTAINTY', 'جهان کوانتومی و اصل عدم قطعیت')}
                  accentWord={t('QUANTUM', 'کوانتومی')}
                  active={activeScene === 2}
                  style={{ marginBottom: '0.8rem' }}
                />
                <KineticBlock active={activeScene === 2} delay={0.15}>
                  <p style={{ margin: '0 0 1rem', fontSize: '1.02rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                    {t(
                      'At atomic scales, energy arrives in discrete quanta (E = hν) and particles propagate as interfering probability clouds governed by Fourier duality.',
                      'در مقیاس اتمی، انرژی در بسته‌های گسسته (E = hν) مبادله می‌شود و ذرات به‌صورت ابرهای احتمالِ تداخل‌کننده با محدودیت دوگانگی فوریه رفتار می‌کنند.'
                    )}
                  </p>
                  <div
                    style={{
                      padding: '0.85rem 1.2rem',
                      background: 'linear-gradient(90deg, rgba(5, 6, 8, 0.88), rgba(5, 6, 8, 0.3))',
                      borderLeft: '1px solid var(--accent-blue)',
                    }}
                  >
                    <MathFormula
                      tex="\sigma_x \, \sigma_p \ge \frac{\hbar}{2}"
                      label={t(
                        '3D probability interference cloud & quantized de Broglie harmonic orbitals',
                        'ابر تداخل احتمال سه‌بعدی و مدارهای هارمونیک کوانتومی دوبروی'
                      )}
                    />
                  </div>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 04 (1905) — Special Relativity & Minkowski Light Cones */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[3] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.75rem' }}
            >
              <div style={{ maxWidth: '540px' }}>
                <KineticHeadline
                  text={t('1905: SPACE & TIME BECOME ONE', '۱۹۰۵: یگانگی فضا و زمان')}
                  accentWord={t('ONE', 'یگانگی')}
                  active={activeScene === 3}
                  style={{ marginBottom: '0.8rem' }}
                />
                <KineticBlock active={activeScene === 3} delay={0.15}>
                  <p className="editorial-lead" style={{ fontSize: '1.16rem', marginBottom: '0.8rem' }}>
                    {t(
                      'Working in Bern, Einstein locked physics to the invariant speed of light c—binding space and time into one four-dimensional interval and revealing rest mass as E = mc².',
                      'در برن، اینشتین قوانین فیزیک را بر سرعت ثابت نور بنا کرد؛ فضا و زمان در هم تنیده شدند و جرم سکون هم‌ارز انرژی (E = mc²) آشکار شد.'
                    )}
                  </p>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 05 — Something Is Bending Light */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[4] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '2rem' }}
            >
              <div style={{ maxWidth: '500px' }}>
                <KineticHeadline
                  text={t('Something Is Bending Light', 'چیزی نور را خم می‌کند')}
                  accentWord={t('Bending', 'خم')}
                  active={activeScene === 4}
                  style={{ marginBottom: '0.85rem' }}
                />
                <KineticBlock active={activeScene === 4} delay={0.14}>
                  <p className="editorial-lead" style={{ fontSize: '1.22rem' }}>
                    {t(
                      'Gravity does not pull across passive emptiness. It warps the geometry through which every beam of light must pass.',
                      'گرانش تنها کششی در خلأ نیست؛ بلکه هندسه‌ای را دگرگون می‌کند که تمام پرتوهای نور ناگزیر از آن می‌گذرند.'
                    )}
                  </p>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 06 — The Event Horizon */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[5] = el;
              }}
              style={layerStyle}
            >
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <div style={{ maxWidth: '410px', position: 'absolute', bottom: '1.5rem', left: 0 }}>
                  <KineticHeadline
                    as="h2"
                    className="section-heading"
                    text={t('The Event Horizon', 'افق رویداد')}
                    accentWord={t('Horizon', 'رویداد')}
                    active={activeScene === 5}
                    style={{ marginBottom: '0.45rem' }}
                  />
                  <KineticBlock active={activeScene === 5} delay={0.14}>
                    <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.65 }}>
                      {t(
                        'Orbiting the critical photon sphere where starlight loops around a one-way causal boundary.',
                        'گردش در مدار کره فوتونی؛ مرزی یک‌طرفه که در آن نور ستارگان گرد سایه سیاه‌چاله به دام می‌افتد.'
                      )}
                    </p>
                  </KineticBlock>
                </div>

                {!isMobile && (
                  <KineticBlock active={activeScene === 5} delay={0.22}>
                    <div
                      style={{
                        position: 'absolute',
                        top: '17%',
                        left: '2%',
                        borderLeft: '1px solid var(--accent-gold)',
                        paddingLeft: '0.85rem',
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--accent-gold)', letterSpacing: '0.16em' }}>
                        {t('PHOTON RING', 'حلقه فوتونی')}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-parchment)' }}>
                        {t('Unstable critical light orbit (b_c ≈ 2.6 r_s)', 'مدار ناپایدار نور (b_c ≈ 2.6 r_s)')}
                      </div>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        top: '24%',
                        right: '10%',
                        borderRight: '1px solid var(--accent-gold)',
                        paddingRight: '0.85rem',
                        textAlign: 'right',
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--accent-gold)', letterSpacing: '0.16em' }}>
                        {t('ACCRETION DISK', 'قرص برافزایشی')}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-parchment)' }}>
                        {t('Relativistic Keplerian shear & Doppler beaming', 'برش کپلری نسبیتی و درخشش داپلری')}
                      </div>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '18%',
                        right: '10%',
                        borderRight: '1px solid rgba(244,239,230,0.32)',
                        paddingRight: '0.85rem',
                        textAlign: 'right',
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--ink-ivory)', letterSpacing: '0.16em' }}>
                        {t('EVENT HORIZON (r_s = 2GM/c²)', 'افق رویداد (r_s = 2GM/c²)')}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-silver)' }}>
                        {t('Gravitational lensing wraps distant starlight around the shadow', 'عدسی گرانشی نور ستارگان دور را گرد سایه خم می‌کند')}
                      </div>
                    </div>
                  </KineticBlock>
                )}
              </div>
            </div>

            {/* ERA 07 (1915) — General Relativity */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[6] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1rem' }}
            >
              <div style={{ maxWidth: '580px' }}>
                <KineticHeadline
                  text={t('General Relativity', 'نسبیت عام')}
                  accentWord={t('Relativity', 'عام')}
                  active={activeScene === 6}
                  style={{ marginBottom: '0.7rem' }}
                />
                <KineticBlock active={activeScene === 6} delay={0.14}>
                  <p style={{ margin: '0 0 1rem', fontSize: '1rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                    {t(
                      'Matter tells spacetime how to curve; spacetime tells matter how to move. Every planet and photon follows the straightest trajectory available in curved four-dimensional geometry.',
                      'ماده به فضا-زمان می‌گوید چگونه خم شود، و فضا-زمان به ماده می‌گوید چگونه حرکت کند.'
                    )}
                  </p>
                  <div
                    style={{
                      padding: '1rem 1.35rem',
                      background: 'linear-gradient(90deg, rgba(5, 6, 8, 0.88), rgba(5, 6, 8, 0.4))',
                      borderLeft: '1px solid var(--accent-gold)',
                    }}
                  >
                    <MathFormula
                      tex="G_{\mu\nu} + \Lambda g_{\mu\nu} = \frac{8\pi G}{c^4} T_{\mu\nu}"
                      label={t(
                        'Gμν: curvature · Λgμν: vacuum term · 8πG/c⁴: coupling · Tμν: matter-energy stress tensor',
                        'Gμν: انحنای فضا-زمان · Λgμν: ثابت کیهانی · Tμν: تانسور انرژی–تکانه'
                      )}
                    />
                    <div
                      className="font-mono"
                      style={{ fontSize: '0.62rem', color: 'var(--ink-silver)', marginTop: '0.6rem' }}
                    >
                      {t('ILLUSTRATIVE EMBEDDING MESH — NOT A NUMERICAL METRIC SOLVER', 'شبکه نمایشی انحنا — تصویرسازی آموزشی و نه حل عددی متریک')}
                    </div>
                  </div>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 08 (1919) — The Geometry of Light */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[7] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.75rem' }}
            >
              <div style={{ maxWidth: '490px' }}>
                <KineticHeadline
                  text={t('The Geometry of Light', 'هندسه مسیر نور')}
                  accentWord={t('Light', 'نور')}
                  active={activeScene === 7}
                  style={{ marginBottom: '0.8rem' }}
                />
                <KineticBlock active={activeScene === 7} delay={0.14}>
                  <p className="editorial-lead" style={{ fontSize: '1.18rem' }}>
                    {t(
                      'During the May 1919 solar eclipse, Hyades stars shifted by 1.75 arcseconds—proving photons ride null geodesics curved by solar gravity.',
                      'در کسوف مه ۱۹۱۹، جای ظاهری ستارگان خوشه قلائص به اندازه ۱.۷۵ ثانیه قوسی جابه‌جا شد؛ نور روی ژئودزیک‌های خمیده حرکت می‌کند.'
                    )}
                  </p>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 09 (1971) — Time Is Not Absolute */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[8] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.25rem' }}
            >
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                }}
              >
                <div style={{ maxWidth: '470px' }}>
                  <KineticHeadline
                    text={t('Time Is Not Absolute', 'زمان مطلق نیست')}
                    accentWord={t('Absolute', 'مطلق')}
                    active={activeScene === 8}
                    style={{ marginBottom: '0.65rem' }}
                  />
                  <KineticBlock active={activeScene === 8} delay={0.14}>
                    <p style={{ margin: 0, fontSize: '0.98rem', color: 'var(--ink-parchment)', lineHeight: 1.65 }}>
                      {t(
                        'A clock deep inside a gravitational well (gold ring) ticks slower than an identical clock in weak gravity (blue ring):',
                        'ساعتی در عمق چاه گرانشی (حلقه طلایی) کندتر از ساعت همتای خود در دوردست (حلقه آبی) می‌تپد:'
                      )}{' '}
                      <MathFormula tex="d\tau = dt\sqrt{1 - r_s/r}" />.
                    </p>
                  </KineticBlock>
                </div>
                <KineticBlock active={activeScene === 8} delay={0.22}>
                  <div
                    className="font-mono"
                    style={{
                      paddingInlineStart: '1rem',
                      borderInlineStart: '1px solid var(--border-gold)',
                      fontSize: '0.7rem',
                      color: 'var(--ink-ivory)',
                    }}
                  >
                    <span style={{ color: 'var(--accent-gold)' }}>{t('NEAR HORIZON:', 'نزدیک افق:')}</span> ~0.42×
                    <br />
                    <span style={{ color: 'var(--accent-blue)' }}>{t('FAR FIELD:', 'میدان دور:')}</span> 1.00×
                  </div>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 10 (2015) — Gravitational Waves */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[9] = el;
              }}
              style={{ ...layerStyle, alignItems: 'flex-end', paddingBottom: '1.5rem' }}
            >
              <div style={{ maxWidth: '550px' }}>
                <KineticHeadline
                  text={t('Gravitational Waves', 'امواج گرانشی')}
                  accentWord={t('Waves', 'گرانشی')}
                  active={activeScene === 9}
                  style={{ marginBottom: '0.75rem' }}
                />
                <KineticBlock active={activeScene === 9} delay={0.14}>
                  <p className="editorial-lead" style={{ fontSize: '1.18rem' }}>
                    {t(
                      'When binary black holes spiral into merger, ripples in spacetime geometry itself race outward across the universe at the speed of light.',
                      'وقتی دو سیاه‌چاله به گرد هم می‌چرخند و در هم ادغام می‌شوند، موج‌هایی از خودِ بافت فضا-زمان با سرعت نور در کیهان منتشر می‌شوند.'
                    )}
                  </p>
                </KineticBlock>
              </div>
            </div>

            {/* ERA 11 (2022–∞) — Beyond What We Know */}
            <div
              ref={(el) => {
                sceneLayerRefs.current[10] = el;
              }}
              style={layerStyle}
            >
              <div style={{ maxWidth: '720px' }}>
                <KineticHeadline
                  as="h2"
                  className="display-hero"
                  text={t('The universe still has questions we cannot answer.', 'جهان هنوز پرسش‌هایی دارد که پاسخی برایشان نداریم.')}
                  accentWord={t('questions', 'پرسش‌هایی')}
                  active={activeScene === 10}
                  style={{ fontSize: 'clamp(2.35rem, 4.9vw, 4.3rem)', marginBottom: '1rem' }}
                />
                <KineticBlock active={activeScene === 10} delay={0.18}>
                  <p className="editorial-lead" style={{ marginBottom: '2rem', maxWidth: '560px' }}>
                    {t(
                      'Scroll down into the curated Physics Gallery—or enter the Einstein centerpiece, acoustic wave studio, and interactive instruments directly.',
                      'به پایین اسکرول کنید تا وارد گالری‌های علمی شوید، یا مستقیماً به تالار دانشمندان، امواج و آزمایشگاه بروید.'
                    )}
                  </p>
                  <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
                    <Link to="/great-minds" className="museum-btn">
                      <span>{t('Architects · Einstein & Pioneers', 'معماران فیزیک و اینشتین')}</span>
                      <ArrowRight size={14} />
                    </Link>
                    <Link to="/waves" className="museum-btn-ghost">
                      <span>{t('Waves & Sound', 'امواج و صدا')}</span>
                    </Link>
                    <Link to="/electric-age" className="museum-btn-ghost">
                      <span>{t('3D Electric Age', 'عصر الکتریسیته')}</span>
                    </Link>
                  </div>
                </KineticBlock>
              </div>
            </div>
          </div>

          <div
            className="font-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem 1.25rem',
              fontSize: '0.62rem',
              color: 'var(--ink-silver)',
              borderTop: '1px solid rgba(244, 239, 230, 0.08)',
              paddingTop: '0.75rem',
            }}
          >
            {!isMobile && (
              <span>
                {t(
                  'MOVE POINTER TO ORBIT & WARP · HOLD CLICK TO STRETCH GRAVITY / STRIKE LIGHTNING',
                  'ماوس را برای چرخش و تغییر میدان جابه‌جا کنید · کلیک را برای کشش گرانشی یا صاعقه نگه دارید'
                )}
              </span>
            )}
            <span>
              {activeScene < 10
                ? t('SCROLL TO ADVANCE TIMELINE · UPWARD TO REVERSE', 'اسکرول برای پیشروی · بالا برای بازگشت')
                : t('CONTINUE TO PHYSICS GALLERY BELOW', 'ادامه در گالری‌های زیر')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
