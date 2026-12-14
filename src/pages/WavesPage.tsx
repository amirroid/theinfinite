import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { FrequencyGeneratorLab } from '../components/simulations/FrequencyGeneratorLab';
import { WaveInterference3D } from '../scene3d/WaveInterference3D';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Atmospheric multi-harmonic standing wave ribbon canvas for the Waves & Sound Hero.
 */
const WaveHeroCanvas: React.FC = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = reduced ? 0 : now * 0.0008;
      const harmonics = [
        { freq: 1, amp: 46, color: 'rgba(212, 169, 106, 0.35)', width: 1.8 },
        { freq: 2, amp: 28, color: 'rgba(106, 161, 232, 0.32)', width: 1.4 },
        { freq: 3, amp: 18, color: 'rgba(244, 239, 230, 0.16)', width: 1.0 },
        { freq: 5, amp: 11, color: 'rgba(106, 161, 232, 0.16)', width: 0.8 },
      ];

      harmonics.forEach((hm, idx) => {
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const x = u * w;
          const env = Math.sin(u * Math.PI);
          const y =
            h * 0.55 +
            Math.sin(u * Math.PI * hm.freq * 2) *
              Math.cos(t * (1.2 + idx * 0.35) + idx) *
              hm.amp *
              env;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hm.color;
        ctx.lineWidth = hm.width;
        ctx.stroke();
      });

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: 0.78,
      }}
    />
  );
};

export const WavesPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div>
      {/* Atmospheric Harmonic Header */}
      <section
        style={{
          position: 'relative',
          padding: '6.5rem 0 4.5rem',
          borderBottom: '1px solid var(--border-hairline)',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 75% 25%, rgba(106, 161, 232, 0.12), transparent 54%), radial-gradient(circle at 20% 80%, rgba(212, 169, 106, 0.08), transparent 48%), var(--bg-void)',
        }}
      >
        <WaveHeroCanvas />
        <div className="museum-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Phenomena · Acoustics, Resonance & Harmonics', 'پدیده‌ها · آکوستیک، تشدید و هارمونیک‌ها')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('Waves, Oscillation & Sound', 'امواج، نوسان و صدا')}
            accentWord={t('Sound', 'صدا')}
            active={true}
            style={{ maxWidth: '860px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '720px' }}>
              {t(
                'A stretched string, a bowed brass plate, and a radio antenna obey the same partial differential equation. Hear pure tones and acoustic beats live, inspect their Fourier harmonics, and orbit 3D Chladni nodal patterns.',
                'یک سیم کشیده، صفحه برنجی ویولن‌خورده و آنتن رادیویی همگی از یک معادله موج پیروی می‌کنند. اینجا فرکانس‌ها و ضربان صوتی را زنده بشنوید، طیف فوریه را ببینید و گره‌های سه‌بعدی کلادنی را بچرخانید.'
              )}
            </p>
          </KineticBlock>
        </div>
      </section>

      {/* Section 1: Frequency Generator, Audio Preview & Lissajous Phase */}
      <section style={{ padding: '5.5rem 0' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '820px', marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
              <EpistemicBadge status="established" detail={t('Wave Equation & Fourier Analysis', 'معادله موج و آنالیز فوریه')} />
            </div>
            <KineticHeadline
              text={t('Harmonic Timbre, Beats & Phase Geometry', 'رنگ صدا، ضربان صوتی و هندسه فاز')}
              accentWord={t('Geometry', 'هندسه')}
              scrollTriggered
              style={{ marginBottom: '1.2rem' }}
            />
            <KineticBlock scrollTriggered delay={0.1}>
              <div className="editorial-body">
                <p>
                  {t(
                    'In 1822, Joseph Fourier proved that any periodic vibration—whether a clean flute tone or a razor-edged square wave—is built from integer-multiple sine waves (fₙ = n f₁). When two slightly detuned tones sound together, alternating constructive and destructive interference creates audible pulses at f_beat = |f₁ − f₂|, while plotting them orthogonally traces geometric Lissajous knots.',
                    'در سال ۱۸۲۲ ژوزف فوریه ثابت کرد هر ارتعاش دوره‌ای—از نوای نرم فلوت تا موج مربعی تیز—از جمع امواج سینوسی با فرکانس‌های مضرب صحیح (fₙ = n f₁) ساخته می‌شود. وقتی دو فرکانس نزدیک هم نواخته شوند، تداخل سازنده و مخرب آن‌ها ضربان صوتی می‌سازد و رسم عمودشان گره‌های هندسی لیساژو را پدید می‌آورد.'
                  )}
                </p>
              </div>
              <MathFormula
                tex="\frac{\partial^2 y}{\partial t^2} = v^2 \frac{\partial^2 y}{\partial x^2}, \qquad f_{\text{beat}} = |f_1 - f_2|"
                display
                label={t(
                  'One-dimensional wave equation and beat modulation frequency.',
                  'معادله موج یک‌بعدی و فرکانس ضربان حاصل از برهم‌نهی دو موج.'
                )}
              />
            </KineticBlock>
          </div>

          <FrequencyGeneratorLab />
        </div>
      </section>

      <AnimatedHairline />

      {/* Section 2: 3D Wave Interference & Chladni Resonance */}
      <section style={{ padding: '5.5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '800px', marginBottom: '2.25rem' }}>
            <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
              {t('Two-Dimensional Standing Waves', 'امواج ایستای دوبعدی')}
            </div>
            <KineticHeadline
              text={t('Interference & Chladni Nodal Modes', 'تداخل و مدهای گره‌ای کلادنی')}
              accentWord={t('Chladni', 'کلادنی')}
              scrollTriggered
              style={{ marginBottom: '1rem' }}
            />
            <KineticBlock scrollTriggered delay={0.1}>
              <p className="editorial-body">
                {t(
                  'When Ernst Chladni drew a violin bow across sand-dusted brass plates in 1787, grains fled the vibrating antinodes and settled along silent golden lines where upward and reflected waves cancel permanently.',
                  'در سال ۱۷۸۷ ارنست کلادنی با کشیدن آرشه روی صفحات فلزی پوشیده از شن نشان داد دانه‌های شن از نواحی لرزان گریخته و روی خطوط ساکن (گره‌ها) جمع می‌شوند؛ جایی که امواج رفت و برگشت دائماً یکدیگر را خنثی می‌کنند.'
                )}
              </p>
            </KineticBlock>
          </div>

          <WaveInterference3D />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              marginTop: '3rem',
              paddingTop: '1.75rem',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-silver)', maxWidth: '640px' }}>
              <strong>{t('Primary Sources:', 'منابع اصلی:')}</strong> Joseph Fourier (1822); Hermann von Helmholtz,{' '}
              <em>On the Sensations of Tone</em> (1863); Ernst Chladni (1787).
            </div>
            <Link to="/electric-age" className="museum-btn">
              <span>{t('Next: The Electric Age & Tesla', 'بعدی: عصر الکتریسیته و تسلا')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
