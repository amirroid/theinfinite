import React, { useEffect, useRef, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Interactive Fourier Gaussian Wave-Packet Explorer
 * Demonstrates Heisenberg's Uncertainty Principle (sigma_x * sigma_p >= hbar / 2)
 * as an inherent mathematical duality of wave mechanics, not measurement noise.
 */
export const UncertaintyExplorer: React.FC = () => {
  const { t, isFa } = useLanguage();
  // Spatial standard deviation sigma_x in arbitrary scaled units (0.25 to 2.2)
  const [sigmaX, setSigmaX] = useState<number>(0.8);
  const [waveCount, setWaveCount] = useState<number>(11);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // For minimum-uncertainty Gaussian packet in natural units (hbar = 1): sigma_p = 1 / (2 * sigma_x)
  const sigmaP = 0.5 / sigmaX;
  const product = sigmaX * sigmaP; // exact minimum 0.500 * hbar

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

    const midX = w * 0.5;
    ctx.strokeStyle = 'rgba(242, 236, 225, 0.1)';
    ctx.beginPath();
    ctx.moveTo(midX, 14);
    ctx.lineTo(midX, h - 14);
    ctx.stroke();

    const drawPane = (
      x0: number,
      paneW: number,
      title: string,
      subtitle: string,
      sigma: number,
      maxRange: number,
      carrierFreq: number,
      color: string,
      fillRgba: string
    ) => {
      const baseY = h - 42;
      const plotH = h - 98;
      const cx = x0 + paneW * 0.5;

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#c6a46c';
      ctx.font = isFa ? '11px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(title, isFa ? x0 + paneW - 18 : x0 + 18, 26);
      ctx.fillStyle = '#8d97a8';
      ctx.font = isFa ? '10px "Mikhak", sans-serif' : '10px "JetBrains Mono", monospace';
      ctx.fillText(subtitle, isFa ? x0 + paneW - 18 : x0 + 18, 42);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';

      // Axis
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.25)';
      ctx.beginPath();
      ctx.moveTo(x0 + 18, baseY);
      ctx.lineTo(x0 + paneW - 18, baseY);
      ctx.stroke();

      // Probability density envelope |psi|^2
      ctx.beginPath();
      const samples = 180;
      for (let i = 0; i <= samples; i++) {
        const u = (i / samples) * 2 - 1; // -1..1
        const val = u * maxRange;
        const prob = Math.exp(-(val * val) / (2 * sigma * sigma));
        const px = x0 + 18 + (i / samples) * (paneW - 36);
        const py = baseY - prob * plotH;
        if (i === 0) ctx.moveTo(px, baseY);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x0 + paneW - 18, baseY);
      ctx.closePath();
      ctx.fillStyle = fillRgba;
      ctx.fill();

      // Envelope curve
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = (i / samples) * 2 - 1;
        const val = u * maxRange;
        const prob = Math.exp(-(val * val) / (2 * sigma * sigma));
        const px = x0 + 18 + (i / samples) * (paneW - 36);
        const py = baseY - prob * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Superposed carrier oscillations inside envelope (for position wavepacket)
      if (carrierFreq > 0) {
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const u = (i / samples) * 2 - 1;
          const val = u * maxRange;
          const env = Math.exp(-(val * val) / (4 * sigma * sigma));
          const wave = env * Math.cos(val * carrierFreq * 3.1);
          const px = x0 + 18 + (i / samples) * (paneW - 36);
          const py = baseY - plotH * 0.42 - wave * (plotH * 0.36);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(242, 236, 225, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // 1-sigma span indicator
      const sigmaPx = ((sigma / maxRange) * (paneW - 36)) / 2;
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.5)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - sigmaPx, baseY + 12);
      ctx.lineTo(cx + sigmaPx, baseY + 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cfc7b8';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`σ = ${sigma.toFixed(2)}`, cx, baseY + 26);
      ctx.textAlign = 'left';
    };

    drawPane(
      0,
      midX,
      t('POSITION SPACE |ψ(x)|²', 'فضای مکان |ψ(x)|²'),
      t('Superposition of Fourier plane waves', 'برهم‌نهی امواج تخت فوریه'),
      sigmaX,
      3.5,
      waveCount,
      '#c6a46c',
      'rgba(198, 164, 108, 0.16)'
    );

    drawPane(
      midX,
      w - midX,
      t('MOMENTUM SPACE |φ(p)|²', 'فضای تکانه |φ(p)|²'),
      t('Spread of wavenumbers (p = ħk)', 'پهنای اعداد موج (p = ħk)'),
      sigmaP,
      3.5,
      0,
      '#4a8fe7',
      'rgba(74, 143, 231, 0.18)'
    );
  }, [sigmaX, sigmaP, waveCount, isFa, t]);

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
        {t('Interactive Demonstration · Heisenberg Uncertainty', 'نمایش تعاملی · اصل عدم قطعیت هایزنبرگ')}
      </div>
      <h3 className="section-heading">{t('Wave-Packet Fourier Duality', 'دوگانگی فوریهٔ بستهٔ موج')}</h3>
      <p style={{ margin: '0 0 1.2rem', fontSize: '0.9rem', color: 'var(--ink-parchment)' }}>
        {t('To localize a quantum particle tightly in space (', 'برای جایگزینی دقیق ذرهٔ کوانتومی در فضا (')}
        <MathFormula tex="\sigma_x \to 0" />
        {t('), one must superpose a wide spectrum of wavelengths—and by de Broglie’s relation ', ')، باید طیف گسترده‌ای از طول‌موج‌ها را برهم‌نهی کرد—و بنابر رابطهٔ دوبروی ')}
        <MathFormula tex="p = h/\lambda" />
        {t(', a wide spectrum of momenta (', '، طیف گسترده‌ای از تکانه‌ها (')}
        <MathFormula tex="\sigma_p \to \infty" />
        {t(
          '). This is an intrinsic property of wave mechanics, not an imperfection of sensors.',
          ') پدید می‌آید. این سرشت ریاضی مکانیک موجی است، نه خطای ابزار اندازه‌گیری.'
        )}
      </p>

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
            htmlFor="unc-sigma-x"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span>{t('POSITION SPREAD (σₓ)', 'گستردگی مکان (σₓ)')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{sigmaX.toFixed(2)} {t('units', 'واحد')}</span>
          </label>
          <input
            id="unc-sigma-x"
            type="range"
            min={0.22}
            max={2.0}
            step={0.02}
            value={sigmaX}
            onChange={(e) => setSigmaX(parseFloat(e.target.value))}
            className="instrument-slider"
          />
        </div>
        <div>
          <label
            htmlFor="unc-k"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span>{t('CENTRAL WAVENUMBER (k₀)', 'عدد موج مرکزی (k₀)')}</span>
            <span style={{ color: 'var(--accent-blue)' }}>{waveCount} rad/unit</span>
          </label>
          <input
            id="unc-k"
            type="range"
            min={3}
            max={18}
            step={1}
            value={waveCount}
            onChange={(e) => setWaveCount(parseInt(e.target.value, 10))}
            className="instrument-slider"
          />
        </div>
        <div style={{ padding: '0.4rem 0.75rem', border: '1px solid var(--border-hairline)', background: 'rgba(5,7,12,0.7)' }}>
          <div className="font-mono" style={{ fontSize: '0.63rem', color: 'var(--ink-silver)' }}>
            {t('UNCERTAINTY PRODUCT (σₓ · σₚ)', 'حاصل‌ضرب عدم قطعیت (σₓ · σₚ)')}
          </div>
          <div className="font-mono" style={{ fontSize: '1.1rem', color: 'var(--ink-ivory)', direction: 'ltr', unicodeBidi: 'isolate' }}>
            {product.toFixed(3)} ħ ≥ 0.500 ħ
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '250px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
        }}
      />
    </div>
  );
};
