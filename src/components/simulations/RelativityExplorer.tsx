import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

export const RelativityExplorer: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [beta, setBeta] = useState(0.8); // v / c
  const [tripLy, setTripLy] = useState(10); // Earth-frame distance in light-years
  const [running, setRunning] = useState(true);
  const [earthTime, setEarthTime] = useState(0); // arbitrary seconds for light clock animation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const clampedBeta = Math.min(Math.max(beta, 0), 0.995);
  const gamma = 1 / Math.sqrt(1 - clampedBeta * clampedBeta);

  const earthTripYears = clampedBeta > 0 ? tripLy / clampedBeta : Infinity;
  const travelerTripYears = clampedBeta > 0 ? earthTripYears / gamma : Infinity;
  const contractedLy = tripLy / gamma;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!running || prefersReduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setEarthTime((t) => t + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  // Draw Minkowski Spacetime & Light-Clock visualization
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

    ctx.clearRect(0, 0, w, h);

    // Split canvas: Left = Twin Light Clocks, Right = Minkowski Diagram
    const splitX = w * 0.46;

    // Background panels
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(242, 236, 225, 0.1)';
    ctx.beginPath();
    ctx.moveTo(splitX, 16);
    ctx.lineTo(splitX, h - 16);
    ctx.stroke();

    // --- LEFT: Synchronized Light Clocks ---
    ctx.direction = isFa ? 'rtl' : 'ltr';
    ctx.textAlign = isFa ? 'right' : 'left';
    ctx.fillStyle = '#c6a46c';
    ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
    ctx.fillText(t('LIGHT CLOCKS (PHOTON BOUNCE)', 'ساعت‌های نوری (رفت‌وبرگشت فوتون)'), isFa ? splitX - 18 : 20, 28);

    const drawClock = (
      cx: number,
      topY: number,
      mirrorH: number,
      phase: number,
      horizontalShift: number,
      label: string,
      rateText: string,
      accent: string
    ) => {
      const clockW = 54;
      // Mirrors
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - clockW / 2, topY);
      ctx.lineTo(cx + clockW / 2, topY);
      ctx.moveTo(cx - clockW / 2, topY + mirrorH);
      ctx.lineTo(cx + clockW / 2, topY + mirrorH);
      ctx.stroke();

      // Photon vertical position: triangle wave 0..1..0
      const cycle = phase % 2;
      const u = cycle <= 1 ? cycle : 2 - cycle;
      const py = topY + mirrorH * (1 - u);
      const px = cx + horizontalShift * (cycle <= 1 ? (u - 0.5) * 28 : (0.5 - u) * 28);

      // Diagonal light path preview for moving clock
      if (horizontalShift > 0.05) {
        ctx.strokeStyle = 'rgba(74, 143, 231, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - horizontalShift * 14, topY + mirrorH);
        ctx.lineTo(cx, topY);
        ctx.lineTo(cx + horizontalShift * 14, topY + mirrorH);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Photon dot
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f2ece1';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '12px "Inter", sans-serif';
      ctx.fillText(label, cx, topY + mirrorH + 22);
      ctx.fillStyle = '#8d97a8';
      ctx.font = isFa ? '11px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(rateText, cx, topY + mirrorH + 38);
      ctx.textAlign = 'left';
      ctx.direction = 'ltr';
    };

    const clockTop = 58;
    const mirrorH = Math.max(95, h - 135);
    const freq = 0.7;
    drawClock(
      splitX * 0.28,
      clockTop,
      mirrorH,
      earthTime * freq,
      0,
      t('Observer S (Rest)', 'ناظر S (ساکن)'),
      t('Rate: 1.000×', 'آهنگ: 1.000×'),
      '#c6a46c'
    );

    drawClock(
      splitX * 0.72,
      clockTop,
      mirrorH,
      (earthTime * freq) / gamma,
      clampedBeta,
      t(`Traveler S' (${clampedBeta.toFixed(2)}c)`, `مسافر S' (${clampedBeta.toFixed(2)}c)`),
      t(`Rate: ${(1 / gamma).toFixed(3)}×`, `آهنگ: ${(1 / gamma).toFixed(3)}×`),
      '#4a8fe7'
    );

    // --- RIGHT: Minkowski Spacetime Diagram ---
    const mx = splitX + (w - splitX) * 0.45;
    const my = h - 54;
    const axisLen = Math.min(w - splitX - 70, h - 90) * 0.75;

    ctx.direction = isFa ? 'rtl' : 'ltr';
    ctx.textAlign = isFa ? 'right' : 'left';
    ctx.fillStyle = '#c6a46c';
    ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
    ctx.fillText(t('MINKOWSKI SPACETIME (ct vs x)', 'نمودار فضا-زمان مینکوفسکی (ct برحسب x)'), isFa ? w - 20 : splitX + 20, 28);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';

    // Grid
    ctx.strokeStyle = 'rgba(242, 236, 225, 0.06)';
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(mx + (i * axisLen) / 3, my - axisLen);
      ctx.lineTo(mx + (i * axisLen) / 3, my + 20);
      ctx.stroke();
    }

    // Light cone (45 deg)
    ctx.strokeStyle = 'rgba(198, 164, 108, 0.5)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mx - axisLen * 0.85, my - axisLen * 0.85);
    ctx.lineTo(mx, my);
    ctx.lineTo(mx + axisLen * 0.85, my - axisLen * 0.85);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rest axes (x, ct)
    ctx.strokeStyle = 'rgba(242, 236, 225, 0.5)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(mx - axisLen * 0.9, my);
    ctx.lineTo(mx + axisLen * 0.9, my);
    ctx.moveTo(mx, my + 18);
    ctx.lineTo(mx, my - axisLen * 0.95);
    ctx.stroke();

    ctx.fillStyle = '#cfc7b8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('ct', mx + 6, my - axisLen * 0.9);
    ctx.fillText('x', mx + axisLen * 0.85, my + 14);
    ctx.fillStyle = 'rgba(198, 164, 108, 0.8)';
    ctx.fillText(t('light cone (x = ±ct)', 'مخروط نور (x = ±ct)'), mx + axisLen * 0.35, my - axisLen * 0.82);

    // Moving frame axes (ct', x') tilted by angle atan(beta)
    const dx = clampedBeta * axisLen * 0.85;
    const dy = axisLen * 0.85;

    ctx.strokeStyle = '#4a8fe7';
    ctx.lineWidth = 2;
    // ct' worldline (x = beta * ct)
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + dx, my - dy);
    ctx.stroke();

    // x' simultaneity line (ct = beta * x)
    ctx.beginPath();
    ctx.moveTo(mx - axisLen * 0.75, my + clampedBeta * axisLen * 0.75);
    ctx.lineTo(mx + axisLen * 0.75, my - clampedBeta * axisLen * 0.75);
    ctx.stroke();

    ctx.fillStyle = '#4a8fe7';
    ctx.fillText("ct'", mx + dx - 18, my - dy + 12);
    ctx.fillText(t("x' (simultaneity)", "x' (خط هم‌زمانی)"), Math.min(w - 115, mx + axisLen * 0.25), my - clampedBeta * axisLen * 0.25 - 10);
  }, [clampedBeta, earthTime, gamma, isFa, t]);

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.4rem' }}>
            {t('Interactive Apparatus · Special Relativity', 'دستگاه تعاملی · نسبیت خاص')}
          </div>
          <h3 className="section-heading" style={{ marginBottom: '0.25rem' }}>
            {t('Time Dilation, Length Contraction & Minkowski Geometry', 'اتساع زمان، انقباض طول و هندسهٔ مینکوفسکی')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
            {t('Exact inertial Lorentz kinematics (', 'سینماتیک دقیق لورنتس در چارچوب لخت (')}
            <MathFormula tex="c = 299{,}792{,}458\;\text{m/s}" />
            {t(
              '). Assumes uniform inertial cruise velocity (instantaneous turnaround neglected).',
              '). با فرض سرعت کروز یکنواخت لخت (صرف‌نظر از شتاب لحظهٔ بازگشت).'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="museum-btn-ghost"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? <Pause size={13} /> : <Play size={13} />}
            <span>{running ? t('Pause Clocks', 'توقف ساعت‌ها') : t('Resume Clocks', 'ادامهٔ ساعت‌ها')}</span>
          </button>
          <button
            type="button"
            className="museum-btn-ghost"
            onClick={() => {
              setBeta(0.8);
              setTripLy(10);
              setEarthTime(0);
            }}
          >
            <RotateCcw size={13} />
            <span>{t('Reset', 'بازنشانی')}</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          padding: '1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <label
            htmlFor="rel-beta"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}
          >
            <span>{t('RELATIVE VELOCITY (v / c)', 'سرعت نسبی (v / c)')}</span>
            <span style={{ color: 'var(--accent-gold)', direction: 'ltr', unicodeBidi: 'isolate' }}>
              {clampedBeta.toFixed(3)} c ({(clampedBeta * 299792.458).toFixed(0)} km/s)
            </span>
          </label>
          <input
            id="rel-beta"
            type="range"
            min={0}
            max={0.995}
            step={0.005}
            value={beta}
            onChange={(e) => setBeta(parseFloat(e.target.value))}
            className="instrument-slider"
          />
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            {[
              { label: t('ISS (0.000026c)', 'ایستگاه فضایی (0.000026c)'), val: 0.001 },
              { label: '0.50c', val: 0.5 },
              { label: '0.866c (γ=2)', val: 0.866 },
              { label: '0.99c', val: 0.99 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className="museum-btn-ghost"
                style={{ padding: '0.25rem 0.55rem', fontSize: '0.65rem' }}
                onClick={() => setBeta(p.val)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="rel-dist"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}
          >
            <span>{t('DESTINATION DISTANCE (REST FRAME)', 'فاصلهٔ مقصد (در چارچوب سکون)')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{tripLy.toFixed(1)} {t('light-years', 'سال نوری')}</span>
          </label>
          <input
            id="rel-dist"
            type="range"
            min={1}
            max={100}
            step={0.5}
            value={tripLy}
            onChange={(e) => setTripLy(parseFloat(e.target.value))}
            className="instrument-slider"
          />
          <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-silver)', marginTop: '0.6rem' }}>
            {t('Example: Alpha Centauri ≈ 4.37 ly · Vega ≈ 25 ly', 'نمونه: آلفا قنطورس ≈ ۴٫۳۷ سال نوری · وگا ≈ ۲۵ سال نوری')}
          </div>
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '290px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      />

      {/* Telemetry Readouts */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.85rem',
        }}
      >
        {[
          {
            label: t('Lorentz Factor (γ)', 'ضریب لورنتس (γ)'),
            value: gamma.toFixed(4),
            sub: '1 / √(1 − β²)',
          },
          {
            label: t('Rest Frame Duration (Δt)', 'مدت‌زمان در چارچوب زمین (Δt)'),
            value: Number.isFinite(earthTripYears) ? `${earthTripYears.toFixed(2)} ${t('yr', 'سال')}` : '∞',
            sub: t('Clock stationary on Earth', 'ساعتِ ساکن روی زمین'),
          },
          {
            label: t('Traveler Proper Time (Δτ)', 'زمان ویژهٔ مسافر (Δτ)'),
            value: Number.isFinite(travelerTripYears) ? `${travelerTripYears.toFixed(2)} ${t('yr', 'سال')}` : '∞',
            sub: t(`Clock runs at ${(100 / gamma).toFixed(1)}% rate`, `تپش ساعت با نرخ ${(100 / gamma).toFixed(1)}٪`),
          },
          {
            label: t('Contracted Distance (L)', 'فاصلهٔ منقبض‌شده (L)'),
            value: `${contractedLy.toFixed(2)} ${t('ly', 'سال نوری')}`,
            sub: t(`From ${tripLy.toFixed(1)} ly rest separation`, `از فاصلهٔ سکون ${tripLy.toFixed(1)} سال نوری`),
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              padding: '0.85rem 1rem',
              background: 'rgba(5, 7, 12, 0.7)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="font-mono" style={{ fontSize: '0.65rem', color: 'var(--ink-silver)', textTransform: 'uppercase' }}>
              {item.label}
            </div>
            <div className="font-mono" style={{ fontSize: '1.35rem', color: 'var(--ink-ivory)', margin: '0.2rem 0' }}>
              {item.value}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{item.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
