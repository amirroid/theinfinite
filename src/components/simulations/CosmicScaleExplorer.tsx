import React, { useState } from 'react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

interface ScaleStop {
  logMeters: number;
  name: string;
  nameFa: string;
  sizeLabel: string;
  sizeLabelFa?: string;
  regime: string;
  regimeFa: string;
  description: string;
  descriptionFa: string;
}

const SCALE_STOPS: ScaleStop[] = [
  {
    logMeters: -35,
    name: 'Planck Length (ℓ_P)',
    nameFa: 'طول پلانک (ℓ_P)',
    sizeLabel: '1.62 × 10⁻³⁵ m',
    regime: 'Quantum Gravity Frontier',
    regimeFa: 'مرز گرانش کوانتومی',
    description: 'Scale where quantum fluctuations of spacetime geometry are conjectured to become significant (√(ħG/c³)).',
    descriptionFa: 'مقیاسی که در آن گمان می‌رود افت‌وخیزهای کوانتومیِ هندسهٔ فضا-زمان تعیین‌کننده شوند (√(ħG/c³)).',
  },
  {
    logMeters: -15,
    name: 'Proton Charge Radius',
    nameFa: 'شعاع بار پروتون',
    sizeLabel: '8.41 × 10⁻¹⁶ m',
    regime: 'Quantum Chromodynamics',
    regimeFa: 'کرومودینامیک کوانتومی',
    description: 'Bound state of three valence quarks and gluons held together by the strong nuclear force.',
    descriptionFa: 'حالت مقید سه کوارک والانس و گلوئون‌ها که با نیروی هسته‌ای قوی در کنار هم نگه داشته شده‌اند.',
  },
  {
    logMeters: -10,
    name: 'Hydrogen Atom (Bohr Diameter)',
    nameFa: 'اتم هیدروژن (قطر بور)',
    sizeLabel: '1.06 × 10⁻¹⁰ m',
    regime: 'Quantum Mechanics',
    regimeFa: 'مکانیک کوانتومی',
    description: 'Probability cloud of a single electron bound to a proton; governs all chemical bonding.',
    descriptionFa: 'ابر احتمالِ یک تک‌الکترون مقید به پروتون؛ بنیان تمام پیوندهای شیمیایی.',
  },
  {
    logMeters: -6,
    name: 'Human Red Blood Cell',
    nameFa: 'گلبول قرمز انسان',
    sizeLabel: '~7 × 10⁻⁶ m',
    regime: 'Cellular Biology',
    regimeFa: 'زیست‌شناسی سلولی',
    description: 'Micrometer biological machinery built from billions of macromolecules.',
    descriptionFa: 'ساختار زیستی میکرومتری متشکل از میلیاردها درشت‌مولکول.',
  },
  {
    logMeters: 0,
    name: 'Human Scale',
    nameFa: 'مقیاس انسانی',
    sizeLabel: '1.7 × 10⁰ m',
    regime: 'Classical Macroscopic World',
    regimeFa: 'جهان ماکروسکوپی کلاسیک',
    description: 'Our intuitive sensory horizon—midway logarithmically between atomic nuclei and planetary diameters.',
    descriptionFa: 'افق حسی و شهودی ما—به‌صورت لگاریتمی درست در میانهٔ میان هستهٔ اتم‌ها و قطر سیارات.',
  },
  {
    logMeters: 7,
    name: 'Planet Earth (Diameter)',
    nameFa: 'سیارهٔ زمین (قطر)',
    sizeLabel: '1.27 × 10⁷ m',
    regime: 'Planetary Geophysics',
    regimeFa: 'ژئوفیزیک سیاره‌ای',
    description: 'Rocky world sculpted by gravity, plate tectonics, and a dipolar magnetosphere.',
    descriptionFa: 'جهانی سنگی شکل‌یافته با گرانش، زمین‌ساخت صفحه‌ای و مگنتوسفر دوقطبی.',
  },
  {
    logMeters: 9,
    name: 'The Sun (Diameter)',
    nameFa: 'خورشید (قطر)',
    sizeLabel: '1.39 × 10⁹ m',
    regime: 'Stellar Astrophysics',
    regimeFa: 'اخترفیزیک ستاره‌ای',
    description: 'Main-sequence G2V star fusing ~600 million metric tons of hydrogen into helium every second.',
    descriptionFa: 'ستارهٔ رشتهٔ اصلی G2V که در هر ثانیه ~۶۰۰ میلیون تُن هیدروژن را به هلیوم همجوشی می‌دهد.',
  },
  {
    logMeters: 12,
    name: 'Solar System (Neptune Orbit)',
    nameFa: 'منظومهٔ شمسی (مدار نپتون)',
    sizeLabel: '9.0 × 10¹² m',
    regime: 'Orbital Dynamics',
    regimeFa: 'دینامیک مداری',
    description: 'Gravitational domain governed by solar mass and Keplerian orbital mechanics.',
    descriptionFa: 'قلمرو گرانشی تحت فرمان جرم خورشید و مکانیک مداری کپلر.',
  },
  {
    logMeters: 16,
    name: '1 Light-Year',
    nameFa: 'یک سال نوری',
    sizeLabel: '9.46 × 10¹⁵ m',
    regime: 'Interstellar Space',
    regimeFa: 'فضای میان‌ستاره‌ای',
    description: 'Distance light travels in one Julian year; Proxima Centauri lies 4.24 light-years away.',
    descriptionFa: 'مسافتی که نور در یک سال ژولینی می‌پیماید؛ پروکسیما قنطورس در فاصلهٔ ۴٫۲۴ سال نوری قرار دارد.',
  },
  {
    logMeters: 21,
    name: 'Milky Way Galaxy (Diameter)',
    nameFa: 'کهکشان راه شیری (قطر)',
    sizeLabel: '~1.0 × 10²¹ m',
    regime: 'Galactic Structure',
    regimeFa: 'ساختار کهکشانی',
    description: 'Barred spiral galaxy hosting 100–400 billion stars and the central black hole Sagittarius A*.',
    descriptionFa: 'کهکشان مارپیچی میله‌ای با ۱۰۰ تا ۴۰۰ میلیارد ستاره و سیاه‌چالهٔ مرکزی کمان ای*.',
  },
  {
    logMeters: 27,
    name: 'Observable Universe Horizon',
    nameFa: 'افق کیهان قابل رصد',
    sizeLabel: '8.8 × 10²⁶ m (~93 Gly)',
    sizeLabelFa: '8.8 × 10²⁶ m (~۹۳ میلیارد سال نوری)',
    regime: 'Relativistic Cosmology',
    regimeFa: 'کیهان‌شناسی نسبیتی',
    description: 'Comoving particle horizon: the farthest region from which light has had time to reach us since the Big Bang.',
    descriptionFa: 'افق ذره‌ای همراه: دورترین ناحیه‌ای که نور از لحظهٔ مهبانگ فرصت رسیدن از آن به ما را داشته است.',
  },
];

