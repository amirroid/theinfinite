import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PLATES } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { ElectricAgeLab } from '../components/simulations/ElectricAgeLab';
import { ElectricAgeStage3D } from '../scene3d/ElectricAgeStage3D';
import { AnimatedHairline, KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

const ELECTRIC_PRINCIPLES = [
  {
    title: 'Charge, Potential & Ohm’s Law',
    titleFa: 'بار الکتریکی، پتانسیل و قانون اهم',
    tex: 'V = I R, \\qquad C = \\frac{Q}{V}',
    body: 'Electric charge creates conservative electrostatic fields; electric potential (voltage, V) is work per unit charge. Current I flows proportionally to voltage across ohmic conductors (R), while capacitors store energy in electric fields between plates.',
    bodyFa: 'بار الکتریکی میدان‌های الکترواستاتیکی پایستار پدید می‌آورد؛ پتانسیل الکتریکی (ولتاژ V) کارِ انجام‌شده بر واحد بار است. جریان I در رسانای اهمی متناسب با ولتاژ برقرار می‌شود و خازن‌ها انرژی را در میدان الکتریکی میان صفحه‌ها ذخیره می‌کنند.',
  },
  {
    title: 'Electromagnetic Induction',
    titleFa: 'القا‌ی الکترومغناطیسی',
    tex: '\\mathcal{E} = -N\\frac{d\\Phi_B}{dt}',
    body: 'Discovered by Michael Faraday (1831), a changing magnetic flux Φ_B through a conductor induces an electromotive force (Lenz’s minus sign expresses energy conservation). This is the operating heart of electric generators and transformers.',
    bodyFa: 'کشف‌شده توسط مایکل فارادی (۱۸۳۱): تغییر شار مغناطیسی Φ_B از میان یک حلقهٔ رسانا نیروی محرکهٔ القایی می‌آفریند (علامت منفی قانون لنز بیانگر پایستگی انرژی است)؛ قلبِ تپندهٔ ژنراتورها و ترانسفورماتورها.',
  },
  {
    title: 'Maxwell’s Four Equations',
    titleFa: 'چهار معادلهٔ ماکسول',
    tex: '\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0},\\;\\nabla\\cdot\\mathbf{B}=0,\\;\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t},\\;\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}+\\mu_0\\varepsilon_0\\frac{\\partial\\mathbf{E}}{\\partial t}',
    body: 'In 1865, James Clerk Maxwell united electricity and magnetism into four coupled laws—predicting self-sustaining electromagnetic waves propagating at c = 1/√(μ₀ε₀) ≈ 2.998 × 10⁸ m/s.',
    bodyFa: 'در سال ۱۸۶۵، جیمز کلرک ماکسول الکتریسیته و مغناطیس را در چهار قانون جفت‌شده متحد ساخت و امواج الکترومغناطیسی خودپیشبرنده با سرعت نور c = 1/√(μ₀ε₀) ≈ 2.998 × 10⁸ m/s را پیش‌بینی کرد.',
  },
];

export const ElectricAgePage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div>
      {/* Distinct Industrial-Scientific Hero */}
      <section
        style={{
          padding: '6.5rem 0 4.5rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 75% 20%, rgba(106, 161, 232, 0.14), transparent 48%), radial-gradient(circle at 18% 85%, rgba(209, 148, 90, 0.12), transparent 48%)',
        }}
      >
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'center' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
                {t('Phenomena · Electromagnetism & Nikola Tesla', 'پدیده‌ها · الکترومغناطیس و نیکولا تسلا')}
              </div>
              <KineticHeadline
                as="h1"
                className="display-hero"
                text={t('THE ELECTRIC AGE', 'عصرِ الکتریسیته')}
                accentWord={t('ELECTRIC', 'الکتریسیته')}
                active={true}
                style={{ marginBottom: '1.25rem' }}
              />
              <KineticBlock active={true} delay={0.16}>
                <p className="editorial-lead" style={{ marginBottom: '1.5rem' }}>
                  {t(
                    'How invisible fluxes of charge and magnetism were harnessed into rotating torque, high-voltage alternating grids, and wireless waves—anchored on the laboratory work of Nikola Tesla.',
                    'چگونه میدان‌های نامرئی بار و مغناطیس به گشتاور دوار، شبکه‌های جریان متناوب پرفشار و امواج رادیویی رام شدند؛ با محوریت پژوهش‌های آزمایشگاهی نیکولا تسلا.'
                  )}
                </p>
              </KineticBlock>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <EpistemicBadge status="historical" detail={t('Archival Patents & Colorado Springs Notes', 'اسناد ثبت اختراع و یادداشت‌های کلرادو اسپرینگز')} />
                <EpistemicBadge status="established" detail={t('Maxwellian Electrodynamics', 'الکترودینامیک ماکسولی')} />
              </div>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                {...PLATES.teslaColorado}
                alt={PLATES.teslaColorado.title}
                aspectRatio="4 / 3"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nikola Tesla: History vs Myth */}
      <section style={{ padding: '5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start', marginBottom: '3.5rem' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="eyebrow" style={{ marginBottom: '0.65rem' }}>
                {t('Central Figure · Electrical Engineering', 'چهرهٔ محوری · مهندسی برق و الکترومغناطیس')}
              </div>
              <h2 className="display-chapter" style={{ marginBottom: '1.35rem' }}>
                {t('Nikola Tesla (1856–1943)', 'نیکولا تسلا (۱۸۵۶–۱۹۴۳)')}
              </h2>
              <div className="editorial-body">
                {t('en', 'fa') === 'en' ? (
                  <>
                    <p>
                      Born in Smiljan (modern-day Croatia) in 1856 and educated at the Polytechnic Institute in Graz and
                      Charles-Ferdinand University in Prague, <strong>Nikola Tesla</strong> possessed an extraordinary visual
                      imagination—constructing and mentally stress-testing machines before drafting a single blueprint.
                      In 1882, while walking through a park in Budapest, he conceived the breakthrough that eluded Europe’s
                      leading engineers: a <strong>rotating magnetic field</strong> produced by out-of-phase alternating
                      currents, eliminating the sparking mechanical commutators that plagued direct-current motors.
                    </p>
                    <p>
                      Immigrating to New York in 1884, Tesla worked briefly for Thomas Edison before founding his own
                      laboratory. In May 1888, he delivered his landmark lecture before the American Institute of Electrical
                      Engineers (AIEE) and licensed his polyphase <strong>AC induction motor</strong> patents to industrialist{' '}
                      <strong>George Westinghouse</strong>. During the ensuing <em>War of the Currents</em>, Westinghouse
                      and Tesla’s polyphase AC system—paired with transformers that stepped voltage up for low-loss
                      transmission (<MathFormula tex="P_{\text{loss}} = I^2 R" />) and down for safe domestic use—illuminated
                      the 1893 Chicago World’s Columbian Exposition and powered the 1895 Niagara Falls hydroelectric plant.
                    </p>
                    <p>
                      Tesla also pioneered high-frequency, high-voltage resonant air-core transformers (the{' '}
                      <strong>Tesla coil</strong>, 1891), demonstrated early radio-controlled boats (1898), and investigated
                      wireless power transmission at Colorado Springs (1899) and Wardenclyffe Tower on Long Island.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>نیکولا تسلا</strong> (زادهٔ ۱۸۵۶ در اسمیلیان، کرواسی کنونی؛ تحصیل‌کردهٔ پلی‌تکنیک گراتس و دانشگاه
                      پراگ) از تخیل تجسمی کم‌نظیری برخوردار بود و ماشین‌ها را پیش از ترسیم نخستین نقشه، در ذهن خود می‌ساخت و
                      تحت تنش می‌آزمود. در سال ۱۸۸۲، هنگام قدم‌زدن در پارکی در بوداپست، راه‌حل معمایی را یافت که ذهن مهندسان
                      اروپا را مشغول کرده بود: <strong>میدان مغناطیسی دوّار</strong> حاصل از جریان‌های متناوب با اختلاف فاز،
                      که دیگر نیازی به کموتاتورهای مکانیکی جرقه‌زنِ موتورهای جریان مستقیم نداشت.
                    </p>
                    <p>
                      پس از مهاجرت به نیویورک در ۱۸۸۴ و همکاری کوتاه با توماس ادیسون، آزمایشگاه مستقل خود را گشود. در مه ۱۸۸۸
                      سخنرانی تاریخی خود را در انجمن مهندسان برق آمریکا (AIEE) ایراد کرد و امتیاز موتور القایی{' '}
                      <strong>جریان متناوب چندفاز</strong> خود را به <strong>جورج وستینگهاوس</strong> واگذار نمود. در جریان{' '}
                      <em>جنگ جریان‌ها</em>، سامانهٔ متناوب چندفاز تسلا و وستینگهاوس—با کمک ترانسفورماتورهایی که ولتاژ را برای
                      کاهش تلفات خطوط (<MathFormula tex="P_{\text{loss}} = I^2 R" />) بالا می‌بردند و در مقصد پایین می‌آوردند—نمایشگاه
                      جهانی شیکاگو (۱۸۹۳) را روشن کرد و نیروگاه برق‌آبی آبشار نیاگارا (۱۸۹۵) را به کار انداخت.
                    </p>
                    <p>
                      تسلا همچنین پیشگام ترانسفورماتورهای تشدیدیِ فرکانس بالا با هستهٔ هوا (<strong>سیم‌پیچ تسلا</strong>، ۱۸۹۱)
                      بود، نخستین قایق‌های کنترل‌رادیویی را نمایش داد (۱۸۹۸) و آزمایش‌های انتقال بی‌سیم انرژی را در کلرادو اسپرینگز
                      (۱۸۹۹) و برج واردن‌کلیف دنبال کرد.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                {...PLATES.teslaPortrait}
                alt={PLATES.teslaPortrait.title}
                aspectRatio="3 / 4"
                objectPosition="center top"
              />
            </div>
          </div>

          {/* Historical Record vs Myth — Open Architectural Columns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2.5rem',
              borderTop: '1px solid var(--border-strong)',
              paddingTop: '2.25rem',
            }}
          >
            <div style={{ paddingInlineStart: '1.25rem', borderInlineStart: '1px solid rgba(158, 199, 172, 0.4)' }}>
              <div className="font-mono" style={{ fontSize: '0.65rem', color: '#9ec7ac', letterSpacing: '0.16em', marginBottom: '0.7rem' }}>
                {t('DOCUMENTED HISTORICAL ACHIEVEMENTS', 'دستاوردهای مستند تاریخی')}
              </div>
              <ul style={{ margin: 0, paddingInlineStart: '1.1rem', display: 'grid', gap: '0.65rem', fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                {t('en', 'fa') === 'en' ? (
                  <>
                    <li>Co-inventor (independently of Galileo Ferraris) of the rotating magnetic field and practical polyphase AC induction motor (1887–1888).</li>
                    <li>Partnered with George Westinghouse to deploy polyphase AC power generation and transmission at Niagara Falls (1895).</li>
                    <li>Invented the resonant Tesla coil (1891), advancing high-frequency RF oscillators, early X-ray experiments, and wireless tuning.</li>
                    <li>Demonstrated teleautomatics—one of the first radio-controlled vessels—at Madison Square Garden (1898).</li>
                  </>
                ) : (
                  <>
                    <li>مبدع مشترک (به‌طور مستقل از گالیله فراریس) میدان مغناطیسی دوّار و موتور القایی عملی جریان متناوب چندفاز (۱۸۸۷–۱۸۸۸).</li>
                    <li>همکاری با جورج وستینگهاوس برای پیاده‌سازی تولید و انتقال برق متناوب چندفاز در آبشار نیاگارا (۱۸۹۵).</li>
                    <li>اختراع سیم‌پیچ تشدیدی تسلا (۱۸۹۱) که مسیر نوسانگرهای بسامد رادیویی (RF)، آزمایش‌های اولیهٔ پرتو X و تنظیم بی‌سیم را هموار ساخت.</li>
                    <li>نمایش تلئاتوماتیک—یکی از نخستین شناورهای کنترل‌شونده با امواج رادیویی—در مدیسون اسکوئر گاردن (۱۸۹۸).</li>
                  </>
                )}
              </ul>
            </div>

            <div style={{ paddingInlineStart: '1.25rem', borderInlineStart: '1px solid rgba(217, 167, 126, 0.4)' }}>
              <div className="font-mono" style={{ fontSize: '0.65rem', color: '#d9a77e', letterSpacing: '0.16em', marginBottom: '0.7rem' }}>
                {t('SEPARATING FACT FROM POPULAR MYTH', 'تمایز واقعیت تاریخی از افسانه‌های رایج')}
              </div>
              <ul style={{ margin: 0, paddingInlineStart: '1.1rem', display: 'grid', gap: '0.65rem', fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.68 }}>
                {t('en', 'fa') === 'en' ? (
                  <>
                    <li><strong>“Free energy” machines:</strong> Tesla did not build perpetual-motion or zero-point energy devices; all his systems obeyed conservation of energy.</li>
                    <li><strong>Global lossless wireless power:</strong> Earth–ionosphere waveguide attenuation and inverse-square radiation make unguided long-range power transmission inefficient compared to wired grids.</li>
                    <li><strong>Sole inventor of AC or radio:</strong> Alternating current transformers were pioneered earlier by Gaulard, Gibbs, and Bláthy/Déri/Zipernowsky; radio grew cumulatively through Hertz, Lodge, Marconi, and Tesla.</li>
                  </>
                ) : (
                  <>
                    <li><strong>ماشین‌های «انرژی رایگان»:</strong> تسلا هیچ‌گاه دستگاه حرکت دائمی یا انرژی نقطهٔ صفر نساخت؛ تمام سامانه‌های او از قانون پایستگی انرژی پیروی می‌کردند.</li>
                    <li><strong>انتقال بی‌سیم بدون تلفات در مقیاس جهانی:</strong> تضعیف موج‌بر زمین–یونوسفر و افت تابش بر پایهٔ عکس مجذور فاصله، انتقال قدرتمند و بی‌هدایت انرژی را در مقایسه با شبکهٔ سیمی ناکارآمد می‌سازد.</li>
                    <li><strong>تنها مخترع جریان متناوب یا رادیو نبود:</strong> ترانسفورماتورهای جریان متناوب پیش‌تر توسط گولارد، گیبز و تیم بلاتی/دری/زیپرنوفسکی توسعه یافته بودند و رادیو ثمرهٔ تلاش جمعی هرتز، لاج، مارکونی و تسلا بود.</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <AnimatedHairline />

      {/* The Science of Electricity */}
      <section style={{ padding: '4.5rem 0', background: 'rgba(9, 13, 20, 0.78)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '760px', marginBottom: '2.25rem' }}>
            <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
              {t('Theoretical Foundations', 'مبانی نظری')}
            </div>
            <h2 className="display-chapter">
              {t('The Science of Electricity & Magnetism', 'علمِ الکتریسیته و مغناطیس')}
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2.25rem',
              marginBottom: '4rem',
              borderTop: '1px solid var(--border-strong)',
              paddingTop: '2.25rem',
            }}
          >
            {ELECTRIC_PRINCIPLES.map((item) => (
              <div key={item.title}>
                <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0 0 0.85rem', color: 'var(--ink-ivory)' }}>
                  {t(item.title, item.titleFa)}
                </h3>
                <div
                  style={{
                    padding: '0.85rem 1rem',
                    background: 'linear-gradient(90deg, rgba(209, 148, 90, 0.06), transparent)',
                    borderInlineStart: '1px solid var(--electric-copper)',
                    marginBottom: '0.9rem',
                    overflowX: 'auto',
                  }}
                >
                  <MathFormula tex={item.tex} />
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-parchment)', lineHeight: 1.7 }}>
                  {t(item.body, item.bodyFa)}
                </p>
              </div>
            ))}
          </div>

          {/* 3D WebGL Tesla Coil & Field Chamber */}
          <ElectricAgeStage3D />

          {/* 6 Interactive Electromagnetism Experiments */}
          <ElectricAgeLab />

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
                'Nikola Tesla, Colorado Springs Notes, 1899–1900; AIEE Lecture (May 1888); Smithsonian Lemelson Center; James Clerk Maxwell (Phil. Trans. R. Soc. 1865).',
                'نیکولا تسلا، یادداشت‌های کلرادو اسپرینگز (۱۸۹۹–۱۹۰۰)؛ سخنرانی AIEE (مه ۱۸۸۸)؛ مرکز لمسلون اسمیتسونین؛ جیمز کلرک ماکسول (۱۸۶۵).'
              )}
            </div>
            <Link to="/great-minds" className="museum-btn">
              <span>{t('Next: Foundations & Great Minds', 'بعدی: بنیان‌گذاران و معماران فیزیک')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
