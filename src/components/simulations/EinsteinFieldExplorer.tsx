import React, { useEffect, useRef, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

interface EquationTerm {
  id: string;
  symbol: string;
  name: string;
  nameFa: string;
  description: string;
  descriptionFa: string;
  detail: string;
  detailFa: string;
}

const EFE_TERMS: EquationTerm[] = [
  {
    id: 'einstein-tensor',
    symbol: 'G_{\\mu\\nu}',
    name: 'Einstein Curvature Tensor',
    nameFa: 'تانسور انحنای اینشتین',
    description: 'Encodes the local curvature of four-dimensional spacetime.',
    descriptionFa: 'انحنای موضعیِ فضا-زمان چهاربعدی را رمزگذاری می‌کند.',
    detail:
      'Defined as Rμν − ½ R gμν from the Ricci tensor and scalar curvature, Gμν describes how tidal geometry bends trajectories and clocks—and automatically obeys the contracted Bianchi identity (∇μ Gμν = 0), guaranteeing local energy–momentum conservation.',
    detailFa:
      'بر پایهٔ تانسور ریچی و اسکالر انحنا به‌صورت Rμν − ½ R gμν تعریف می‌شود؛ نشان می‌دهد هندسهٔ جزرومدی چگونه مسیرها و آهنگ ساعت‌ها را خم می‌کند و به‌طور خودکار پایستگی موضعی انرژی-تکانه (∇μ Gμν = 0) را برآورده می‌سازد.',
  },
  {
    id: 'lambda',
    symbol: '\\Lambda g_{\\mu\\nu}',
    name: 'Cosmological Constant & Metric Term',
    nameFa: 'ثابت کیهانی و تانسور متریک',
    description: 'Intrinsic vacuum curvature driving accelerated cosmic expansion.',
    descriptionFa: 'انحنای ذاتی خلأ که رانندهٔ انبساط شتاب‌دار کیهان است.',
    detail:
      'Introduced by Einstein in 1917 and revived by 1998 supernova observations, Λ (~1.1 × 10⁻⁵² m⁻²) acts as a uniform dark-energy density permeating empty spacetime, coupled via the metric tensor gμν.',
    detailFa:
      'نخستین‌بار در ۱۹۱۷ توسط اینشتین معرفی و با رصدهای ابرنواختری ۱۹۹۸ احیا شد؛ Λ (~1.1 × 10⁻⁵² m⁻²) همچون چگالی یکنواخت انرژی تاریک در بافت خلأ از طریق تانسور متریک gμν عمل می‌کند.',
  },
  {
    id: 'coupling',
    symbol: '\\frac{8\\pi G}{c^4}',
    name: 'Einstein Gravitational Constant',
    nameFa: 'ثابت جفت‌شدگی گرانشی اینشتین',
    description: 'Sets the stiffness of spacetime against mass-energy.',
    descriptionFa: 'سختیِ بافت فضا-زمان را در برابر جرم و انرژی تعیین می‌کند.',
    detail:
      'Numerically ~2.076 × 10⁻⁴³ s² kg⁻¹ m⁻¹. Because c⁴ is enormous in the denominator, spacetime is extraordinarily rigid: compressing an entire Earth-mass only curves space by millimeters at its surface.',
    detailFa:
      'مقدار عددی آن ~2.076 × 10⁻⁴³ s² kg⁻¹ m⁻¹ است. به‌دلیل عظمت c⁴ در مخرج، فضا-زمان فوق‌العاده صلب است: جرم کل زمین فضا را در سطح خود تنها به اندازهٔ چند میلی‌متر خم می‌کند.',
  },
  {
    id: 'stress-energy',
    symbol: 'T_{\\mu\\nu}',
    name: 'Stress–Energy–Momentum Tensor',
    nameFa: 'تانسور تنش–انرژی–تکانه',
    description: 'The source of gravity: energy density, momentum flux, pressure, and shear stress.',
    descriptionFa: 'چشمهٔ گرانش: چگالی انرژی، شار تکانه، فشار و تنش برشی.',
    detail:
      'In General Relativity, mass alone is not the source of gravitation; all forms of energy—radiation, kinetic energy, pressure, and relativistic fields—curve spacetime.',
    detailFa:
      'در نسبیت عام، جرم به تنهایی سرچشمهٔ گرانش نیست؛ بلکه همهٔ شکل‌های انرژی—تابش، انرژی جنبشی، فشار و میدان‌های نسبیتی—فضا-زمان را خم می‌کنند.',
  },
];

export const EinsteinFieldExplorer: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [selectedTerm, setSelectedTerm] = useState<string>('einstein-tensor');
  const [solarMasses, setSolarMasses] = useState<number>(1); // 1 = Sun, up to 50 for visualization
  const [impactParam, setImpactParam] = useState<number>(3.0); // in units of gravitational radius
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTerm = EFE_TERMS.find((t) => t.id === selectedTerm) || EFE_TERMS[0];

  // Draw spacetime embedding well + null geodesic ray bending
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const strength = 18 + solarMasses * 4.8;

    // Warped coordinate lattice (2D projection of spatial metric perturbation)
    const warp = (x: number, y: number) => {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy + 160);
      const pull = strength / (r * 0.14);
      const factor = Math.max(0.28, 1 - pull / r);
      return [cx + dx * factor, cy + dy * factor + Math.min(36, (strength * 14) / r)];
    };

    ctx.strokeStyle = 'rgba(141, 151, 168, 0.22)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let gx = 20; gx <= w - 20; gx += step) {
      ctx.beginPath();
      for (let gy = 20; gy <= h - 20; gy += 8) {
        const [wx, wy] = warp(gx, gy);
        if (gy === 20) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    for (let gy = 20; gy <= h - 20; gy += step) {
      ctx.beginPath();
      for (let gx = 20; gx <= w - 20; gx += 8) {
        const [wx, wy] = warp(gx, gy);
        if (gx === 20) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    // Light rays (null geodesics) passing above and below mass
    const rayOffsets = [-impactParam * 22, -impactParam * 36, impactParam * 22, impactParam * 36];
    rayOffsets.forEach((bOffset, idx) => {
      ctx.beginPath();
      let x = 18;
      let y = cy + bOffset;
      let vx = 4.2;
      let vy = 0;
      ctx.moveTo(x, y);
      for (let stepIdx = 0; stepIdx < 240; stepIdx++) {
        const dx = cx - x;
        const dy = cy - y;
        const r2 = dx * dx + dy * dy + 240;
        const r = Math.sqrt(r2);
        // Weak-field post-Newtonian null deflection proportional to GM/r^2
        const accel = (strength * 12.5) / (r2 * r);
        vx += accel * dx;
        vy += accel * dy;
        const speed = Math.sqrt(vx * vx + vy * vy);
        vx = (vx / speed) * 4.2;
        vy = (vy / speed) * 4.2;
        x += vx;
        y += vy;
        ctx.lineTo(x, y);
        if (x > w - 16 || y < 8 || y > h - 8) break;
      }
      ctx.strokeStyle = idx % 2 === 0 ? '#c6a46c' : 'rgba(74, 143, 231, 0.8)';
      ctx.lineWidth = idx % 2 === 0 ? 1.8 : 1.2;
      ctx.stroke();
    });

    // Central gravitating body
    const bodyRadius = 8 + Math.sqrt(solarMasses) * 2.1;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, bodyRadius * 2.5);
    grad.addColorStop(0, 'rgba(242, 236, 225, 0.95)');
    grad.addColorStop(0.35, 'rgba(198, 164, 108, 0.55)');
    grad.addColorStop(1, 'rgba(198, 164, 108, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, bodyRadius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2ece1';
    ctx.beginPath();
    ctx.arc(cx, cy, bodyRadius * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.direction = isFa ? 'rtl' : 'ltr';
    ctx.textAlign = isFa ? 'right' : 'left';
    ctx.fillStyle = '#c6a46c';
    ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
    ctx.fillText(
      t('NULL GEODESICS & SPACETIME METRIC DISTORTION', 'ژئودزیک‌های نوری و اعوجاج متریک فضا-زمان'),
      isFa ? w - 16 : 16,
      24
    );
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
  }, [solarMasses, impactParam, isFa, t]);

  // Weak-field deflection formula: delta_theta = 4GM / (c^2 b), at solar limb = 1.75 arcsec
  const deflectionArcsec = (1.75 * solarMasses) / impactParam;

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
        {t('Centerpiece Equation · General Relativity (1915)', 'معادلهٔ محوری · نسبیت عام (۱۹۱۵)')}
      </div>
      <h3 className="section-heading">{t('The Einstein Field Equations', 'معادلات میدان اینشتین')}</h3>

      <div style={{ textAlign: 'center' }}>
        <MathFormula
          tex="G_{\mu\nu} + \Lambda g_{\mu\nu} = \frac{8\pi G}{c^4} T_{\mu\nu}"
          display
          label={t(
            'Einstein Field Equations — 10 coupled nonlinear partial differential equations relating spacetime geometry (left) to matter-energy (right).',
            'معادلات میدان اینشتین — ۱۰ معادلهٔ دیفرانسیل جزئی غیرخطی جفت‌شده که هندسهٔ فضا-زمان (چپ) را به ماده-انرژی (راست) پیوند می‌دهد.'
          )}
        />
      </div>

      {/* Interactive Term Selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.65rem',
          marginBottom: '1.25rem',
        }}
      >
        {EFE_TERMS.map((term) => {
          const active = term.id === selectedTerm;
          return (
            <button
              key={term.id}
              type="button"
              onClick={() => setSelectedTerm(term.id)}
              className="museum-btn-ghost"
              data-active={active}
              style={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                textAlign: isFa ? 'right' : 'left',
                padding: '0.85rem',
                textTransform: 'none',
                letterSpacing: 'normal',
              }}
            >
              <div style={{ fontSize: '1.05rem', color: active ? 'var(--accent-gold)' : 'var(--ink-ivory)' }}>
                <MathFormula tex={term.symbol} />
              </div>
              <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-silver)', marginTop: '0.35rem' }}>
                {t(term.name, term.nameFa)}
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          padding: '1.1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.5)',
          border: '1px solid var(--border-gold)',
          marginBottom: '1.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
          <span style={{ color: 'var(--accent-gold)', fontSize: '1.15rem' }}>
            <MathFormula tex={activeTerm.symbol} />
          </span>
          <strong className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--ink-ivory)' }}>
            {t(activeTerm.name, activeTerm.nameFa)}
          </strong>
        </div>
        <p style={{ margin: '0 0 0.45rem', color: 'var(--ink-ivory)', fontSize: '0.95rem' }}>
          {t(activeTerm.description, activeTerm.descriptionFa)}
        </p>
        <p style={{ margin: 0, color: 'var(--ink-parchment)', fontSize: '0.88rem', lineHeight: 1.65 }}>
          {t(activeTerm.detail, activeTerm.detailFa)}
        </p>
      </div>

      {/* Geodesic Deflection Visualizer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1rem',
        }}
      >
        <div>
          <label
            htmlFor="efe-mass"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.45rem' }}
          >
            <span>{t('CENTRAL MASS (M)', 'جرم مرکزی (M)')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{solarMasses.toFixed(1)} M☉</span>
          </label>
          <input
            id="efe-mass"
            type="range"
            min={0.5}
            max={12}
            step={0.5}
            value={solarMasses}
            onChange={(e) => setSolarMasses(parseFloat(e.target.value))}
            className="instrument-slider"
          />
        </div>
        <div>
          <label
            htmlFor="efe-impact"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.45rem' }}
          >
            <span>{t('IMPACT PARAMETER (b / R☉)', 'پارامتر برخورد (b / R☉)')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{impactParam.toFixed(1)} R☉</span>
          </label>
          <input
            id="efe-impact"
            type="range"
            min={1}
            max={5}
            step={0.2}
            value={impactParam}
            onChange={(e) => setImpactParam(parseFloat(e.target.value))}
            className="instrument-slider"
          />
        </div>
        <div
          style={{
            padding: '0.55rem 0.9rem',
            border: '1px solid var(--border-hairline)',
            background: 'rgba(5, 7, 12, 0.7)',
          }}
        >
          <div className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-silver)' }}>
            {t('WEAK-FIELD LIGHT DEFLECTION', 'خمیدگی نور در میدان ضعیف')}
          </div>
          <div className="font-mono" style={{ fontSize: '1.15rem', color: 'var(--accent-gold)' }}>
            Δθ ≈ {deflectionArcsec.toFixed(2)}″
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '260px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
        }}
      />
      <p style={{ margin: '0.6rem 0 0', fontSize: '0.76rem', color: 'var(--ink-silver)' }}>
        {t(
          'Model note: Grid visualizes spatial metric curvature qualitatively; ray paths integrate weak-field post-Newtonian null deflection (',
          'یادداشت مدل: شبکه انحنای متریک فضایی را به‌صورت کیفی نشان می‌دهد؛ مسیر پرتوها از انتگرال‌گیری پسانیوتنی خمیدگی نور ('
        )}
        <MathFormula tex="\Delta\theta = \frac{4GM}{c^2 b}" />
        {t('), twice the naive Newtonian corpuscular prediction.', ') پیروی می‌کند؛ دو برابر پیش‌بینی کلاسیک نیوتنی.')}
      </p>
    </div>
  );
};
