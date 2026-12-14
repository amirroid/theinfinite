import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PLATES, ArchivePlate } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { RelativityExplorer } from '../components/simulations/RelativityExplorer';
import { EinsteinFieldExplorer } from '../components/simulations/EinsteinFieldExplorer';
import { useLanguage } from '../i18n/LanguageContext';

interface PioneerProfile {
  name: string;
  nameFa: string;
  dates: string;
  field: string;
  fieldFa: string;
  plate: ArchivePlate;
  discovery: string;
  discoveryFa: string;
  impact: string;
  impactFa: string;
  equation?: string;
}

const MIRABILIS_PAPERS = [
  {
    date: 'March 1905',
    dateFa: 'مارس ۱۹۰۵',
    title: 'Light Quanta & the Photoelectric Effect',
    titleFa: 'کوانتوم‌های نور و اثر فتوالکتریک',
    domain: 'Quantum Mechanics',
    domainFa: 'مکانیک کوانتومی',
    essence:
      'Proposed that electromagnetic energy exchanges in discrete packets (E = hν). This single step explained threshold frequencies in metal electron emission—and earned Einstein the 1921 Nobel Prize.',
    essenceFa:
      'نشان داد نور هنگام برهم‌کنش با ماده در بسته‌های گسسته انرژی (E = hν) مبادله می‌شود؛ ایده‌ای که معمای اثر فتوالکتریک را حل کرد و جایزه نوبل ۱۹۲۱ را برای او به ارمغان آورد.',
  },
  {
    date: 'May 1905',
    dateFa: 'مه ۱۹۰۵',
    title: 'Molecular Kinetics & Brownian Motion',
    titleFa: 'جنبش مولکولی و حرکت براونی',
    domain: 'Statistical Physics',
    domainFa: 'فیزیک آماری',
    essence:
      'Turned the erratic jitter of microscopic pollen grains into a quantitative thermometer for invisible water molecules—handing Jean Perrin the experimental proof that atoms are physically real.',
    essenceFa:
      'لرزش تصادفی ذرات معلق را به پیش‌بینی کمّی برخورد مولکول‌های نامرئی تبدیل کرد و راه را برای اثبات تجربی وجود فیزیکی اتم‌ها گشود.',
  },
  {
    date: 'June 1905',
    dateFa: 'ژوئن ۱۹۰۵',
    title: 'On the Electrodynamics of Moving Bodies',
    titleFa: 'درباره الکترودینامیک اجسام متحرک',
    domain: 'Special Relativity',
    domainFa: 'نسبیت خاص',
    essence:
      'Discarded Newton’s universal clockwork to keep Maxwell’s speed of light invariant for every inertial observer—forcing time intervals and spatial lengths to contract and dilate together.',
    essenceFa:
      'زمان مطلق نیوتن را کنار گذاشت تا سرعت نور در خلأ برای تمام ناظران لخت ثابت بماند؛ پیامد آن اتساع زمان و انقباض طول بود.',
  },
  {
    date: 'September 1905',
    dateFa: 'سپتامبر ۱۹۰۵',
    title: 'Mass–Energy Equivalence',
    titleFa: 'هم‌ارزی جرم و انرژی',
    domain: 'Relativistic Dynamics',
    domainFa: 'دینامیک نسبیتی',
    essence:
      'Demonstrated in three pages that a body radiating energy L loses inertial mass L/c², revealing rest mass itself as locked energy: E = mc².',
    essenceFa:
      'در مقاله‌ای سه صفحه‌ای نشان داد هر جسمی که انرژی L تابش کند، جرم لختش به اندازه L/c² کاهش می‌یابد و جرم سکون شکلی فشرده از انرژی است.',
  },
];

