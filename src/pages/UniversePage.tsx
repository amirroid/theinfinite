import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PLATES } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { BlackHoleExplorer } from '../components/simulations/BlackHoleExplorer';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

const CHAPTERS = [
  { id: 'cosmos', en: '01. The Observable Universe', fa: '۰۱. کیهان قابل رصد' },
  { id: 'stars', en: '02. Stars & Galaxies', fa: '۰۲. ستارگان و کهکشان‌ها' },
  { id: 'black-holes', en: '03. Black Holes', fa: '۰۳. سیاه‌چاله‌ها' },
  { id: 'cosmology', en: '04. Cosmology & Frontiers', fa: '۰۴. کیهان‌شناسی و مرزهای باز' },
];

export const UniversePage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div>
      {/* Visual Centerpiece Hero */}
      <section
        style={{
          position: 'relative',
          padding: '6.5rem 0 4.5rem',
          borderBottom: '1px solid var(--border-hairline)',
          overflow: 'hidden',
        }}
      >
        <img
          src={PLATES.deepFieldWebb.src}
          alt={PLATES.deepFieldWebb.title}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.36,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(5,6,8,0.72), rgba(5,6,8,0.96))',
          }}
        />
        <div className="museum-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Gallery 01 · Visual Centerpiece', 'تالار ۰۱ · محور بصری کیهان')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('The Universe', 'کیهان و سیاه‌چاله‌ها')}
            accentWord={t('Universe', 'سیاه‌چاله‌ها')}
            active={true}
            style={{ maxWidth: '820px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '700px' }}>
              {t(
                'Ninety-three billion light-years across: the microwave afterglow of neutral hydrogen’s birth, thermonuclear stellar furnaces, and event horizons where geometry outruns light.',
                'نود و سه میلیارد سال نوری گستردگی: از پژواک میکروموجِ تولد نخستین اتم‌های هیدروژن تا کوره‌های هسته‌ای ستارگان و افق‌های رویداد.'
              )}
            </p>
          </KineticBlock>
        </div>
      </section>

      {/* Sticky Contextual Chapter Navigation */}
      <nav aria-label="Universe Chapters" className="chapter-anchor-nav">
        <div
          className="museum-container"
          style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', padding: '0.85rem clamp(1.25rem, 4vw, 3.75rem)' }}
        >
          {CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--ink-parchment)',
                whiteSpace: 'nowrap',
                letterSpacing: '0.04em',
              }}
            >
              {t(ch.en, ch.fa)}
            </a>
          ))}
        </div>
      </nav>

      {/* Chapter 1: Observable Universe */}
      <section id="cosmos" style={{ padding: '5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <EpistemicBadge status="established" detail={t('ΛCDM Concordance Model', 'مدل استاندارد کیهان‌شناسی ΛCDM')} />
                <EpistemicBadge status="open" detail={t('Dark Sector Composition', 'ماهیت بخش تاریک کیهان')} />
              </div>
              <KineticHeadline
                text={t('The Observable Universe & Cosmic Expansion', 'کیهان قابل رصد و انبساط فضا-زمان')}
                accentWord={t('Expansion', 'انبساط')}
                scrollTriggered
                style={{ marginBottom: '1.4rem' }}
              />
              <div className="editorial-body">
                {t('en', 'fa') === 'en' ? (
                  <>
                    <p>
                      The observable universe is not the totality of space, but the spherical causal volume centered on us
                      from which light has had time to arrive since the Big Bang <strong>13.80 billion years ago</strong>.
                      Because spacetime itself has expanded while that ancient light was in flight, the current comoving
                      horizon lies roughly <strong>46.5 billion light-years</strong> away in every direction—a diameter of
                      approximately <strong>93 billion light-years</strong>.
                    </p>
                    <p>
                      In 1929, Edwin Hubble—building on Vesto Slipher’s spectral redshifts and Georges Lemaître’s
                      relativistic cosmology—demonstrated that distant galaxies recede from us at speeds proportional to
                      their distance. Space is not expanding <em>into</em> anything; rather, the metric scale factor{' '}
                      <MathFormula tex="a(t)" /> stretches intergalactic distances over cosmic time.
                    </p>
                    <p>
                      Roughly 380,000 years after the Big Bang, the expanding plasma cooled below ~3,000 K, allowing protons
                      and electrons to bind into neutral hydrogen. Photons suddenly decoupled from matter and streamed freely
                      across space. Redshifted by a factor of ~1,090, that relic radiation fills the sky today as the{' '}
                      <strong>Cosmic Microwave Background (CMB)</strong>—a near-perfect 2.725 K blackbody spectrum whose
                      tiny <MathFormula tex="\Delta T / T \sim 10^{-5}" /> fluctuations seeded every galaxy cluster we see.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      کیهان قابل رصد تمامیتِ فضا نیست، بلکه کرهٔ علیتیِ هم‌مرکز با ماست که نور از لحظهٔ مهبانگ در{' '}
                      <strong>۱۳٫۸۰ میلیارد سال پیش</strong> تاکنون فرصت رسیدن از آن را داشته است. از آنجا که خودِ فضا-زمان
                      در حین سفر این نور کهن منبسط شده، افق همراهِ کنونی در هر جهت حدود{' '}
                      <strong>۴۶٫۵ میلیارد سال نوری</strong> فاصله دارد—یعنی قطری نزدیک به <strong>۹۳ میلیارد سال نوری</strong>.
                    </p>
                    <p>
                      در سال ۱۹۲۹، ادوین هابل—با تکیه بر انتقال‌به‌سرخ‌های طیفیِ وستو اسلایفر و کیهان‌شناسی نسبیتیِ ژرژ لومتر—نشان داد
                      که کهکشان‌های دوردست با سرعتی متناسب با فاصلهٔ خود از ما دور می‌شوند. فضا به درون چیزی منبسط نمی‌شود؛ بلکه عامل
                      مقیاس متریک <MathFormula tex="a(t)" /> فواصل میان‌کهکشانی را در گذر زمان کیهانی می‌کشد.
                    </p>
                    <p>
                      حدود ۳۸۰٬۰۰۰ سال پس از مهبانگ، پلاسمای در حال انبساط تا زیر ~۳٬۰۰۰ کلوین سرد شد و به پروتون‌ها و الکترون‌ها امکان داد
                      به هیدروژن خنثی پیوند بخورند. فوتون‌ها ناگهان از ماده جدا شدند و آزادانه در فضا جریان یافتند. این تابشِ بازمانده با
                      انتقال‌به‌سرخی نزدیک به ~۱٬۰۹۰ امروز سراسر آسمان را به‌شکل <strong>تابش زمینهٔ کیهانی (CMB)</strong> پر کرده است؛
                      طیف جسم سیاهی تقریباً بی‌نقص با دمای ۲٫۷۲۵ کلوین که افت‌وخیزهای ناچیز{' '}
                      <MathFormula tex="\Delta T / T \sim 10^{-5}" /> آن بذر شکل‌گیری تمام خوشه‌های کهکشانی شدند.
                    </p>
                  </>
                )}
              </div>

              {/* Cosmic Energy Budget Breakdown */}
              <div
                style={{
                  marginTop: '1.75rem',
                  padding: '1.25rem',
                  border: '1px solid var(--border-hairline)',
                  background: 'var(--bg-charcoal)',
                }}
              >
                <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', marginBottom: '0.85rem' }}>
                  {t('COSMIC MASS–ENERGY BUDGET (PLANCK 2018 OBSERVATIONS)', 'تراز جرم و انرژی کیهان (رصدهای پلانک ۲۰۱۸)')}
                </div>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {[
                    {
                      label: t('Dark Energy (Λ)', 'انرژی تاریک (Λ)'),
                      pct: 68.5,
                      color: '#4a8fe7',
                      note: t('Drives accelerated cosmic expansion', 'محرک انبساط شتاب‌دار کیهان'),
                    },
                    {
                      label: t('Cold Dark Matter', 'مادهٔ تاریک سرد'),
                      pct: 26.6,
                      color: '#8d97a8',
                      note: t('Non-baryonic; detected via gravitational lensing & rotation curves', 'غیرباریونی؛ آشکارشده از طریق همگرایی گرانشی و منحنی چرخش کهکشان‌ها'),
                    },
                    {
                      label: t('Ordinary Baryonic Matter', 'مادهٔ باریونی معمولی'),
                      pct: 4.9,
                      color: '#c6a46c',
                      note: t('Stars, gas, planets, and living organisms', 'ستارگان، گازهای میان‌ستاره‌ای، سیارات و موجودات زنده'),
                    },
                  ].map((row) => (
                    <div key={row.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.25rem' }}>
                        <span>{row.label}</span>
                        <span className="font-mono" style={{ color: row.color }}>{row.pct}%</span>
                      </div>
                      <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)' }}>
                        <div style={{ width: `${row.pct}%`, height: '100%', background: row.color }} />
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-silver)', marginTop: '0.2rem' }}>{row.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ gridColumn: 'span 5', display: 'grid', gap: '1.5rem' }}>
              <MuseumPlate
                {...PLATES.cmbWmap}
                alt={PLATES.cmbWmap.title}
                aspectRatio="2 / 1"
              />
              <MuseumPlate
                {...PLATES.deepFieldWebb}
                alt={PLATES.deepFieldWebb.title}
                note="Notice the curved orange arcs around the bright central galaxies: gravitational lensing predicted by Einstein’s General Relativity magnifies galaxies over 13 billion light-years distant."
                noteFa="به کمان‌های نارنجی خمیده پیرامون کهکشان‌های درخشان میانی دقت کنید: همگرایی گرانشیِ پیش‌بینی‌شده در نسبیت عام اینشتین، کهکشان‌هایی با فاصلهٔ بیش از ۱۳ میلیارد سال نوری را بزرگ‌نمایی می‌کند."
              />
            </div>
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* Chapter 2: Stars & Galaxies */}
      <section id="stars" style={{ padding: '5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '780px', marginBottom: '2.5rem' }}>
            <EpistemicBadge status="established" detail={t('Stellar Astrophysics & Spectroscopy', 'اخترفیزیک ستاره‌ای و طیف‌سنجی')} />
            <h2 className="display-chapter" style={{ marginTop: '0.85rem', marginBottom: '1rem' }}>
              {t('Stars, Nuclear Alchemy & Galaxies', 'ستارگان، کیمیاگری هسته‌ای و کهکشان‌ها')}
            </h2>
            <div className="editorial-body">
              {t('en', 'fa') === 'en' ? (
                <>
                  <p>
                    Stars are self-gravitating thermonuclear reactors. Inside giant molecular clouds—such as the Pillars of
                    Creation in the Eagle Nebula—turbulent knots of cold hydrogen collapse under gravity until core
                    temperatures exceed <MathFormula tex="10^7\;\text{K}" />. At that threshold, quantum tunneling enables
                    hydrogen nuclei to fuse into helium via the proton–proton chain, releasing binding energy according to{' '}
                    <MathFormula tex="\Delta E = \Delta m c^2" />.
                  </p>
                  <p>
                    A star’s birth mass seals its fate. Low- and intermediate-mass stars like the Sun eventually shed their
                    envelopes as planetary nebulae, leaving behind Earth-sized <strong>white dwarfs</strong> supported by
                    electron degeneracy pressure up to the Chandrasekhar limit (<MathFormula tex="\approx 1.44\,M_\odot" />).
                    Stars above ~8 <MathFormula tex="M_\odot" /> forge heavier elements up to iron, then undergo catastrophic
                    core-collapse <strong>supernovae</strong>—scattering oxygen, carbon, and iron into space and leaving
                    behind city-sized <strong>neutron stars</strong> (rapidly spinning magnetized <strong>pulsars</strong>)
                    or <strong>stellar-mass black holes</strong>.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    ستارگان راکتورهای گرماهسته‌ایِ خودگرانشی هستند. درون ابرهای مولکولی غول‌پیکر—همچون ستون‌های آفرینش در سحابی
                    عقاب—گره‌های متلاطم هیدروژن سرد زیر نیروی گرانش فرومی‌ریزند تا دمای هسته از{' '}
                    <MathFormula tex="10^7\;\text{K}" /> فراتر رود. در این آستانه، تونل‌زنی کوانتومی به هسته‌های هیدروژن اجازه
                    می‌دهد از طریق زنجیرهٔ پروتون-پروتون به هلیوم همجوشی یابند و بر پایهٔ رابطهٔ{' '}
                    <MathFormula tex="\Delta E = \Delta m c^2" /> انرژی بستگی آزاد کنند.
                  </p>
                  <p>
                    جرم اولیهٔ ستاره سرنوشت آن را رقم می‌زند. ستارگان کم‌جرم و میان‌جرم مانند خورشید سرانجام لایه‌های بیرونی خود را
                    در قالب سحابی سیاره‌ای رها می‌کنند و <strong>کوتوله‌های سفید</strong> هم‌اندازهٔ زمین برجای می‌گذارند که تا
                    حد چاندراسخار (<MathFormula tex="\approx 1.44\,M_\odot" />) با فشار تبهگنی الکترون پایدار می‌مانند. ستارگان
                    پرجرم‌تر از حدود ۸ جرم خورشیدی عناصر سنگین‌تر را تا آهن می‌سازند و سپس در انفجار فاجعه‌بار{' '}
                    <strong>ابرنواختر</strong> رمبش هسته می‌کنند؛ اکسیژن، کربن و آهن را در فضا می‌پراکنند و{' '}
                    <strong>ستارگان نوترونی</strong> در ابعاد یک شهر (یا <strong>تپ‌اخترهای</strong> مغناطیسی تندچرخ) یا{' '}
                    <strong>سیاه‌چاله‌های ستاره‌ای</strong> پدید می‌آورند.
                  </p>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '1.5rem',
            }}
          >
            <MuseumPlate
              {...PLATES.pillarsHubble}
              alt={PLATES.pillarsHubble.title}
              note="Visible-light view showing ionized oxygen, hydrogen, and sulfur glowing at the edges of dense star-forming columns."
              noteFa="نمای نور مرئی که درخشش اکسیژن، هیدروژن و گوگرد یونیده‌شده را بر لبهٔ ستون‌های متراکم ستاره‌سازی نشان می‌دهد."
            />
            <MuseumPlate
              {...PLATES.pillarsMiri}
              alt={PLATES.pillarsMiri.title}
              note="Mid-infrared comparison: JWST MIRI penetrates surface gas to expose cold dust filaments and red newly formed stars."
              noteFa="مقایسه در فروسرخ میانی: ابزار MIRI تلسکوپ وب از گازهای سطحی عبور کرده و رشته‌های غبار سرد و ستارگان نوزاد سرخ‌رنگ را آشکار می‌سازد."
            />
            <MuseumPlate
              {...PLATES.whirlpoolGalaxy}
              alt={PLATES.whirlpoolGalaxy.title}
              note="Spiral galaxies like M51 and our own Milky Way organize hundreds of billions of stars through gravitational density waves."
              noteFa="کهکشان‌های مارپیچی همچون M51 و راه شیری صدها میلیارد ستاره را از رهگذر امواج چگالی گرانشی سازمان‌دهی می‌کنند."
            />
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* Chapter 3: Black Holes Editorial Experience */}
      <section id="black-holes" style={{ padding: '5.5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ marginBottom: '3rem', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <EpistemicBadge status="established" detail={t('Horizon-Scale EHT & LIGO Observations', 'رصدهای مقیاس افق EHT و لایگو')} />
                <EpistemicBadge status="open" detail={t('Interior Singularity & Information Paradox', 'تکینگی درونی و پارادوکس اطلاعات')} />
              </div>
              <KineticHeadline
                text={t('Black Holes: Where Geometry Outruns Light', 'سیاه‌چاله‌ها: جایی که هندسه بر نور پیشی می‌گیرد')}
                accentWord={t('Geometry', 'هندسه')}
                scrollTriggered
                style={{ marginBottom: '1.4rem' }}
              />
              <div className="editorial-body">
                {t('en', 'fa') === 'en' ? (
                  <>
                    <p>
                      A black hole is not a cosmic vacuum cleaner; far from its boundary, its gravity is identical to any
                      star of equal mass. What defines a black hole is an <strong>event horizon</strong>—a one-way causal
                      membrane in spacetime where the escape velocity equals the speed of light. For a non-rotating,
                      uncharged mass <MathFormula tex="M" />, Karl Schwarzschild found in 1916 that this boundary lies at:
                    </p>
                    <MathFormula
                      tex="r_s = \frac{2GM}{c^2}"
                      display
                      label="Schwarzschild Radius — Compressing the Sun to ~2.95 km or Earth to ~8.87 mm creates an event horizon."
                    />
                    <p>
                      Outside the horizon, superheated plasma spirals inward through a turbulent{' '}
                      <strong>accretion disk</strong>, reaching relativistic speeds and radiating X-rays and millimeter radio
                      waves. Light passing near <MathFormula tex="1.5\,r_s" /> (the photon sphere) experiences extreme{' '}
                      <strong>gravitational lensing</strong>, orbiting the black hole and casting a dark central{' '}
                      <strong>shadow</strong> framed by a luminous photon ring—captured directly in 2019 for{' '}
                      <strong>M87*</strong> and in 2022 for our Milky Way’s <strong>Sagittarius A*</strong> by the Event
                      Horizon Telescope.
                    </p>
                    <p>
                      Classical General Relativity predicts a curvature <strong>singularity</strong> at{' '}
                      <MathFormula tex="r = 0" />, yet physicists widely interpret singularities as signals that classical
                      relativity breaks down without a quantum theory of gravity. In 1974, Stephen Hawking showed that
                      quantum vacuum fluctuations near an event horizon give a black hole a faint thermal glow (
                      <strong>Hawking radiation</strong>), raising the still-unresolved Black Hole Information Paradox.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      سیاه‌چاله یک جاروبرقی کیهانی نیست؛ در فواصل دور، گرانش آن دقیقاً هم‌ارز با هر ستارهٔ هم‌جرم خود است. آنچه
                      سیاه‌چاله را تعریف می‌کند <strong>افق رویداد</strong> است—غشایی علیتی و یک‌طرفه در فضا-زمان که در آن
                      سرعت گریز به سرعت نور می‌رسد. برای جرمی ساکن و بدون بار <MathFormula tex="M" />، کارل شوارتزشیلد در سال ۱۹۱۶
                      نشان داد این مرز در شعاع زیر قرار دارد:
                    </p>
                    <MathFormula
                      tex="r_s = \frac{2GM}{c^2}"
                      display
                      label="شعاع شوارتزشیلد — فشرده‌کردن خورشید به شعاع ~۲٫۹۵ کیلومتر یا زمین به ~۸٫۸۷ میلی‌متر افق رویداد می‌سازد."
                    />
                    <p>
                      بیرون از افق رویداد، پلاسمای فوق‌داغ در قالب یک <strong>قرص برافزایشی</strong> متلاطم به درون می‌چرخد، به
                      سرعت‌های نسبیتی می‌رسد و پرتو X و امواج رادیویی میلی‌متری گسیل می‌کند. نوری که از نزدیکی{' '}
                      <MathFormula tex="1.5\,r_s" /> (کرهٔ فوتونی) می‌گذرد دچار <strong>همگرایی گرانشی</strong> شدید شده، به دور
                      سیاه‌چاله خم می‌شود و یک <strong>سایهٔ</strong> تاریک مرکزی در میان حلقهٔ فوتونی درخشان پدید می‌آورد—که در سال ۲۰۱۹
                      برای <strong>M87*</strong> و در ۲۰۲۲ برای <strong>کمان ای* (Sagittarius A*)</strong> توسط تلسکوپ افق رویداد ثبت شد.
                    </p>
                    <p>
                      نسبیت عام کلاسیک در <MathFormula tex="r = 0" /> یک <strong>تکینگی</strong> انحنا پیش‌بینی می‌کند، اما
                      فیزیک‌دانان تکینگی‌ها را نشانهٔ شکست نظریهٔ کلاسیک در نبودِ نظریهٔ کوانتومی گرانش می‌دانند. در سال ۱۹۷۴، استیون
                      هاوکینگ نشان داد افت‌وخیزهای خلأ کوانتومی در آستانهٔ افق رویداد سبب درخشش گرمایی ضعیفی (<strong>تابش هاوکینگ</strong>)
                      می‌شود و بدین‌ترتیب پارادوکس حل‌نشدهٔ اطلاعات سیاه‌چاله را طرح نهاد.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div style={{ gridColumn: 'span 5', display: 'grid', gap: '1.5rem' }}>
              <MuseumPlate
                {...PLATES.m87BlackHole}
                alt={PLATES.m87BlackHole.title}
                aspectRatio="1 / 1"
              />
              <MuseumPlate
                {...PLATES.sagittariusA}
                alt={PLATES.sagittariusA.title}
                aspectRatio="1 / 1"
              />
            </div>
          </div>

          <BlackHoleExplorer />
        </div>
      </section>

      <AnimatedHairline />

      {/* Chapter 4: Cosmology & Unanswered Questions */}
      <section id="cosmology" style={{ padding: '5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '820px', marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
              <EpistemicBadge status="hypothesis" detail={t('Cosmic Inflation', 'تورم کیهانی')} />
              <EpistemicBadge status="open" detail={t('Hubble Tension & Ultimate Fate', 'تنش هابل و سرنوشت نهایی کیهان')} />
            </div>
            <h2 className="display-chapter" style={{ marginBottom: '1.25rem' }}>
              {t('Cosmic History, Inflation & Open Questions', 'تاریخ کیهان، تورم کیهانی و پرسش‌های گشوده')}
            </h2>
            <div className="editorial-body">
              {t('en', 'fa') === 'en' ? (
                <>
                  <p>
                    <strong>Cosmic Inflation (Leading Hypothesis):</strong> Within the first <MathFormula tex="10^{-32}" />{' '}
                    seconds, an exponential burst of expansion is hypothesized to have smoothed spacetime flatness and
                    stretched microscopic quantum fluctuations into the macroscopic density seeds observed in the CMB.
                  </p>
                  <p>
                    <strong>The Fate of the Universe:</strong> Current measurements of Type Ia supernovae, baryon acoustic
                    oscillations, and the CMB favor a spatially flat cosmos dominated by dark energy. If dark energy remains
                    a true cosmological constant (<MathFormula tex="\Lambda" />), expansion will continue accelerating into a
                    cold, dilute future often called the <em>Big Freeze</em> (or heat death) as galaxies pass beyond our
                    observable event horizon.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>تورم کیهانی (فرضیهٔ پیشرو):</strong> بر پایهٔ این فرضیه، در کسری از ثانیهٔ نخست (درون{' '}
                    <MathFormula tex="10^{-32}" /> ثانیهٔ اول)، فورانِ نماییِ انبساط، فضا-زمان را هموار و تخت ساخت و افت‌وخیزهای
                    کوانتومی ریز را به بذرهای چگالی کلان‌مقیاسِ ثبت‌شده در تابش زمینهٔ کیهانی کش داد.
                  </p>
                  <p>
                    <strong>سرنوشت کیهان:</strong> سنجش‌های کنونی ابرنواخترهای نوع Ia، نوسان‌های آکوستیک باریونی و تابش زمینهٔ
                    کیهانی از جهانی از نظر فضایی تخت و زیر سلطهٔ انرژی تاریک پشتیبانی می‌کنند. اگر انرژی تاریک همچنان یک ثابت
                    کیهانی حقیقی (<MathFormula tex="\Lambda" />) باقی بماند، انبساط با شتاب فزاینده به آینده‌ای سرد و رقیق
                    موسوم به «انجماد بزرگ» (Big Freeze) یا مرگ گرمایی خواهد انجامید و کهکشان‌ها از افق رویداد قابل رصد ما بیرون می‌روند.
                  </p>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem',
              marginBottom: '3rem',
              borderTop: '1px solid var(--border-strong)',
              paddingTop: '2rem',
            }}
          >
            {[
              {
                title: t('What Is Dark Matter?', 'مادهٔ تاریک چیست؟'),
                status: t('OPEN RESEARCH', 'پژوهش گشوده'),
                body: t(
                  'Gravitational lensing and galaxy dynamics require five times more mass than ordinary atoms. Direct-detection experiments (LZ, XENONnT) and CERN collider searches continue hunting for candidate particles.',
                  'همگرایی گرانشی و پویایی کهکشان‌ها نیازمند جرمی پنج برابرِ مادهٔ اتمی معمولی است. آزمایش‌های آشکارسازی مستقیم (LZ، XENONnT) و برخورددهندهٔ سرن همچنان در جستجوی ذرات نامزد آن هستند.'
                ),
              },
              {
                title: t('The Hubble Tension', 'تنش هابل'),
                status: t('ACTIVE ANOMALY', 'ناهنجاری فعال'),
                body: t(
                  'Early-universe CMB models infer H₀ ≈ 67.4 km/s/Mpc, while local Cepheid/supernova distance ladders measure ~73.0 km/s/Mpc—a persistent >4σ discrepancy.',
                  'مدل‌های تابش زمینهٔ کیهانی آغازین مقدار H₀ ≈ 67.4 km/s/Mpc را نتیجه می‌دهند، در حالی که رصدهای محلی قیفاووسی و ابرنواخترها ~73.0 km/s/Mpc می‌سنجند؛ اختلافی پایدار با اطمینان بیش از 4σ.'
                ),
              },
              {
                title: t('What Drives Dark Energy?', 'منشأ انرژی تاریک چیست؟'),
                status: t('OPEN RESEARCH', 'پژوهش گشوده'),
                body: t(
                  'DESI and Euclid surveys are testing whether dark energy is an immutable cosmological constant Λ or an evolving scalar field.',
                  'پیمایش‌های DESI و اقلیدس (Euclid) در حال آزمون این هستند که آیا انرژی تاریک ثابت کیهانی تغییرناپذیر Λ است یا میدانی اسکالر و تحول‌پذیر.'
                ),
              },
            ].map((q) => (
              <div
                key={q.title}
                style={{
                  paddingInlineStart: '1.15rem',
                  borderInlineStart: '1px solid var(--border-gold)',
                }}
              >
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--accent-gold)', letterSpacing: '0.16em', marginBottom: '0.45rem' }}>
                  {q.status}
                </div>
                <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0 0 0.55rem', color: 'var(--ink-ivory)' }}>
                  {q.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                  {q.body}
                </p>
              </div>
            ))}
          </div>

          {/* Sources & Next Gallery */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              paddingTop: '1.75rem',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-silver)', maxWidth: '640px' }}>
              <strong>{t('Primary Sources:', 'منابع اصلی:')}</strong>{' '}
              {t(
                'Planck Collaboration (A&A 2020); Event Horizon Telescope Collaboration (ApJL 2019, 2022); NASA/ESA/CSA STScI JWST Early Release Observations; Particle Data Group Astrophysical Constants.',
                'همکاری پلانک (A&A 2020)؛ همکاری تلسکوپ افق رویداد (ApJL 2019، 2022)؛ رصدهای نخستین جیمز وب (NASA/ESA/CSA STScI)؛ ثابت‌های اخترفیزیکی Particle Data Group.'
              )}
            </div>
            <Link to="/great-minds" className="museum-btn">
              <span>{t('Next: Architects of Reality (Einstein)', 'بعدی: معماران فیزیک و اینشتین')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
