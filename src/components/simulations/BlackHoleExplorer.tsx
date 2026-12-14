import React, { useEffect, useRef, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

const G = 6.6743e-11;
const C = 2.99792458e8;
const M_SUN = 1.98847e30;
const HBAR = 1.054571817e-34;
const KB = 1.380649e-23;

function formatSci(val: number, unit: string): string {
  if (val === 0) return `0 ${unit}`;
  const exp = Math.floor(Math.log10(Math.abs(val)));
  if (exp >= -2 && exp <= 4) {
    return `${val.toPrecision(3)} ${unit}`;
  }
  const mant = val / Math.pow(10, exp);
  return `${mant.toFixed(2)} × 10^${exp} ${unit}`;
}

export const BlackHoleExplorer: React.FC = () => {
  const { t, isFa } = useLanguage();
  // Log10 solar masses: 0.5 (~3 M_sun) to 10 (10 billion M_sun)
  const [logMass, setLogMass] = useState<number>(6.618); // Sagittarius A* default ~4.15e6 M_sun
  const [inclinationDeg, setInclinationDeg] = useState<number>(68);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const solarMasses = Math.pow(10, logMass);
  const massKg = solarMasses * M_SUN;
  const rsMeters = (2 * G * massKg) / (C * C);
  const rsKm = rsMeters / 1000;
  const photonSphereKm = 1.5 * rsKm;
  const iscoKm = 3 * rsKm;
  const shadowRadiusKm = ((3 * Math.sqrt(3)) / 2) * rsKm;
  const hawkingK = (HBAR * Math.pow(C, 3)) / (8 * Math.PI * G * massKg * KB);

  // Evaporation time in years: 5120 * pi * G^2 * M^3 / (hbar * c^4)
  const evapSeconds = (5120 * Math.PI * G * G * Math.pow(massKg, 3)) / (HBAR * Math.pow(C, 4));
  const evapYears = evapSeconds / (365.25 * 86400);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#04060a';
      ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    // Visual radius scaled gently with logMass so users perceive growth cleanly
    const rEvent = 24 + (logMass - 0.5) * 4.4;
    const rShadow = rEvent * 1.62;
    const tilt = Math.cos((inclinationDeg * Math.PI) / 180);

    // Subtle background lensed starfield
    for (let i = 0; i < 85; i++) {
      const angle = i * 2.39996;
      const dist = 42 + ((i * 37) % Math.min(w, h)) * 0.6;
      const sx = cx + Math.cos(angle) * dist * 1.4;
      const sy = cy + Math.sin(angle) * dist * 0.9;
      const dx = sx - cx;
      const dy = sy - cy;
      const r = Math.hypot(dx, dy);
      if (r < rShadow * 1.05) continue;
      // Einstein-ring tangential stretch near photon sphere
      const lens = 1 + (rShadow * rShadow) / (r * r * 1.6);
      ctx.fillStyle = 'rgba(242, 236, 225, 0.45)';
      ctx.beginPath();
      ctx.arc(cx + dx * lens * 0.85, cy + dy * lens * 0.85, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lensed upper & lower secondary accretion arches (light bent over top/bottom of black hole)
    const archGrad = ctx.createRadialGradient(cx, cy, rEvent * 0.95, cx, cy, rShadow * 1.45);
    archGrad.addColorStop(0, 'rgba(0,0,0,0)');
    archGrad.addColorStop(0.45, 'rgba(200, 138, 75, 0.55)');
    archGrad.addColorStop(0.68, 'rgba(198, 164, 108, 0.16)');
    archGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = archGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, rShadow * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Back half of equatorial accretion disk
    const drawDiskHalf = (front: boolean) => {
      const rings = 16;
      for (let i = 0; i < rings; i++) {
        const frac = i / rings;
        const radX = rShadow * 1.15 + frac * (rShadow * 1.85);
        const radY = Math.max(8, radX * tilt);
        const start = front ? 0 : Math.PI;
        const end = front ? Math.PI : Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radX, radY, -0.08, start, end);
        // Relativistic Doppler beaming: approaching left side brighter
        const alpha = (1 - frac * 0.78) * (front ? 0.65 : 0.35);
        ctx.strokeStyle = `rgba(225, 168, 96, ${alpha})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    };

    drawDiskHalf(false);

    // Event Horizon & Black Hole Shadow
    ctx.fillStyle = '#020306';
    ctx.beginPath();
    ctx.arc(cx, cy, rShadow * 0.95, 0, Math.PI * 2);
    ctx.fill();

    // Photon Ring (n=1 razor-thin golden rim)
    ctx.strokeStyle = 'rgba(242, 224, 184, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, rShadow * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    // True Schwarzschild horizon dashed reference
    ctx.strokeStyle = 'rgba(74, 143, 231, 0.65)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rEvent, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Front half of accretion disk
    drawDiskHalf(true);

    const frontHalfIndent = () => {
      // Labels — set canvas direction & alignment explicitly so RTL document does not clip left-anchored text
      const textX = isFa ? w - 16 : 16;
      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#c6a46c';
      ctx.fillText(t('SCHWARZSCHILD HORIZON & LENSED SHADOW', 'افق شوارتزشیلد و سایهٔ همگراشده'), textX, 24);
      ctx.fillStyle = '#8d97a8';
      const bottomCaption =
        w < 460
          ? t('r_s = 2GM/c² · Shadow b_c ≈ 2.60 r_s', 'شوارتزشیلد: r_s = 2GM/c² · سایه ≈ 2.60 r_s')
          : t(
              'Dashed blue: r_s = 2GM/c²  |  Bright rim: critical shadow b_c ≈ 2.598 r_s',
              'خط‌چین آبی: r_s = 2GM/c²  |  لبهٔ درخشان: شعاع سایهٔ بحرانی b_c ≈ 2.598 r_s'
            );
      ctx.fillText(bottomCaption, textX, h - 14);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
    };
    frontHalfIndent();
    };

    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [logMass, inclinationDeg, isFa, t]);

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
        {t('Interactive Apparatus · Schwarzschild Black Hole', 'دستگاه تعاملی · سیاه‌چالهٔ شوارتزشیلد')}
      </div>
      <h3 className="section-heading">
        {t('Event Horizon, Photon Sphere & Hawking Scale', 'افق رویداد، کرهٔ فوتونی و مقیاس هاوکینگ')}
      </h3>
      <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
        {t(
          'Computes exact non-rotating (Schwarzschild) general-relativistic radii and semi-classical Hawking temperature using CODATA constants. Visual disk is an illustrative ray-bent schematic.',
          'شعاع‌های دقیق نسبیت عام برای سیاه‌چالهٔ ساکن (شوارتزشیلد) و دمای شبه‌کلاسیک هاوکینگ را با ثابت‌های CODATA محاسبه می‌کند. قرص ترسیمی یک شماتیک آموزشی از خمش پرتو است.'
        )}
      </p>

      {/* Presets & Sliders */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '1.25rem',
          padding: '1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <label
            htmlFor="bh-mass"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span>{t('BLACK HOLE MASS (M)', 'جرم سیاه‌چاله (M)')}</span>
            <span style={{ color: 'var(--accent-gold)', direction: 'ltr', unicodeBidi: 'isolate' }}>{formatSci(solarMasses, 'M☉')}</span>
          </label>
          <input
            id="bh-mass"
            type="range"
            min={0.5}
            max={10}
            step={0.02}
            value={logMass}
            onChange={(e) => setLogMass(parseFloat(e.target.value))}
            className="instrument-slider"
          />
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
            {[
              { label: t('Stellar (10 M☉)', 'ستاره‌ای (10 M☉)'), val: 1 },
              { label: t('Cygnus X-1 (21 M☉)', 'ماکیان X-1 (21 M☉)'), val: Math.log10(21.2) },
              { label: t('Sgr A* (4.15×10⁶ M☉)', 'کمان ای* (4.15×10⁶ M☉)'), val: Math.log10(4.15e6) },
              { label: t('M87* (6.5×10⁹ M☉)', 'M87* (6.5×10⁹ M☉)'), val: Math.log10(6.5e9) },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className="museum-btn-ghost"
                style={{ padding: '0.25rem 0.55rem', fontSize: '0.65rem' }}
                onClick={() => setLogMass(p.val)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="bh-inc"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span>{t('OBSERVER INCLINATION', 'زاویهٔ دید ناظر')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{inclinationDeg}°</span>
          </label>
          <input
            id="bh-inc"
            type="range"
            min={15}
            max={86}
            step={1}
            value={inclinationDeg}
            onChange={(e) => setInclinationDeg(parseInt(e.target.value, 10))}
            className="instrument-slider"
          />
          <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-silver)', marginTop: '0.65rem' }}>
            <MathFormula tex="r_s = \frac{2GM}{c^2}" /> · <MathFormula tex="T_H = \frac{\hbar c^3}{8\pi G M k_B}" />
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '280px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
          gap: '0.85rem',
        }}
      >
        {[
          {
            label: t('Schwarzschild Radius (r_s)', 'شعاع شوارتزشیلد (r_s)'),
            val: formatSci(rsKm, 'km'),
            sub: t('Event horizon boundary', 'مرز افق رویداد'),
          },
          {
            label: t('Photon Sphere (1.5 r_s)', 'کرهٔ فوتونی (1.5 r_s)'),
            val: formatSci(photonSphereKm, 'km'),
            sub: t('Unstable circular light orbits', 'مدارهای دایره‌ای ناپایدار نور'),
          },
          {
            label: t('Apparent Shadow (2.60 r_s)', 'سایهٔ ظاهری (2.60 r_s)'),
            val: formatSci(shadowRadiusKm, 'km'),
            sub: t('Critical impact parameter', 'پارامتر برخورد بحرانی'),
          },
          {
            label: t('ISCO Orbit (3.0 r_s)', 'مدار ISCO (3.0 r_s)'),
            val: formatSci(iscoKm, 'km'),
            sub: t('Innermost stable matter orbit', 'درونی‌ترین مدار پایدار ماده'),
          },
          {
            label: t('Hawking Temperature', 'دمای هاوکینگ'),
            val: formatSci(hawkingK, 'K'),
            sub: t('Inversely proportional to mass', 'متناسب با عکس جرم سیاه‌چاله'),
          },
          {
            label: t('Evaporation Timescale', 'زمان تبخیر هاوکینگ'),
            val: formatSci(evapYears, 'yr'),
            sub: t('Vacuum decay without accretion', 'تبخیر در خلأ بدون برافزایش'),
          },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              padding: '0.8rem 0.95rem',
              background: 'rgba(5, 7, 12, 0.72)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="font-mono" style={{ fontSize: '0.63rem', color: 'var(--ink-silver)', textTransform: 'uppercase' }}>
              {card.label}
            </div>
            <div
              className="font-mono"
              style={{
                fontSize: '1.08rem',
                color: 'var(--ink-ivory)',
                margin: '0.25rem 0',
                direction: 'ltr',
                unicodeBidi: 'isolate',
                textAlign: isFa ? 'right' : 'left',
              }}
            >
              {card.val}
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>{card.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