const EXPERIMENTAL_TESTS = [
  {
    year: '1859 / 1915',
    yearFa: '۱۸۵۹ / ۱۹۱۵',
    test: 'Anomalous Perihelion Advance of Mercury',
    testFa: 'تقدم غیرعادی حضیض خورشیدی عطارد',
    measurement: '43.0″ / century',
    measurementFa: '۴۳٫۰″ / قرن',
    detail:
      'Astronomers spent decades hunting a phantom planet inside Mercury’s orbit to explain a stubborn 43-arcsecond drift. Einstein’s 1915 equations produced 42.98″ per century on the first calculation.',
    detailFa:
      'اخترشناسان دهه‌ها به‌دنبال سیاره‌ای خیالی برای توجیه انحراف ۴۳ ثانیه قوسی مدار عطارد بودند؛ معادلات ۱۹۱۵ اینشتین عدد ۴۲.۹۸ ثانیه قوسی را بدون هیچ پارامتر تنظیمی استخراج کرد.',
  },
  {
    year: 'May 29, 1919',
    yearFa: '۲۹ مه ۱۹۱۹',
    test: 'Eddington & Dyson Solar Eclipse Expeditions',
    testFa: 'رصد خورشیدگرفتگی ادینگتون و دایسون',
    measurement: '1.75″ at solar limb',
    measurementFa: '۱٫۷۵″ در لبهٔ خورشید',
    detail:
      'Photographic plates exposed during totality on Príncipe and in Sobral recorded starlight bending around the Sun’s mass at twice the Newtonian prediction.',
    detailFa:
      'صفحات عکاسی ثبت‌شده هنگام کسوف کامل در جزیره پرینسیپ و سوبرال نشان داد نور ستارگان در لبه خورشید دو برابر پیش‌بینی نیوتنی خم می‌شود.',
  },
  {
    year: '1971 & Daily',
    yearFa: '۱۹۷۱ و روزانه',
    test: 'Airborne Atomic Clocks & Global Positioning (GPS)',
    testFa: 'ساعت‌های اتمی و سامانه موقعیت‌یاب جهانی (GPS)',
    measurement: '+38.7 μs / day net',
    measurementFa: '۳۸٫۷+ میکروثانیه / روز',
    detail:
      'Clocks orbiting 20,200 km above Earth tick 45.9 μs/day faster due to weaker gravity and 7.2 μs/day slower from orbital speed. Uncorrected, GPS navigation would drift ~11 km every single day.',
    detailFa:
      'ساعت‌های ماهواره‌های GPS به‌علت گرانش ضعیف‌تر ۴۵.۹ میکروثانیه در روز تندتر و به‌خاطر سرعت مداری ۷.۲ میکروثانیه کندتر کار می‌کنند؛ بدون تصحیح نسبیتی، خطای مکان‌یابی روزانه ۱۱ کیلومتر می‌شد.',
  },
  {
    year: 'Sept 14, 2015',
    yearFa: '۱۴ سپتامبر ۲۰۱۵',
    test: 'Direct Gravitational Wave Detection (LIGO GW150914)',
    testFa: 'آشکارسازی مستقیم امواج گرانشی در LIGO',
    measurement: 'Strain h ≈ 10⁻²¹',
    measurementFa: 'کرنش h ≈ 10⁻²¹',
    detail:
      'Four-kilometer laser arms in Hanford and Livingston shifted by less than a thousandth of a proton width as ripples from two colliding black holes washed through Earth.',
    detailFa:
      'بازوهای لیزری ۴ کیلومتری لایگو بر اثر عبور امواج ناشی از ادغام دو سیاه‌چاله در فاصله ۱.۳ میلیارد سال نوری، جابه‌جایی‌ای کوچک‌تر از یک‌هزارم قطر پروتون را ثبت کردند.',
  },
];

