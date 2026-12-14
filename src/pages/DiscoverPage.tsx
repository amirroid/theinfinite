import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, FlaskConical } from 'lucide-react';
import { ScrollytellingHero } from '../components/ScrollytellingHero';
import { PLATES } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { MathFormula } from '../components/MathFormula';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const WINGS = [
  {
    num: '01',
    to: '/universe',
    title: 'The Universe',
    titleFa: 'کیهان و سیاه‌چاله‌ها',
    subtitle: 'Astrophysics, Black Holes & Cosmology',
    subtitleFa: 'اخترفیزیک، سیاه‌چاله‌ها و کیهان‌شناسی',
    description:
      'From the 2.725 K thermal echo of recombination to stellar fusion, event horizons, and cosmic expansion.',
    descriptionFa:
      'از پژواک حرارتی ۲.۷۲۵ کلوینی مه‌بانگ تا همجوشی ستاره‌ای، افق رویداد سیاه‌چاله‌ها و ساختار بزرگ‌مقیاس کیهان.',
    image: PLATES.m87BlackHole.src,
  },
  {
    num: '02',
    to: '/great-minds',
    title: 'Architects of Reality',
    titleFa: 'معماران فیزیک (اینشتین و پیشگامان)',
    subtitle: 'Tiered Archive · Albert Einstein, Newton, Curie & Pioneers',
    subtitleFa: 'آرشیو رده‌بندی‌شده · آلبرت اینشتین، نیوتن، کوری و پیشگامان',
    description:
      'Ordered by historical gravity—centered on Einstein’s 1905–1915 spacetime revolution, alongside Newton, Curie, Heisenberg, Tesla, and eight foundational minds.',
    descriptionFa:
      'چینش بر پایه وزن تاریخی؛ با محوریت انقلاب فضا-زمانی اینشتین (۱۹۰۵–۱۹۱۵) در کنار نیوتن، کوری، هایزنبرگ، تسلا و هشت معمار دیگر.',
    image: PLATES.einstein1921.src,
  },
  {
    num: '03',
    to: '/quantum',
    title: 'The Quantum World',
    titleFa: 'جهان کوانتومی',
    subtitle: 'Planck, Bohr & Heisenberg’s Uncertainty',
    subtitleFa: 'پلانک، بور و اصل عدم قطعیت هایزنبرگ',
    description:
      'Below atomic scales, discrete packets of action replace classical paths and Fourier duality binds position to momentum.',
    descriptionFa:
      'در مقیاس زیراتمی، مسیرهای قطعی کلاسیک جای خود را به بسته‌های گسسته کنش و دوگانگی موج–ذره می‌دهند.',
    image: PLATES.solvay1927.src,
  },
  {
    num: '04',
    to: '/waves',
    title: 'Waves & Sound',
    titleFa: 'امواج، نوسان و صدا',
    subtitle: 'Acoustics, Fourier Harmonics & Frequency Generator',
    subtitleFa: 'آکوستیک، هارمونیک فوریه و مولد فرکانس زنده',
    description:
      'Audition live waveforms and acoustic beats via the Web Audio frequency generator, FFT spectrum, Lissajous phase knot, and 3D Chladni plates.',
    descriptionFa:
      'شنیدن مستقیم فرکانس‌ها و ضربان‌های صوتی، مشاهده طیف فوریه، گره‌های لیساژو و الگوهای تشدید سه‌بعدی کلادنی.',
    image: PLATES.ligoHanford.src,
  },
  {
    num: '05',
    to: '/electric-age',
    title: 'The Electric Age',
    titleFa: 'عصر الکتریسیته و تسلا',
    subtitle: '3D Electromagnetism & Nikola Tesla',
    subtitleFa: 'الکترومغناطیس سه‌بعدی و نیکولا تسلا',
    description:
      'Interactive 3D Tesla coil fractal thunderbolts, dipole magnetic field lines, polyphase AC grids, and Maxwell’s equations.',
    descriptionFa:
      'آذرخش‌های فرکتال سه‌بعدی کویل تسلا، خطوط شار مغناطیسی دوقطبی، جریان متناوب و معادلات ماکسول.',
    image: PLATES.teslaColorado.src,
  },
  {
    num: '06',
    to: '/timeline',
    title: 'Chronicle of Discovery',
    titleFa: 'گاه‌شمار اکتشافات علمی',
    subtitle: '1687 Principia to 2022 Webb Deep Field',
    subtitleFa: 'از پرینکیپیای ۱۶۸۷ تا میدان عمیق جیمز وب ۲۰۲۲',
    description:
      'An interactive chronological archive tracing three centuries of equations, glass eclipse plates, and space observatories.',
    descriptionFa:
      'سیر زمانی تعاملی از سه قرن معادلات، صفحات شیشه‌ای کسوف و رصدخانه‌های فضایی.',
    image: PLATES.earthrise.src,
  },
];