export const CosmicScaleExplorer: React.FC = () => {
  const { t } = useLanguage();
  const [logExp, setLogExp] = useState<number>(0);

  const closest = SCALE_STOPS.reduce((prev, curr) =>
    Math.abs(curr.logMeters - logExp) < Math.abs(prev.logMeters - logExp) ? curr : prev
  );

  const physicalMeters = Math.pow(10, logExp);
  const ratioToHuman = Math.pow(10, logExp);
  const frac = (logExp + 35) / 62;

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
        {t('Interactive Apparatus · 62 Orders of Magnitude', 'دستگاه تعاملی · ۶۲ مرتبهٔ بزرگی')}
      </div>
      <h3 className="section-heading">{t('Cosmic Scale Explorer', 'کاوشگر مقیاس‌های کیهانی')}</h3>
      <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
        {t('Traverse physical reality logarithmically from the Planck length (', 'واقعیت فیزیکی را به‌صورت لگاریتمی از طول پلانک (')}
        <MathFormula tex="10^{-35}\;\text{m}" />
        {t(') to the observable cosmic horizon (', ') تا افق کیهان قابل رصد (')}
        <MathFormula tex="\sim 8.8 \times 10^{26}\;\text{m}" />
        {t(').', ') بپیمایید.')}
      </p>

      <div
        style={{
          padding: '1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      >
        <label
          htmlFor="scale-log"
          className="font-mono"
          style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}
        >
          <span>{t('LOGARITHMIC SCALE EXPONENT', 'نمای مقیاس لگاریتمی')}</span>
          <span style={{ color: 'var(--accent-gold)', direction: 'ltr', unicodeBidi: 'isolate' }}>
            10^{logExp.toFixed(1)} m ({physicalMeters.toExponential(2)} m)
          </span>
        </label>
        <input
          id="scale-log"
          type="range"
          min={-35}
          max={27}
          step={0.5}
          value={logExp}
          onChange={(e) => setLogExp(parseFloat(e.target.value))}
          className="instrument-slider"
        />
        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          {SCALE_STOPS.map((s) => (
            <button
              key={s.name}
              type="button"
              className="museum-btn-ghost"
              data-active={closest.name === s.name}
              style={{ padding: '0.25rem 0.55rem', fontSize: '0.64rem', direction: 'ltr', unicodeBidi: 'isolate' }}
              onClick={() => setLogExp(s.logMeters)}
            >
              10^{s.logMeters} m
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
          gap: '1.5rem',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            height: '220px',
            background: '#05070c',
            border: '1px solid var(--border-hairline)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <div
              key={r}
              style={{
                position: 'absolute',
                width: `${r * 180}px`,
                height: `${r * 180}px`,
                borderRadius: '50%',
                border: '1px solid rgba(242, 236, 225, 0.1)',
              }}
            />
          ))}
          <div
            style={{
              width: `${18 + frac * 155}px`,
              height: `${18 + frac * 155}px`,
              borderRadius: '50%',
              border: '1.5px solid var(--accent-gold)',
              background: 'radial-gradient(circle, rgba(198,164,108,0.22), transparent 70%)',
              transition: 'width 0.2s ease, height 0.2s ease',
            }}
          />
          <span
            className="font-mono"
            style={{
              position: 'absolute',
              bottom: '0.6rem',
              insetInlineStart: '0.75rem',
              fontSize: '0.65rem',
              color: 'var(--ink-silver)',
              direction: 'ltr',
              unicodeBidi: 'isolate',
            }}
          >
            10^{logExp.toFixed(1)} METERS
          </span>
        </div>

        <div>
          <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            {t(closest.regime, closest.regimeFa)}
          </div>
          <h4 className="font-serif" style={{ fontSize: '1.85rem', margin: '0.25rem 0 0.45rem', color: 'var(--ink-ivory)' }}>
            {t(closest.name, closest.nameFa)}
          </h4>
          <div className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--accent-blue)', marginBottom: '0.65rem' }}>
            {t('Characteristic Scale:', 'مقیاس مشخصه:')} {closest.sizeLabelFa ? t(closest.sizeLabel, closest.sizeLabelFa) : closest.sizeLabel} ·{' '}
            {t('Relative to Human:', 'نسبت به انسان:')} {ratioToHuman.toExponential(1)}×
          </div>
          <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--ink-parchment)', lineHeight: 1.7 }}>
            {t(closest.description, closest.descriptionFa)}
          </p>
        </div>
      </div>
    </div>
  );
};