const TIER3_PIONEERS: PioneerProfile[] = [
  {
    name: 'James Clerk Maxwell',
    nameFa: 'جیمز کلرک ماکسول',
    dates: '1831–1879',
    field: 'Electromagnetism',
    fieldFa: 'الکترومغناطیس',
    plate: PLATES.maxwell,
    equation: 'c = \\frac{1}{\\sqrt{\\mu_0 \\varepsilon_0}}',
    discovery: 'Fused electricity, magnetism, and optics into four differential field equations, proving light is an electromagnetic wave.',
    discoveryFa: 'الکتریسیته، مغناطیس و نور را در چهار معادله دیفرانسیل پیوسته متحد کرد و نشان داد نور موجی الکترومغناطیسی است.',
    impact: 'Created the exact speed-of-light invariance puzzle that led Einstein to Special Relativity.',
    impactFa: 'تناقض ثابت‌بودن سرعت نور را ساخت که مستقیماً به نسبیت خاص ۱۹۰۵ انجامید.',
  },
  {
    name: 'Max Planck',
    nameFa: 'ماکس پلانک',
    dates: '1858–1947',
    field: 'Quantum Hypothesis',
    fieldFa: 'فرضیه کوانتوم',
    plate: PLATES.planck,
    equation: 'E = h\\nu',
    discovery: 'Resolved blackbody thermal radiation in 1900 by stipulating that oscillators emit and absorb energy in discrete multiples of hν.',
    discoveryFa: 'در سال ۱۹۰۰ برای حل فاجعه فرابنفش تابش جسم سیاه، گسسته‌بودن مبادله انرژی را در مضرب‌های hν پیشنهاد داد.',
    impact: 'Introduced Planck’s constant h, setting the fundamental grain scale of the quantum world.',
    impactFa: 'ثابت پلانک h را معرفی کرد و بنیان‌گذار عصر کوانتوم شد.',
  },
  {
    name: 'Niels Bohr',
    nameFa: 'نیلز بور',
    dates: '1885–1962',
    field: 'Atomic Quantum Theory',
    fieldFa: 'ساختار اتمی و کوانتوم',
    plate: PLATES.bohr,
    discovery: 'Quantized electron angular momentum in 1913 to explain discrete atomic hydrogen spectra and articulated quantum complementarity.',
    discoveryFa: 'با کوانتش تکانه زاویه‌ای الکترون در سال ۱۹۱۳ خطوط طیفی هیدروژن را توضیح داد و اصل مکملیت را طرح کرد.',
    impact: 'Led the Copenhagen school and served as Einstein’s lifelong philosophical sparring partner.',
    impactFa: 'مکتب کپنهاگ را بنیان گذاشت و مهم‌ترین هم‌بحث فلسفی اینشتین درباره واقعیت کوانتومی بود.',
  },
  {
    name: 'Emmy Noether',
    nameFa: 'امی نوتر',
    dates: '1882–1935',
    field: 'Symmetry & Conservation',
    fieldFa: 'تقارن و قوانین بقا',
    plate: PLATES.noether,
    discovery: 'Proved in 1918 that every continuous symmetry of a physical system’s action yields an exact conservation law.',
    discoveryFa: 'در سال ۱۹۱۸ اثبات کرد هر تقارن پیوسته در قوانین طبیعت به یک قانون بقای دقیق (انرژی، تکانه یا بار) متناظر است.',
    impact: 'Resolved local energy-conservation paradoxes in General Relativity and underpins all modern gauge theories.',
    impactFa: 'معمای بقای انرژی در نسبیت عام را حل کرد و ستون فقرات نظریه میدان‌های مدرن شد.',
  },
  {
    name: 'Edwin Hubble',
    nameFa: 'ادوین هابل',
    dates: '1889–1953',
    field: 'Observational Cosmology',
    fieldFa: 'کیهان‌شناسی رصدی',
    plate: PLATES.hubble,
    equation: 'v = H_0 d',
    discovery: 'Measured Cepheid stars in Andromeda (1924) proving galaxies exist beyond the Milky Way, then charted the linear redshift–distance law (1929).',
    discoveryFa: 'با رصد ستارگان متغیر قیفاووسی ثابت کرد کهکشان‌ها بیرون از راه شیری قرار دارند و قانون انبساط خطی کیهان را تدوین کرد.',
    impact: 'Multiplied the known cosmic scale and placed Big Bang cosmology on observational bedrock.',
    impactFa: 'ابعاد شناخته‌شده جهان را دگرگون کرد و کیهان‌شناسی رصدی را پایه‌گذاری نمود.',
  },
  {
    name: 'Georges Lemaître',
    nameFa: 'ژرژ لومتر',
    dates: '1894–1966',
    field: 'Relativistic Cosmology',
    fieldFa: 'کیهان‌شناسی نسبیتی',
    plate: PLATES.lemaitre,
    discovery: 'Derived cosmic expansion directly from Einstein’s field equations (1927) and proposed the “Primeval Atom” origin (1931).',
    discoveryFa: 'انبساط فضا را در سال ۱۹۲۷ مستقیماً از معادلات میدان اینشتین استخراج کرد و ایده «اتم نخستین» (بیگ‌بنگ) را طرح نمود.',
    impact: 'Anticipated Hubble’s velocity–distance relation and seeded hot Big Bang physics.',
    impactFa: 'پیش از هابل انبساط کیهان را پیش‌بینی کرد و پایه‌گذار نظریه مه‌بانگ شد.',
  },
  {
    name: 'Richard P. Feynman',
    nameFa: 'ریچارد فاینمن',
    dates: '1918–1988',
    field: 'Quantum Electrodynamics',
    fieldFa: 'الکترودینامیک کوانتومی',
    plate: PLATES.feynman,
    discovery: 'Recast quantum mechanics as a “sum over all histories” path integral and invented Feynman diagrams for subatomic scattering.',
    discoveryFa: 'مکانیک کوانتومی را با انتگرال مسیر بازفرمول‌بندی کرد و نمودارهای فاینمن را برای برهم‌کنش ذرات ابداع نمود.',
    impact: 'Helped build renormalized QED, predicting the electron’s magnetic anomaly to parts per billion.',
    impactFa: 'الکترودینامیک کوانتومی را به دقیق‌ترین نظریه آزمایش‌شده تاریخ علم تبدیل کرد.',
  },
  {
    name: 'Stephen Hawking',
    nameFa: 'استیون هاوکینگ',
    dates: '1942–2018',
    field: 'Black Hole Thermodynamics',
    fieldFa: 'ترمودینامیک سیاه‌چاله‌ها',
    plate: PLATES.hawking,
    equation: 'T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}',
    discovery: 'Combined quantum field theory with curved horizons in 1974 to show black holes emit thermal radiation and slowly evaporate.',
    discoveryFa: 'با ترکیب نظریه میدان کوانتومی و افق رویداد نشان داد سیاه‌چاله‌ها تابش گرمایی گسیل می‌کنند و دما و آنتروپی دارند.',
    impact: 'Connected gravity, quantum mechanics, and thermodynamics—leaving behind the Information Paradox.',
    impactFa: 'پیوندی عمیق میان گرانش، کوانتوم و ترمودینامیک آشکار کرد و پارادوکس اطلاعات را پیش کشید.',
  },
];