export const DiscoverPage: React.FC = () => {
  const { t } = useLanguage();
  const constantsRef = useRef<HTMLDivElement | null>(null);
  const wingsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (constantsRef.current) {
        const rows = constantsRef.current.querySelectorAll<HTMLElement>('.codata-row');
        gsap.fromTo(
          rows,
          { x: 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: constantsRef.current,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (wingsRef.current) {
        const wingRows = wingsRef.current.querySelectorAll<HTMLElement>('.wing-row');
        wingRows.forEach((row) => {
          const textCol = row.querySelectorAll<HTMLElement>('.wing-animate');
          gsap.fromTo(
            textCol,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.07,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div>
      {/* 11-Era Scroll-Driven 3D Physics Timeline */}
      <ScrollytellingHero />

      {/* Curatorial Manifesto & Animated CODATA Ledger */}
      <section style={{ padding: '7rem 0 6rem', background: 'var(--bg-void)', borderTop: '1px solid var(--border-hairline)' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="eyebrow" style={{ marginBottom: '1rem' }}>
                {t('Physics Gallery · Curatorial Note', 'گالری فیزیک · یادداشت سرپرستی')}
              </div>
              <KineticHeadline
                text={t('Measured Against Reality', 'سنجیده‌شده در برابر واقعیت')}
                accentWord={t('Reality', 'واقعیت')}
                scrollTriggered
                style={{ marginBottom: '1.75rem' }}
              />
              <KineticBlock scrollTriggered delay={0.12}>
                <div className="editorial-body">
                  <p>
                    {t(
                      'For four centuries, physics has advanced by testing intuition against ruthless precision—weighing falling apples against planetary periods, splitting prism starlight, and timing laser echoes smaller than a proton’s width.',
                      'چهار قرن است که فیزیک با آزمودن شهود در برابر اندازه‌گیری بی‌رحمانه پیش می‌رود؛ از سنجش سقوط سیب در برابر مدار سیارات تا شکستن نور ستارگان در منشور و ثبت لرزش‌های کوچک‌تر از قطر یک پروتون.'
                    )}
                  </p>
                  <p>
                    {t(
                      'Every hall in this archive keeps three boundaries crisp: what experiment has established, what belongs to historical record, and where open questions still resist our equations.',
                      'در تمام تالارهای این موزه سه مرز همیشه روشن نگه داشته می‌شوند: آنچه تجربه قطعی کرده، آنچه در بایگانی تاریخ علم ثبت شده، و پرسش‌هایی که هنوز در برابر معادلات ما سر باز می‌زنند.'
                    )}
                  </p>
                </div>
              </KineticBlock>
            </div>

            <div ref={constantsRef} style={{ gridColumn: 'span 5', paddingTop: '0.5rem' }}>
              <div
                className="font-mono"
                style={{
                  fontSize: '0.64rem',
                  letterSpacing: '0.2em',
                  color: 'var(--accent-gold)',
                  marginBottom: '1.15rem',
                }}
              >
                {t('FUNDAMENTAL CONSTANTS (CODATA)', 'ثابت‌های بنیادی طبیعت (CODATA)')}
              </div>
              <div style={{ borderTop: '1px solid var(--border-strong)' }}>
                {[
                  { sym: 'c', name: t('Speed of Light in Vacuum', 'سرعت نور در خلأ'), val: '299,792,458 m·s⁻¹' },
                  { sym: 'h', name: t('Planck Constant', 'ثابت پلانک'), val: '6.62607015 × 10⁻³⁴ J·s' },
                  { sym: 'G', name: t('Gravitational Constant', 'ثابت گرانش نیوتن'), val: '6.67430 × 10⁻¹¹ m³·kg⁻¹·s⁻²' },
                  { sym: 'T_0', name: t('CMB Blackbody Temperature', 'دمای تابش زمینه کیهانی'), val: '2.72548 ± 0.00057 K' },
                  { sym: 't_0', name: t('Age of Universe (ΛCDM)', 'سن کیهان (ΛCDM)'), val: '13.797 ± 0.023 Gyr' },
                ].map((c) => (
                  <div
                    key={c.sym}
                    className="codata-row"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '1rem',
                      borderBottom: '1px solid var(--border-hairline)',
                      padding: '0.9rem 0',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <div>
                      <span className="font-mono" style={{ color: 'var(--accent-gold)', marginInlineEnd: '0.65rem' }}>
                        <MathFormula tex={c.sym} />
                      </span>
                      <span style={{ fontSize: '0.86rem', color: 'var(--ink-parchment)' }}>{c.name}</span>
                    </div>
                    <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--ink-ivory)', textAlign: 'right' }}>
                      {c.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* Architectural Editorial Physics Gallery Directory */}
      <section style={{ padding: '6rem 0' }}>
        <div className="museum-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '3.25rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.75rem' }}>
                {t('Permanent Physics Galleries', 'تالارهای دائمی فیزیک')}
              </div>
              <KineticHeadline
                text={t('Seven Wings of Discovery', 'هفت بالِ اکتشاف')}
                accentWord={t('Discovery', 'اکتشاف')}
                scrollTriggered
              />
            </div>
            <Link to="/lab" className="museum-btn">
              <FlaskConical size={14} />
              <span>{t('Open Interactive Science Lab', 'ورود به آزمایشگاه علمی')}</span>
            </Link>
          </div>

          <div ref={wingsRef} style={{ borderTop: '1px solid var(--border-strong)' }}>
            {WINGS.map((wing) => (
              <Link
                key={wing.to}
                to={wing.to}
                className="wing-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '64px minmax(200px, 280px) 1fr auto',
                  alignItems: 'center',
                  gap: 'clamp(1.25rem, 3vw, 2.75rem)',
                  padding: '2rem 0',
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <span className="font-mono wing-animate" style={{ fontSize: '0.76rem', color: 'var(--accent-gold)', letterSpacing: '0.16em' }}>
                  {wing.num}
                </span>

                <div className="wing-animate" style={{ aspectRatio: '16 / 10', overflow: 'hidden', background: '#040507', border: '1px solid var(--border-hairline)' }}>
                  <img
                    src={wing.image}
                    alt={t(wing.title, wing.titleFa)}
                    loading="lazy"
                    className="plate-img"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      transition: 'transform 0.8s var(--ease-cinema)',
                    }}
                  />
                </div>

                <div className="wing-animate">
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.64rem',
                      color: 'var(--ink-silver)',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      marginBottom: '0.4rem',
                    }}
                  >
                    {t(wing.subtitle, wing.subtitleFa)}
                  </div>
                  <h3 className="font-display" style={{ fontSize: 'clamp(1.7rem, 2.6vw, 2.35rem)', margin: '0 0 0.45rem', color: 'var(--ink-ivory)', lineHeight: 1.12 }}>
                    {t(wing.title, wing.titleFa)}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-parchment)', maxWidth: '58ch', lineHeight: 1.65 }}>
                    {t(wing.description, wing.descriptionFa)}
                  </p>
                </div>

                <span
                  className="font-mono wing-animate"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.68rem',
                    letterSpacing: '0.14em',
                    color: 'var(--accent-gold)',
                  }}
                >
                  <span>{t('ENTER', 'ورود')}</span>
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <style>{`
          .wing-row:hover .plate-img {
            transform: scale(1.04);
          }
          @media (max-width: 860px) {
            .wing-row {
              grid-template-columns: 1fr !important;
              gap: 1rem !important;
            }
          }
        `}</style>
      </section>

      {/* Featured Archival Pair */}
      <section style={{ padding: '4.5rem 0 5rem', background: 'var(--bg-charcoal)', borderTop: '1px solid var(--border-hairline)' }}>
        <div className="museum-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '2.5rem',
            }}
          >
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                {t('Featured Archival Plates', 'تصاویر برگزیده آرشیو')}
              </div>
              <KineticHeadline
                text={t('From Deepest Nebula to Pale Blue Horizon', 'از عمیق‌ترین سحابی تا افق آبیِ زمین')}
                accentWord={t('Nebula', 'سحابی')}
                scrollTriggered
                style={{ margin: 0 }}
              />
            </div>
            <Link to="/timeline" className="museum-btn-ghost">
              <span>{t('Explore Full 1687–2022 Chronicle', 'گاه‌شمار کامل ۱۶۸۷ تا ۲۰۲۲')}</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <KineticBlock scrollTriggered>
                <MuseumPlate
                  {...PLATES.carinaWebb}
                  alt={PLATES.carinaWebb.title}
                  aspectRatio="16 / 10"
                />
              </KineticBlock>
            </div>
            <div style={{ gridColumn: 'span 5' }}>
              <KineticBlock scrollTriggered delay={0.14}>
                <MuseumPlate
                  {...PLATES.earthrise}
                  alt={PLATES.earthrise.title}
                  aspectRatio="4 / 4"
                />
              </KineticBlock>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
