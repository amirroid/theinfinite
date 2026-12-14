import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PLATES } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { UncertaintyExplorer } from '../components/simulations/UncertaintyExplorer';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

export const QuantumPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          padding: '6.5rem 0 4.5rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 22% 28%, rgba(106, 161, 232, 0.11), transparent 52%), var(--bg-void)',
        }}
      >
        <div className="museum-container">
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Phenomena · Subatomic Reality', 'پدیده‌ها · واقعیت زیراتمی')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('The Quantum World', 'جهانِ کوانتومی')}
            accentWord={t('Quantum', 'کوانتومی')}
            active={true}
            style={{ maxWidth: '820px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '720px' }}>
              {t(
                'At atomic scales, classical trajectories dissolve. Energy trades in integer packets, electrons propagate as interfering probability waves, and sharpening position inherently smears momentum.',
                'در مقیاس اتم، مسیرهای کلاسیک فرو می‌ریزند. انرژی در بسته‌های گسسته مبادله می‌شود، الکترون‌ها چون امواج تداخل‌کننده احتمال منتشر می‌شوند و تعیین دقیق مکان، تکانه را پخش می‌کند.'
              )}
            </p>
          </KineticBlock>
        </div>
      </section>

      {/* Werner Heisenberg & Uncertainty Principle */}
      <section style={{ padding: '5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start', marginBottom: '3rem' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                <EpistemicBadge status="established" detail={t('Quantum Mechanics & QED', 'مکانیک کوانتومی و QED')} />
                <EpistemicBadge status="open" detail={t('Measurement Problem & Interpretations', 'مسئلهٔ اندازه‌گیری و تفسیرهای کوانتومی')} />
              </div>
              <KineticHeadline
                text={t('Werner Heisenberg & The Uncertainty Principle', 'ورنر هایزنبرگ و اصل عدم قطعیت')}
                accentWord={t('Uncertainty', 'قطعیت')}
                scrollTriggered
                style={{ marginBottom: '1.3rem' }}
              />
              <div className="editorial-body">
                {t('en', 'fa') === 'en' ? (
                  <>
                    <p>
                      In June 1925, recovering from severe hay fever on the treeless North Sea island of Helgoland, the
                      twenty-three-year-old physicist <strong>Werner Heisenberg</strong> discarded classical electron orbits
                      altogether. Reasoning that physics should deal strictly with observable spectral transitions, he
                      invented <strong>matrix mechanics</strong>—where position and momentum no longer commute (
                      <MathFormula tex="xp \neq px" />). Max Born and Pascual Jordan quickly recognized the mathematical
                      machinery as matrices, establishing the first complete formulation of quantum mechanics.
                    </p>
                    <p>
                      Two years later, in 1927, Heisenberg unveiled his <strong>Uncertainty Principle</strong> (
                      <em>Unschärferelation</em>), rigorously formalized by Earle Hesse Kennard and Hermann Weyl as:
                    </p>
                    <MathFormula
                      tex="\sigma_x \, \sigma_p \ge \frac{\hbar}{2}, \qquad \text{where } \hbar = \frac{h}{2\pi}"
                      display
                      label="Kennard–Heisenberg inequality for standard deviations of position (x) and momentum (p)."
                    />
                    <p>
                      <strong>Not Merely an Instrument Flaw:</strong> Although Heisenberg initially illustrated the idea
                      with a gamma-ray microscope thought experiment, the uncertainty relation is <em>not</em> caused by
                      clumsy measuring apparatus disturbing an otherwise well-defined particle. In quantum mechanics, a
                      particle is described by a complex wave function <MathFormula tex="\psi(x)" /> whose momentum
                      representation <MathFormula tex="\tilde{\psi}(p)" /> is its Fourier transform. A mathematically narrow
                      spike in space inherently requires a wide superposition of wavelengths—and hence momenta.
                    </p>
                    <p>
                      Heisenberg received the <strong>1932 Nobel Prize in Physics</strong> for the creation of quantum
                      mechanics. Today, quantum electrodynamics (QED) and quantum mechanics underlie semiconductors, lasers,
                      atomic clocks, MRI, and the Standard Model—while debates over wave-function collapse (Copenhagen vs.
                      Everettian Many-Worlds vs. decoherence) remain an active philosophical and foundational frontier.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      در ژوئن ۱۹۲۵، فیزیک‌دان بیست‌وسه‌ساله <strong>ورنر هایزنبرگ</strong> هنگام نقاهت از آلرژی فصلی در جزیرهٔ
                      بی‌درخت هلگولند در دریای شمال، مدارهای کلاسیک الکترون را به‌کلی کنار گذاشت. با این استدلال که فیزیک باید تنها
                      به گذارهای طیفیِ قابل مشاهده بپردازد، <strong>مکانیک ماتریسی</strong> را ابداع کرد—جایی که مکان و تکانه دیگر
                      جابه‌جایی‌پذیر نیستند (<MathFormula tex="xp \neq px" />). ماکس بورن و پاسکوال جوردن بلافاصله دریافتند که
                      این ساختار ریاضی همان ماتریس‌هاست و نخستین صورت‌بندی کامل مکانیک کوانتومی شکل گرفت.
                    </p>
                    <p>
                      دو سال بعد در ۱۹۲۷، هایزنبرگ <strong>اصل عدم قطعیت</strong> را آشکار ساخت که کنارد و ویل آن را به شکل دقیق
                      زیر صورت‌بندی کردند:
                    </p>
                    <MathFormula
                      tex="\sigma_x \, \sigma_p \ge \frac{\hbar}{2}, \qquad \text{where } \hbar = \frac{h}{2\pi}"
                      display
                      label="نامساوی کنارد–هایزنبرگ برای انحراف معیار مکان (x) و تکانه (p)."
                    />
                    <p>
                      <strong>صرفاً نقص ابزار اندازه‌گیری نیست:</strong> اگرچه هایزنبرگ در ابتدا این ایده را با آزمایش فکری میکروسکوپ
                      پرتو گاما توضیح داد، اما رابطهٔ عدم قطعیت ناشی از اختلالِ دستگاه اندازه‌گیری در ذره‌ای با مسیر مشخص <em>نیست</em>.
                      در مکانیک کوانتومی، ذره با تابع موج مختلط <MathFormula tex="\psi(x)" /> توصیف می‌شود که نمایش تکانه‌ای آن{' '}
                      <MathFormula tex="\tilde{\psi}(p)" /> تبدیل فوریهٔ همین تابع است: قله‌ای باریک در فضا ناگزیر به برهم‌نهی گسترده‌ای
                      از طول‌موج‌ها—و در نتیجه تکانه‌ها—نیاز دارد.
                    </p>
                    <p>
                      هایزنبرگ در سال <strong>۱۹۳۲ جایزهٔ نوبل فیزیک</strong> را دریافت کرد. امروزه الکترودینامیک کوانتومی و مکانیک
                      کوانتومی زیربنای نیمه‌رساناها، لیزرها، ساعت‌های اتمی، تصویربرداری MRI و مدل استاندارد هستند—در حالی که مناظره
                      بر سر فروریزش تابع موج (تفسیر کپنهاگ، جهان‌های موازی اورت و ناهمدوسی) همچنان مرزی زنده و گشوده است.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div style={{ gridColumn: 'span 5', display: 'grid', gap: '1.5rem' }}>
              <MuseumPlate
                {...PLATES.heisenberg}
                alt={PLATES.heisenberg.title}
                aspectRatio="4 / 5"
                objectPosition="center top"
              />
            </div>
          </div>

          <UncertaintyExplorer />
        </div>
      </section>

      <AnimatedHairline />

      {/* Three Pillars of the Quantum Revolution */}
      <section style={{ padding: '4.5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ marginBottom: '2rem' }}>
            <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
              {t('Foundational Equations', 'معادلات بنیادین')}
            </div>
            <h2 className="section-heading">
              {t('How Classical Continuity Fractured', 'چگونه پیوستگی کلاسیک درهم شکست')}
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '2rem',
              borderTop: '1px solid var(--border-strong)',
              paddingTop: '2rem',
            }}
          >
            {[
              {
                year: t('1900 · Max Planck', '۱۹۰۰ · ماکس پلانک'),
                title: t('Discrete Energy Quanta', 'بسته‌های گسستهٔ انرژی'),
                tex: 'E = h\\nu',
                desc: t(
                  'Resolved the blackbody ultraviolet catastrophe by proposing electromagnetic energy is exchanged in integer packets proportional to frequency.',
                  'با پیشنهاد اینکه انرژی الکترومغناطیسی تنها در بسته‌های گسسته و متناسب با بسامد مبادله می‌شود، فاجعهٔ فرابنفش تابش جسم سیاه را حل کرد.'
                ),
              },
              {
                year: t('1924 · Louis de Broglie', '۱۹۲۴ · لویی دو بروی'),
                title: t('Matter Waves', 'امواج مادی'),
                tex: '\\lambda = \\frac{h}{p}',
                desc: t(
                  'Proposed every massive particle carries an associated wavelength inversely proportional to its momentum—confirmed via electron diffraction in 1927.',
                  'پیشنهاد کرد هر ذرهٔ جرم‌دار دارای طول‌موجی متناسب با عکس تکانهٔ خود است—پدیده‌ای که در سال ۱۹۲۷ با پراش الکترون تأیید شد.'
                ),
              },
              {
                year: t('1926 · Erwin Schrödinger', '۱۹۲۶ · اروین شرودینگر'),
                title: t('Wave-Function Evolution', 'تحول تابع موج'),
                tex: 'i\\hbar\\frac{\\partial \\Psi}{\\partial t} = \\hat{H}\\Psi',
                desc: t(
                  'Deterministically evolves the quantum probability amplitude Ψ(r,t), whose squared modulus |Ψ|² yields measurement probabilities (Born rule).',
                  'دامنهٔ احتمال کوانتومی Ψ(r,t) را به‌طور قطعی در زمان پیش می‌برد؛ مجذور قدرمطلق آن یعنی |Ψ|² احتمال نتایج اندازه‌گیری را می‌دهد.'
                ),
              },
            ].map((card) => (
              <div
                key={card.title}
                style={{
                  paddingInlineStart: '1.15rem',
                  borderInlineStart: '1px solid var(--border-gold)',
                }}
              >
                <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--accent-gold)', letterSpacing: '0.14em', marginBottom: '0.35rem' }}>
                  {card.year}
                </div>
                <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0 0 0.65rem', color: 'var(--ink-ivory)' }}>
                  {card.title}
                </h3>
                <div style={{ padding: '0.65rem 0', borderTop: '1px solid var(--border-hairline)', borderBottom: '1px solid var(--border-hairline)', marginBottom: '0.8rem' }}>
                  <MathFormula tex={card.tex} />
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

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
              <strong>{t('Primary Sources:', 'منابع اصلی:')}</strong>{' '}
              {t(
                'Heisenberg (Z. Phys. 1925, 1927); Nobel Prize Archives (1932); CERN Quantum Foundations; Max Planck Society Historical Archives.',
                'هایزنبرگ (Z. Phys. 1925, 1927)؛ آرشیو بنیاد نوبل (۱۹۳۲)؛ مبانی کوانتومی سرن (CERN)؛ آرشیو تاریخی انجمن ماکس پلانک.'
              )}
            </div>
            <Link to="/waves" className="museum-btn">
              <span>{t('Next: Waves, Sound & Frequency Generator', 'بعدی: امواج، صدا و مولد فرکانس')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