export const GreatMindsPage: React.FC = () => {
  const { t } = useLanguage();
  const [tier3Filter, setTier3Filter] = useState<'all' | 'relativity-cosmos' | 'quantum-em'>('all');

  const visibleTier3 = TIER3_PIONEERS.filter((p) => {
    if (tier3Filter === 'all') return true;
    const isCosmos = ['Edwin Hubble', 'Georges Lemaître', 'Stephen Hawking', 'Emmy Noether'].includes(p.name);
    return tier3Filter === 'relativity-cosmos' ? isCosmos : !isCosmos;
  });

  return (
    <div>
      {/* Opening Architectural Header */}
      <section
        style={{
          padding: '5.5rem 0 4rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 78% 24%, rgba(212, 169, 106, 0.09), transparent 52%), var(--bg-void)',
        }}
      >
        <div className="museum-container">
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Gallery 03 · Priority Archive of Physics', 'تالار ۰۳ · بایگانی رده‌بندی‌شده معماران فیزیک')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('Architects of Reality', 'معمارانِ واقعیت')}
            accentWord={t('Reality', 'واقعیت')}
            active={true}
            style={{ maxWidth: '860px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '720px' }}>
              {t(
                'Physics advances when a solitary equation breaks centuries of intuition. This gallery is ordered by historical impact—anchoring on Albert Einstein’s geometric revolution, followed by the four primary pillars and the eight architects who built modern theory.',
                'فیزیک زمانی دگرگون می‌شود که یک معادله شهود چندصدساله را درهم بشکند. این تالار بر اساس وزن تاریخی و بنیادی مرتب شده است: از انقلاب فضا-زمانی آلبرت اینشتین در صدر، تا چهار ستون اصلی و هشت معمار دیگر علم نوین.'
              )}
            </p>
          </KineticBlock>
        </div>
      </section>

      {/* Sticky Priority Tier Navigation */}
      <nav aria-label="Scientist Priority Tiers" className="chapter-anchor-nav">
        <div
          className="museum-container"
          style={{ display: 'flex', gap: '1.75rem', overflowX: 'auto', padding: '0.85rem clamp(1.25rem, 4vw, 3.75rem)' }}
        >
          <a href="#tier-1-einstein" className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--accent-gold)', whiteSpace: 'nowrap' }}>
            {t('TIER I · ALBERT EINSTEIN (CENTERPIECE)', 'ردیف اول · آلبرت اینشتین (محور اصلی)')}
          </a>
          <a href="#tier-2-pillars" className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-parchment)', whiteSpace: 'nowrap' }}>
            {t('TIER II · NEWTON · CURIE · HEISENBERG · TESLA', 'ردیف دوم · نیوتن · کوری · هایزنبرگ · تسلا')}
          </a>
          <a href="#tier-3-architects" className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-parchment)', whiteSpace: 'nowrap' }}>
            {t('TIER III · EIGHT FOUNDATIONAL MINDS', 'ردیف سوم · هشت پیشگام بنیادین')}
          </a>
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* TIER I — CENTERPIECE MONUMENT: ALBERT EINSTEIN                            */}
      {/* ========================================================================= */}
      <section id="tier-1-einstein" style={{ padding: '5.5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'center', marginBottom: '4rem' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <EpistemicBadge status="historical" detail={t('Priority I · 1879–1955', 'اولویت نخست · ۱۸۷۹–۱۹۵۵')} />
                <EpistemicBadge status="established" detail={t('Spacetime & Gravitation', 'فضا-زمان و گرانش')} />
              </div>
              <KineticHeadline
                text={t('Albert Einstein: Geometry as Destiny', 'آلبرت اینشتین: هندسه به مثابه سرنوشت')}
                accentWord={t('Geometry', 'هندسه')}
                scrollTriggered
                style={{ marginBottom: '1.35rem' }}
              />
              <KineticBlock scrollTriggered delay={0.1}>
                <div className="editorial-body">
                  <p>
                    {t(
                      'At sixteen in Aarau, Albert Einstein imagined chasing a beam of light at velocity c—realizing that a frozen electromagnetic wave would violate Maxwell’s laws. Years later, working eight-hour shifts as a Third-Class Technical Expert at the Bern Patent Office, he dismantled absolute space and time in four papers published during 1905.',
                      'در شانزده‌سالگی در آرائو، آلبرت اینشتین از خود پرسید اگر هم‌پای پرتو نور بدود چه می‌بیند؛ موجی ایستاده که با معادلات ماکسول در تضاد بود. سال‌ها بعد، در حالی که روزی هشت ساعت در اداره ثبت اختراعات برن پرونده بررسی می‌کرد، در چهار مقاله سال ۱۹۰۵ زمان مطلق و مکان سفت‌وسخت نیوتنی را درهم شکست.'
                    )}
                  </p>
                  <p>
                    {t(
                      'In 1907, a second image struck him—what he called “the happiest thought of my life”: a painter falling from a roof feels no weight. Free fall erases local gravity, proving gravity is not a force tugging through flat emptiness, but the four-dimensional curvature of spacetime itself.',
                      'در سال ۱۹۰۷ جرقه‌ای که آن را «شادترین فکر زندگی‌ام» نامید به ذهنش زد: کسی که در حال سقوط آزاد است وزنی حس نمی‌کند. سقوط آزاد گرانش موضعی را محو می‌کند؛ یعنی گرانش نیرویی کشنده در خلأ نیست، بلکه خمیدگی خود بافت فضا-زمان است.'
                    )}
                  </p>
                </div>
              </KineticBlock>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <KineticBlock scrollTriggered delay={0.14}>
                <MuseumPlate
                  {...PLATES.einstein1921}
                  alt={PLATES.einstein1921.title}
                  aspectRatio="4 / 5"
                  objectPosition="center top"
                />
              </KineticBlock>
            </div>
          </div>

          {/* 1905 Annus Mirabilis Ledger */}
          <div style={{ marginBottom: '4.5rem' }}>
            <div className="eyebrow" style={{ marginBottom: '1.25rem' }}>
              {t('1905 Annus Mirabilis · Bern Patent Office', 'سال معجزه ۱۹۰۵ · اداره ثبت اختراعات برن')}
            </div>
            <div style={{ borderTop: '1px solid var(--border-strong)' }}>
              {MIRABILIS_PAPERS.map((p, idx) => (
                <div
                  key={p.date}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(170px, 230px) 1fr',
                    gap: '1.5rem',
                    padding: '1.5rem 0',
                    borderBottom: '1px solid var(--border-hairline)',
                    alignItems: 'baseline',
                  }}
                >
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)' }}>
                      0{idx + 1} · {t(p.date, p.dateFa)}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-silver)', marginTop: '0.2rem' }}>
                      {t(p.domain, p.domainFa)}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-serif" style={{ fontSize: '1.42rem', margin: '0 0 0.4rem', color: 'var(--ink-ivory)' }}>
                      {t(p.title, p.titleFa)}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.91rem', color: 'var(--ink-parchment)', lineHeight: 1.7, maxWidth: '62ch' }}>
                      {t(p.essence, p.essenceFa)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Special & General Relativity Apparatuses */}
          <div style={{ display: 'grid', gap: '3rem', marginBottom: '4.5rem' }}>
            <RelativityExplorer />
            <EinsteinFieldExplorer />
          </div>

          {/* Empirical Proofs + Solvay Unanswered Questions */}
          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7', borderTop: '1px solid var(--border-strong)' }}>
              <div className="eyebrow" style={{ margin: '1.5rem 0 1rem' }}>
                {t('Empirical Verdict · 1915 to LIGO', 'داوری تجربه · از ۱۹۱۵ تا لایگو')}
              </div>
              {EXPERIMENTAL_TESTS.map((item) => (
                <div key={item.test} style={{ padding: '1.35rem 0', borderBottom: '1px solid var(--border-hairline)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)' }}>{t(item.year, item.yearFa)}</span>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-blue)' }}>{t(item.measurement, item.measurementFa)}</span>
                  </div>
                  <h4 className="font-serif" style={{ fontSize: '1.35rem', margin: '0 0 0.45rem', color: 'var(--ink-ivory)' }}>
                    {t(item.test, item.testFa)}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                    {t(item.detail, item.detailFa)}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ gridColumn: 'span 5', display: 'grid', gap: '1.5rem' }}>
              <MuseumPlate
                {...PLATES.eclipse1919}
                alt={PLATES.eclipse1919.title}
              />
              <MuseumPlate
                {...PLATES.solvay1927}
                alt={PLATES.solvay1927.title}
                note="1927 Solvay Conference: Einstein and Bohr debated quantum completeness—a tension that still separates General Relativity from Quantum Field Theory."
                noteFa="کنفرانس سولوی ۱۹۲۷: نبرد فکری اینشتین و بور بر سر تمامیت مکانیک کوانتومی؛ شکافی که تا امروز میان نسبیت عام و نظریه میدان کوانتومی باقی است."
              />
            </div>
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* ========================================================================= */}
      {/* TIER II — PRIMARY PILLARS (NEWTON, CURIE, HEISENBERG, TESLA)              */}
      {/* ========================================================================= */}
      <section id="tier-2-pillars" style={{ padding: '5.5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ marginBottom: '3.5rem' }}>
            <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
              {t('Tier II · Four Primary Pillars', 'ردیف دوم · چهار ستون بنیادین فیزیک')}
            </div>
            <KineticHeadline
              text={t('Motion, Nucleus, Uncertainty & Current', 'حرکت، هسته، عدم قطعیت و جریان')}
              accentWord={t('Uncertainty', 'عدم')}
              scrollTriggered
            />
          </div>

          {/* 1. Isaac Newton */}
          <div className="grid-editorial-2" style={{ alignItems: 'center', marginBottom: '5rem' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent-gold)', letterSpacing: '0.16em', marginBottom: '0.6rem' }}>
                {t('PILLAR 01 · 1642–1727', 'ستون ۰۱ · ۱۶۴۲–۱۷۲۷')}
              </div>
              <KineticHeadline
                text={t('Isaac Newton: The Clockwork Calculus', 'آیزاک نیوتن: حسابان و مکانیک سماوی')}
                accentWord={t('Clockwork', 'حسابان')}
                scrollTriggered
                style={{ marginBottom: '1rem' }}
              />
              <div className="editorial-body">
                <p>
                  {t(
                    'In Principia (1687), Newton linked an apple’s drop to the Moon’s orbit using three laws of motion, calculus, and universal gravitation. Yet Newton never claimed to know how gravity reached instantly across empty space—writing “Hypotheses non fingo.” In weak fields and slow speeds, Einstein’s equations collapse smoothly back into Newton’s law.',
                    'نیوتن در پرینکیپیا (۱۶۸۷) سقوط سیب را با مدار ماه زیر یک قانون گرانش عمومی و حساب دیفرانسیل متحد کرد. با این حال، در سرعت‌های پایین و گرانش ضعیف، معادلات اینشتین دقیقاً به فرمول نیوتن بازمی‌گردند.'
                  )}
                </p>
              </div>
              <MathFormula tex="\mathbf{F} = \frac{d\mathbf{p}}{dt}, \qquad F = G\frac{m_1 m_2}{r^2}" display />
            </div>
            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                {...PLATES.newton1689}
                alt={PLATES.newton1689.title}
                aspectRatio="4 / 5"
                objectPosition="center top"
              />
            </div>
          </div>

          {/* 2. Marie Curie */}
          <div className="grid-editorial-2" style={{ alignItems: 'center', marginBottom: '5rem' }}>
            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                {...PLATES.curie}
                alt={PLATES.curie.title}
                aspectRatio="4 / 5"
                objectPosition="center top"
              />
            </div>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent-gold)', letterSpacing: '0.16em', marginBottom: '0.6rem' }}>
                {t('PILLAR 02 · 1867–1934 · TWO NOBEL PRIZES', 'ستون ۰۲ · ۱۸۶۷–۱۹۳۴ · دو جایزهٔ نوبل')}
              </div>
              <KineticHeadline
                text={t('Marie Skłodowska Curie: Inside the Atom', 'ماری کوری: راز درونی اتم و پرتوزایی')}
                accentWord={t('Atom', 'پرتوزایی')}
                scrollTriggered
                style={{ marginBottom: '1rem' }}
              />
              <div className="editorial-body">
                <p>
                  {t(
                    'Inside a drafty Paris shed, Marie Curie measured uranium ionization with a piezoelectric quartz electrometer and proved that radioactivity belongs to the atom itself, untouched by chemistry or heat. Refining tons of pitchblende ore by hand, she isolated polonium and radium—becoming the first person to earn Nobel Prizes in two distinct sciences (Physics 1903, Chemistry 1911).',
                    'ماری کوری در کارگاهی سرد در پاریس نشان داد شدت تابش اورانیوم تنها به مقدار اتم آن وابسته است و نه واکنش‌های شیمیایی؛ کشفی که نشان داد اتم ساختار درونی دارد. او با استخراج پولونیوم و رادیوم، نخستین فردی شد که دو جایزه نوبل در دو علم متفاوت (فیزیک ۱۹۰۳ و شیمی ۱۹۱۱) دریافت کرد.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* 3 & 4. Heisenberg & Tesla Quick Pillars */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2.5rem',
              borderTop: '1px solid var(--border-strong)',
              paddingTop: '3rem',
            }}
          >
            <div style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
              <MuseumPlate
                {...PLATES.heisenberg}
                alt={PLATES.heisenberg.title}
                aspectRatio="16 / 10"
                objectPosition="center 20%"
              />
              <div>
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--accent-blue)', letterSpacing: '0.14em' }}>
                  {t('PILLAR 03 · 1901–1976', 'ستون ۰۳ · ۱۹۰۱–۱۹۷۶')}
                </div>
                <h3 className="font-display" style={{ fontSize: '1.85rem', margin: '0.25rem 0 0.5rem', color: 'var(--ink-ivory)' }}>
                  {t('Werner Heisenberg', 'ورنر هایزنبرگ')}
                </h3>
                <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                  {t(
                    'Formulated matrix mechanics (1925) and proved σₓσₚ ≥ ħ/2—an inherent Fourier property of matter waves rather than sensor error.',
                    'بنیان‌گذار مکانیک ماتریسی (۱۹۲۵) و اصل عدم قطعیت؛ محدودیتی ذاتی در سرشت موجی ماده و نه خطای ابزار اندازه‌گیری.'
                  )}
                </p>
                <Link to="/quantum" className="museum-btn-ghost">
                  <span>{t('Explore Quantum Wave-Packet', 'ورود به تالار کوانتوم')}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
              <MuseumPlate
                {...PLATES.teslaColorado}
                alt={PLATES.teslaColorado.title}
                aspectRatio="16 / 10"
                objectPosition="center 25%"
              />
              <div>
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--electric-copper)', letterSpacing: '0.14em' }}>
                  {t('PILLAR 04 · 1856–1943', 'ستون ۰۴ · ۱۸۵۶–۱۹۴۳')}
                </div>
                <h3 className="font-display" style={{ fontSize: '1.85rem', margin: '0.25rem 0 0.5rem', color: 'var(--ink-ivory)' }}>
                  {t('Nikola Tesla', 'نیکولا تسلا')}
                </h3>
                <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                  {t(
                    'Conceived the rotating magnetic field and polyphase AC induction motor, scaling alternating-current transmission with George Westinghouse.',
                    'مبدع میدان مغناطیسی دوار، موتور القایی چندفاز و سیم‌پیچ تشدیدکننده ولتاژ بالا برای انتقال جریان متناوب.'
                  )}
                </p>
                <Link to="/electric-age" className="museum-btn-ghost">
                  <span>{t('Enter 3D Electric Age', 'ورود به آزمایشگاه سه‌بعدی الکتریسیته')}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* ========================================================================= */}
      {/* TIER III — EIGHT FOUNDATIONAL ARCHITECTS (FILTERABLE CHRONOLOGICAL INDEX) */}
      {/* ========================================================================= */}
      <section id="tier-3-architects" style={{ padding: '5.5rem 0' }}>
        <div className="museum-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2.75rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                {t('Tier III · Eight Foundational Architects', 'ردیف سوم · هشت معمار بنیادین')}
              </div>
              <KineticHeadline
                text={t('Symmetry, Quanta & Cosmic Expansion', 'تقارن، کوانتا و انبساط کیهانی')}
                accentWord={t('Symmetry', 'تقارن')}
                scrollTriggered
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { id: 'all' as const, en: 'All (8)', fa: 'همه (۸)' },
                { id: 'relativity-cosmos' as const, en: 'Symmetry & Cosmos', fa: 'تقارن و کیهان' },
                { id: 'quantum-em' as const, en: 'Fields & Quanta', fa: 'میدان و کوانتوم' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="museum-btn-ghost"
                  data-active={tier3Filter === f.id}
                  onClick={() => setTier3Filter(f.id)}
                >
                  {t(f.en, f.fa)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-strong)' }}>
            {visibleTier3.map((p, idx) => (
              <article
                key={p.name}
                className="pioneer-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '44px 136px 1fr',
                  gap: 'clamp(1.25rem, 3vw, 2.5rem)',
                  padding: '2.1rem 0',
                  borderBottom: '1px solid var(--border-hairline)',
                  alignItems: 'center',
                }}
              >
                <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-gold)' }}>
                  0{idx + 1}
                </span>
                <div style={{ aspectRatio: '4 / 5', overflow: 'hidden', background: '#040507', border: '1px solid var(--border-hairline)' }}>
                  <img
                    src={p.plate.src}
                    alt={p.name}
                    loading="lazy"
                    className="archival-photo"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }}
                  />
                </div>
                <div>
                  <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--accent-gold)', letterSpacing: '0.14em', marginBottom: '0.3rem' }}>
                    {p.dates} · {t(p.field, p.fieldFa)}
                  </div>
                  <h3 className="font-display" style={{ fontSize: 'clamp(1.55rem, 2.4vw, 2.05rem)', margin: '0 0 0.55rem', color: 'var(--ink-ivory)', lineHeight: 1.15 }}>
                    {t(p.name, p.nameFa)}
                  </h3>
                  {p.equation && (
                    <div style={{ marginBottom: '0.55rem' }}>
                      <MathFormula tex={p.equation} />
                    </div>
                  )}
                  <p style={{ margin: '0 0 0.4rem', fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.68, maxWidth: '64ch' }}>
                    {t(p.discovery, p.discoveryFa)}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-silver)', lineHeight: 1.62, maxWidth: '64ch' }}>
                    {t(p.impact, p.impactFa)}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <style>{`
            @media (max-width: 720px) {
              .pioneer-row {
                grid-template-columns: 1fr !important;
                gap: 1rem !important;
              }
            }
          `}</style>
        </div>
      </section>
    </div>
  );
};
