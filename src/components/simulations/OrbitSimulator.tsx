import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

export const OrbitSimulator: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [eccentricity, setEccentricity] = useState(0.2056); // Mercury default
  const [relativityPrecession, setRelativityPrecession] = useState(false);
  const [running, setRunning] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    x: 1,
    y: 0,
    vx: 0,
    vy: 1,
    trail: [] as { x: number; y: number }[],
    orbits: 0,
    lastY: 0,
  });

  const resetOrbit = (e: number) => {
    // At perihelion r_p = 1 - e, vis-viva speed v_p = sqrt((1 + e) / (1 - e)) in GM = 1, a = 1 units
    const rp = Math.max(0.2, 1 - e);
    const vp = Math.sqrt((1 + e) / rp);
    stateRef.current = {
      x: rp,
      y: 0,
      vx: 0,
      vy: vp,
      trail: [],
      orbits: 0,
      lastY: 0,
    };
  };

  useEffect(() => {
    resetOrbit(eccentricity);
  }, [eccentricity, relativityPrecession]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const stepPhysics = (dt: number) => {
      const s = stateRef.current;
      const subSteps = 6;
      const h = dt / subSteps;
      const grAlpha = relativityPrecession ? 0.012 : 0; // Exaggerated GR 1/r^4 potential term for visible perihelion advance

      for (let i = 0; i < subSteps; i++) {
        const r2 = s.x * s.x + s.y * s.y;
        const r = Math.sqrt(r2);
        const r3 = r2 * r;
        const grFactor = 1 + (3 * grAlpha) / r2;
        const ax = (-s.x / r3) * grFactor;
        const ay = (-s.y / r3) * grFactor;

        const xHalf = s.x + s.vx * (h * 0.5);
        const yHalf = s.y + s.y * 0 + s.vy * (h * 0.5);

        const vxNew = s.vx + ax * h;
        const vyNew = s.vy + ay * h;
        const prevY = s.y;

        s.x = xHalf + vxNew * (h * 0.5);
        s.y = yHalf + vyNew * (h * 0.5);
        s.vx = vxNew;
        s.vy = vyNew;

        if (prevY < 0 && s.y >= 0 && s.x > 0) {
          s.orbits += 1;
        }
      }

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 420) s.trail.shift();
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#06090f';
      ctx.fillRect(0, 0, w, h);

      if (running && !prefersReduced) {
        stepPhysics(0.045);
      }

      const cx = w * 0.58;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.25;

      // Subtle reference circle r = 1 AU
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.08)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Trail
      const s = stateRef.current;
      if (s.trail.length > 1) {
        ctx.beginPath();
        s.trail.forEach((pt, idx) => {
          const px = cx + pt.x * scale;
          const py = cy - pt.y * scale;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = relativityPrecession ? '#4a8fe7' : '#c6a46c';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Central Star
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      grad.addColorStop(0, '#fff7e6');
      grad.addColorStop(0.4, 'rgba(198, 164, 108, 0.6)');
      grad.addColorStop(1, 'rgba(198, 164, 108, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      // Planet
      const px = cx + s.x * scale;
      const py = cy - s.y * scale;
      ctx.fillStyle = '#f2ece1';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();

      // Telemetry HUD
      const r = Math.hypot(s.x, s.y);
      const speed = Math.hypot(s.vx, s.vy);
      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#c6a46c';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(
        t('TWO-BODY SYMPLECTIC ORBIT INTEGRATOR', 'انتگرال‌گیر سمپلکتیک مدار دو جسم'),
        isFa ? w - 16 : 16,
        24
      );
      ctx.fillStyle = '#cfc7b8';
      ctx.font = isFa ? '11px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(
        t(
          `r = ${r.toFixed(3)} a   |   v = ${(speed * 29.78).toFixed(1)} km/s (Earth=29.8)   |   Orbits: ${s.orbits}`,
          `تعداد چرخش: ${s.orbits}   |   r = ${r.toFixed(3)} a   |   v = ${(speed * 29.78).toFixed(1)} km/s`
        ),
        isFa ? w - 16 : 16,
        h - 14
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';

      if (running && !prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [running, relativityPrecession, isFa, t]);

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.4rem' }}>
            {t('Interactive Apparatus · Celestial Mechanics', 'دستگاه تعاملی · مکانیک سماوی')}
          </div>
          <h3 className="section-heading" style={{ marginBottom: '0.2rem' }}>
            {t('Planetary Orbit & Relativistic Precession', 'مدار سیاره‌ای و تقدیم حضیض نسبیتی')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
            {t("Integrates Newton’s inverse-square law (", 'انتگرال‌گیری از قانون عکس مجذور نیوتن (')}
            <MathFormula tex="\mathbf{a} = -\frac{GM}{r^3}\mathbf{r}" />
            {t('). Toggle the post-Newtonian ', '). با فعال‌سازی جملهٔ پسانیوتنی ')}
            <MathFormula tex="1/r^4" />
            {t(
              ' potential term (exaggerated for visual clarity) to observe rosette perihelion precession as in Mercury’s orbit.',
              ' (با ضریب اغراق‌شده برای وضوح بصری)، چرخش گل‌برگی محور حضیض مدار را همانند مدار عطارد مشاهده کنید.'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="museum-btn-ghost" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={13} /> : <Play size={13} />}
            <span>{running ? t('Pause', 'توقف') : t('Resume', 'ادامه')}</span>
          </button>
          <button type="button" className="museum-btn-ghost" onClick={() => resetOrbit(eccentricity)}>
            <RotateCcw size={13} />
            <span>{t('Reset', 'بازنشانی')}</span>
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          padding: '1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1rem',
          alignItems: 'center',
        }}
      >
        <div>
          <label
            htmlFor="orb-ecc"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span>{t('ORBITAL ECCENTRICITY (e)', 'خروج از مرکز مداری (e)')}</span>
            <span style={{ color: 'var(--accent-gold)' }}>{eccentricity.toFixed(3)}</span>
          </label>
          <input
            id="orb-ecc"
            type="range"
            min={0}
            max={0.75}
            step={0.01}
            value={eccentricity}
            onChange={(e) => setEccentricity(parseFloat(e.target.value))}
            className="instrument-slider"
          />
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.55rem', flexWrap: 'wrap' }}>
            {[
              { label: t('Earth (0.017)', 'زمین (0.017)'), val: 0.017 },
              { label: t('Mercury (0.206)', 'عطارد (0.206)'), val: 0.2056 },
              { label: t('Comet-like (0.65)', 'شبه‌دنباله‌دار (0.65)'), val: 0.65 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className="museum-btn-ghost"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.64rem' }}
                onClick={() => setEccentricity(p.val)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            type="button"
            className="museum-btn-ghost"
            data-active={relativityPrecession}
            onClick={() => setRelativityPrecession((v) => !v)}
          >
            <span>
              {relativityPrecession
                ? t('GR Perihelion Precession: ON', 'تقدیم حضیض نسبیت عام: روشن')
                : t('GR Perihelion Precession: OFF', 'تقدیم حضیض نسبیت عام: خاموش')}
            </span>
          </button>
          <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-silver)', direction: 'ltr', unicodeBidi: 'isolate' }}>
            Perihelion r_p = {(1 - eccentricity).toFixed(3)} a · Aphelion r_a = {(1 + eccentricity).toFixed(3)} a
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '290px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
        }}
      />
    </div>
  );
};
