import React, { useEffect, useRef, useState } from 'react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

type ExperimentId =
  | 'electric-field'
  | 'magnetic-wire'
  | 'faraday-induction'
  | 'ac-vs-dc'
  | 'tesla-coil'
  | 'em-wave';

interface Charge {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  q: number; // -3..+3 microcoulombs
}

const EXPERIMENTS: { id: ExperimentId; num: string; title: string; titleFa: string; law: string; lawFa: string }[] = [
  { id: 'electric-field', num: '01', title: 'Electric Field & Equipotentials', titleFa: 'میدان الکتریکی و هم‌پتانسیل‌ها', law: 'Coulomb’s Law & Gauss’s Law', lawFa: 'قانون کولن و گاوس' },
  { id: 'magnetic-wire', num: '02', title: 'Magnetic Field Around Conductor', titleFa: 'میدان مغناطیسی پیرامون رسانا', law: 'Ampère–Biot–Savart Law', lawFa: 'قانون آمپر و بیو–ساوار' },
  { id: 'faraday-induction', num: '03', title: 'Electromagnetic Induction', titleFa: 'القا‌ی الکترومغناطیسی', law: 'Faraday–Lenz Law', lawFa: 'قانون فارادی–لنز' },
  { id: 'ac-vs-dc', num: '04', title: 'AC vs DC & Transmission Loss', titleFa: 'مقایسه AC با DC و تلفات انتقال', law: 'War of the Currents Physics', lawFa: 'فیزیک جنگ جریان‌ها' },
  { id: 'tesla-coil', num: '05', title: 'Resonant Transformer (Tesla Coil)', titleFa: 'ترانسفورماتور تشدیدی (سیم‌پیچ تسلا)', law: 'Coupled LC Resonance', lawFa: 'تشدید LC جفت‌شده' },
  { id: 'em-wave', num: '06', title: 'Electromagnetic Wave Propagation', titleFa: 'انتشار موج الکترومغناطیسی', law: 'Maxwell’s Wave Equation', lawFa: 'معادلهٔ موج ماکسول' },
];

export const ElectricAgeLab: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [activeExp, setActiveExp] = useState<ExperimentId>('electric-field');

  // 1. Electric Field state
  const [charges, setCharges] = useState<Charge[]>([
    { x: 0.34, y: 0.5, q: 2 },
    { x: 0.66, y: 0.5, q: -2 },
  ]);
  const [showEquipotential, setShowEquipotential] = useState(true);

  // 2. Magnetic wire state
  const [currentAmps, setCurrentAmps] = useState(12); // -25 to +25 A

  // 3. Faraday induction state
  const [magnetFreq, setMagnetFreq] = useState(1.2); // Hz
  const [coilTurns, setCoilTurns] = useState(120);

  // 4. AC vs DC state
  const gridPowerMW = 10; // MW load
  const [acVoltageKV, setAcVoltageKV] = useState(110); // kV
  const [dcVoltageKV, setDcVoltageKV] = useState(2.2); // low-voltage Edison DC ~0.22–2.2 kV
  const [lineResistance, setLineResistance] = useState(8); // Ohms

  // 5. Tesla coil state
  const [primaryCapNF, setPrimaryCapNF] = useState(25); // nF
  const [primaryIndUH, setPrimaryIndUH] = useState(40); // uH
  const secondaryFreqKHz = 159.15; // f_2 fixed ~159.15 kHz (L2=10 mH, C2=100 pF)

  // 6. EM wave state
  const [waveFreqMHz, setWaveFreqMHz] = useState(100);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setPhase((p) => p + dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Derived metrics
  const primaryFreqKHz = 1e3 / (2 * Math.PI * Math.sqrt(primaryIndUH * 1e-6 * primaryCapNF * 1e-9)) / 1000;
  const detuneRatio = Math.abs(primaryFreqKHz - secondaryFreqKHz) / secondaryFreqKHz;
  const resonanceGain = 1 / Math.sqrt(1 + Math.pow(detuneRatio * 14, 2)); // Q-factor curve
  const secondaryPeakKV = 12 * Math.sqrt(10000 / primaryIndUH) * resonanceGain;

  // Transmission line losses: P_loss = (P / V)^2 * R
  const pWatts = gridPowerMW * 1e6;
  const acCurrent = pWatts / (acVoltageKV * 1e3);
  const dcCurrent = pWatts / (dcVoltageKV * 1e3);
  const acLossMW = (acCurrent * acCurrent * lineResistance) / 1e6;
  const dcLossMW = (dcCurrent * dcCurrent * lineResistance) / 1e6;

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

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#06090f';
    ctx.fillRect(0, 0, w, h);

    if (activeExp === 'electric-field') {
      // Equipotential heatmap + vector field arrows
      if (showEquipotential) {
        const cell = 10;
        for (let x = 0; x < w; x += cell) {
          for (let y = 0; y < h; y += cell) {
            let v = 0;
            for (const c of charges) {
              const dx = x - c.x * w;
              const dy = y - c.y * h;
              const r = Math.max(14, Math.hypot(dx, dy));
              v += (c.q * 120) / r;
            }
            const clamped = Math.max(-1, Math.min(1, v * 0.14));
            if (Math.abs(clamped) > 0.03) {
              ctx.fillStyle =
                clamped > 0
                  ? `rgba(200, 138, 75, ${clamped * 0.25})`
                  : `rgba(74, 143, 231, ${-clamped * 0.28})`;
              ctx.fillRect(x, y, cell, cell);
            }
          }
        }
      }

      // Vector grid
      const step = 30;
      for (let x = 22; x < w - 18; x += step) {
        for (let y = 22; y < h - 18; y += step) {
          let ex = 0;
          let ey = 0;
          let nearCharge = false;
          for (const c of charges) {
            const dx = x - c.x * w;
            const dy = y - c.y * h;
            const r2 = dx * dx + dy * dy;
            if (r2 < 420) {
              nearCharge = true;
              break;
            }
            const r = Math.sqrt(r2);
            const eMag = (c.q * 9000) / r2;
            ex += eMag * (dx / r);
            ey += eMag * (dy / r);
          }
          if (nearCharge) continue;
          const mag = Math.hypot(ex, ey);
          if (mag < 0.05) continue;
          const ux = ex / mag;
          const uy = ey / mag;
          const len = Math.min(16, 6 + Math.log1p(mag) * 4);
          const alpha = Math.min(0.9, 0.22 + mag * 0.35);

          ctx.strokeStyle = `rgba(242, 236, 225, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x - ux * len * 0.4, y - uy * len * 0.4);
          ctx.lineTo(x + ux * len * 0.6, y + uy * len * 0.6);
          ctx.stroke();

          // Arrowhead
          const ax = x + ux * len * 0.6;
          const ay = y + uy * len * 0.6;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - ux * 4 + uy * 2.5, ay - uy * 4 - ux * 2.5);
          ctx.lineTo(ax - ux * 4 - uy * 2.5, ay - uy * 4 + ux * 2.5);
          ctx.closePath();
          ctx.fillStyle = `rgba(242, 236, 225, ${alpha})`;
          ctx.fill();
        }
      }

      // Draw charges
      charges.forEach((c) => {
        const cx = c.x * w;
        const cy = c.y * h;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = c.q >= 0 ? '#c88a4b' : '#4a8fe7';
        ctx.fill();
        ctx.strokeStyle = '#f2ece1';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#05070c';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.q >= 0 ? `+${c.q}` : `${c.q}`, cx, cy);
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    } else if (activeExp === 'magnetic-wire') {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const absI = Math.abs(currentAmps);
      const dir = currentAmps >= 0 ? 1 : -1;

      // Concentric field rings B = mu0 * I / (2 * pi * r)
      const radii = [32, 58, 88, 122, 160];
      radii.forEach((r, idx) => {
        const alpha = Math.min(0.9, (absI / 25) * (0.88 - idx * 0.14) + 0.08);
        ctx.strokeStyle = `rgba(74, 143, 231, ${alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        if (absI > 0.5) {
          // Animated directional arrows along ring
          const count = 4 + idx;
          for (let k = 0; k < count; k++) {
            const ang = (k / count) * Math.PI * 2 + dir * phase * (1.8 / (1 + idx * 0.4));
            const ax = cx + Math.cos(ang) * r;
            const ay = cy + Math.sin(ang) * r;
            const tx = -Math.sin(ang) * dir;
            const ty = Math.cos(ang) * dir;
            ctx.fillStyle = `rgba(122, 179, 255, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(ax + tx * 6, ay + ty * 6);
            ctx.lineTo(ax - tx * 3 + ty * 3.5, ay - ty * 3 - tx * 3.5);
            ctx.lineTo(ax - tx * 3 - ty * 3.5, ay - ty * 3 + tx * 3.5);
            ctx.closePath();
            ctx.fill();
          }
        }
      });

      // Cross-section of copper conductor
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#c88a4b';
      ctx.fill();
      ctx.strokeStyle = '#f2ece1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Current out of page (dot) or into page (cross)
      ctx.strokeStyle = '#05070c';
      ctx.fillStyle = '#05070c';
      ctx.lineWidth = 2;
      if (currentAmps >= 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy - 5);
        ctx.lineTo(cx + 5, cy + 5);
        ctx.moveTo(cx + 5, cy - 5);
        ctx.lineTo(cx - 5, cy + 5);
        ctx.stroke();
      }

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#f2ece1';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(
        currentAmps >= 0
          ? t('CURRENT OUT OF PAGE (⊙) → CCW MAGNETIC FIELD', 'جریان برون‌سو (⊙) ← میدان مغناطیسی پادساعتگرد')
          : t('CURRENT INTO PAGE (⊗) → CW MAGNETIC FIELD', 'جریان درون‌سو (⊗) ← میدان مغناطیسی ساعتگرد'),
        isFa ? w - 18 : 18,
        26
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
    } else if (activeExp === 'faraday-induction') {
      // Left: oscillating magnet + solenoid; Right: live EMF trace
      const splitX = w * 0.46;
      const cy = h * 0.52;
      const osc = Math.sin(phase * magnetFreq * Math.PI * 2);
      const vel = Math.cos(phase * magnetFreq * Math.PI * 2) * magnetFreq;
      const magnetX = splitX * 0.38 + osc * 48;
      const coilX = splitX * 0.68;

      // Magnet
      ctx.fillStyle = '#a84a42';
      ctx.fillRect(magnetX - 42, cy - 15, 42, 30);
      ctx.fillStyle = '#4a8fe7';
      ctx.fillRect(magnetX, cy - 15, 42, 30);
      ctx.fillStyle = '#f2ece1';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText('S', magnetX - 24, cy + 4);
      ctx.fillText('N', magnetX + 16, cy + 4);

      // Solenoid coil windings
      const loops = Math.min(10, Math.max(4, Math.round(coilTurns / 25)));
      ctx.strokeStyle = '#c88a4b';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < loops; i++) {
        ctx.beginPath();
        ctx.ellipse(coilX + i * 7, cy, 8, 36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Live induced EMF wave on right half
      const gx0 = splitX + 24;
      const gw = w - gx0 - 20;
      const gMidY = h * 0.54;
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.2)';
      ctx.beginPath();
      ctx.moveTo(gx0, gMidY);
      ctx.lineTo(gx0 + gw, gMidY);
      ctx.stroke();

      ctx.beginPath();
      const amp = Math.min(72, (coilTurns / 120) * Math.abs(magnetFreq) * 26);
      for (let i = 0; i <= 140; i++) {
        const t = i / 140;
        const val = Math.cos((phase - (1 - t) * 1.4) * magnetFreq * Math.PI * 2);
        const px = gx0 + t * gw;
        const py = gMidY - val * amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#7ab3ff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#c6a46c';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillText(
        t('INDUCED EMF: ℰ(t) = −N · dΦ_B/dt', 'نیروی محرکهٔ القایی: ℰ(t) = −N · dΦ_B/dt'),
        isFa ? w - 20 : gx0,
        26
      );
      ctx.fillStyle = '#f2ece1';
      ctx.fillText(
        t(
          `Instantaneous EMF ∝ ${(vel * (coilTurns / 100)).toFixed(2)} V (scaled)`,
          `ولتاژ لحظه‌ای القایی ∝ ${(vel * (coilTurns / 100)).toFixed(2)} V`
        ),
        isFa ? w - 20 : gx0,
        h - 18
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
    } else if (activeExp === 'ac-vs-dc') {
      // Oscilloscope showing AC (60 Hz polyphase) vs constant DC
      const pad = 34;
      const midY = h * 0.52;
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.16)';
      ctx.beginPath();
      ctx.moveTo(pad, midY);
      ctx.lineTo(w - pad, midY);
      ctx.stroke();

      // DC constant line
      ctx.strokeStyle = '#c88a4b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pad, midY - 42);
      ctx.lineTo(w - pad, midY - 42);
      ctx.stroke();

      // 3-phase AC waveforms (Tesla polyphase)
      const phases = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
      phases.forEach((phi, idx) => {
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const t = i / 200;
          const y = midY - Math.sin(t * Math.PI * 4 - phase * 3.5 + phi) * 76;
          const x = pad + t * (w - pad * 2);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = idx === 0 ? '#4a8fe7' : 'rgba(74, 143, 231, 0.35)';
        ctx.lineWidth = idx === 0 ? 2.2 : 1.2;
        ctx.stroke();
      });

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#4a8fe7';
      ctx.fillText(
        t(
          'POLYPHASE AC (Tesla / Westinghouse — transformer-steppable)',
          'جریان متناوب چندفاز AC (تسلا / وستینگهاوس — قابل تبدیل ولتاژ با ترانس)'
        ),
        isFa ? w - pad : pad,
        26
      );
      ctx.fillStyle = '#c88a4b';
      ctx.fillText(
        t('CONSTANT DC (Edison — fixed low-voltage distribution)', 'جریان مستقیم ثابت DC (ادیسون — توزیع با ولتاژ پایین و ثابت)'),
        isFa ? w - pad : pad,
        44
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
    } else if (activeExp === 'tesla-coil') {
      // Primary LC tank + Secondary tall resonator + Toroid + High-voltage corona streamers
      const cx = w * 0.42;
      const baseY = h - 32;

      // Primary flat spiral
      ctx.strokeStyle = '#c88a4b';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, baseY - 12 - i * 7, 68 - i * 5, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Secondary solenoid
      ctx.strokeStyle = '#d9b583';
      ctx.lineWidth = 1.4;
      for (let y = baseY - 38; y > 78; y -= 5) {
        ctx.beginPath();
        ctx.moveTo(cx - 22, y);
        ctx.lineTo(cx + 22, y);
        ctx.stroke();
      }

      // Top toroid terminal
      ctx.fillStyle = '#9aa4b5';
      ctx.beginPath();
      ctx.ellipse(cx, 66, 46, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2ece1';
      ctx.stroke();

      // High-voltage discharge arcs scaled by resonanceGain
      const arcCount = Math.max(1, Math.round(resonanceGain * 6));
      for (let a = 0; a < arcCount; a++) {
        const dirAngle = -0.8 + a * 0.38 + Math.sin(phase * 11 + a) * 0.12;
        const reach = 35 + resonanceGain * 115;
        ctx.beginPath();
        let px = cx + (a % 2 === 0 ? 44 : -44);
        let py = 66;
        ctx.moveTo(px, py);
        const segs = 7;
        for (let s = 1; s <= segs; s++) {
          const side = a % 2 === 0 ? 1 : -1;
          px += side * (reach / segs) * Math.cos(dirAngle * 0.4) + Math.sin(phase * 30 + s * 3 + a) * 7;
          py += (reach / segs) * Math.sin(dirAngle * 0.5) + Math.cos(phase * 25 + s * 4) * 6;
          ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(122, 179, 255, ${0.35 + resonanceGain * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Resonance curve on right
      const rx0 = w * 0.65;
      const rw = w - rx0 - 24;
      const ryBase = h - 42;
      ctx.strokeStyle = 'rgba(242, 236, 225, 0.25)';
      ctx.beginPath();
      ctx.moveTo(rx0, ryBase);
      ctx.lineTo(rx0 + rw, ryBase);
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const f = 80 + (i / 100) * 160; // 80..240 kHz
        const d = (f - secondaryFreqKHz) / secondaryFreqKHz;
        const gain = 1 / Math.sqrt(1 + Math.pow(d * 14, 2));
        const px = rx0 + (i / 100) * rw;
        const py = ryBase - gain * 135;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#c88a4b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Marker at primary frequency
      const markerFrac = Math.max(0, Math.min(1, (primaryFreqKHz - 80) / 160));
      const mx = rx0 + markerFrac * rw;
      const my = ryBase - resonanceGain * 135;
      ctx.fillStyle = '#7ab3ff';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f2ece1';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`f₁ = ${primaryFreqKHz.toFixed(1)} kHz | f₂ = ${secondaryFreqKHz.toFixed(1)} kHz`, rx0, 26);
    } else if (activeExp === 'em-wave') {
      // Transverse orthogonal E (vertical gold) and B (oblique blue)
      const pad = 34;
      const cy = h * 0.52;
      const len = w - pad * 2;
      const k = (waveFreqMHz / 50) * 0.032;

      ctx.strokeStyle = 'rgba(242, 236, 225, 0.28)';
      ctx.beginPath();
      ctx.moveTo(pad, cy);
      ctx.lineTo(pad + len, cy);
      ctx.stroke();

      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const x = pad + (i / steps) * len;
        const val = Math.sin((x - pad) * k - phase * 4.5);
        const eH = val * 74;
        const bX = val * 26;
        const bY = -val * 26;

        if (i % 3 === 0) {
          ctx.strokeStyle = 'rgba(200, 138, 75, 0.45)';
          ctx.beginPath();
          ctx.moveTo(x, cy);
          ctx.lineTo(x, cy - eH);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(74, 143, 231, 0.45)';
          ctx.beginPath();
          ctx.moveTo(x, cy);
          ctx.lineTo(x + bX, cy + bY);
          ctx.stroke();
        }
      }

      // E-envelope
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = pad + (i / steps) * len;
        const eH = Math.sin((x - pad) * k - phase * 4.5) * 74;
        if (i === 0) ctx.moveTo(x, cy - eH);
        else ctx.lineTo(x, cy - eH);
      }
      ctx.strokeStyle = '#c88a4b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // B-envelope
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = pad + (i / steps) * len;
        const val = Math.sin((x - pad) * k - phase * 4.5);
        if (i === 0) ctx.moveTo(x + val * 26, cy - val * 26);
        else ctx.lineTo(x + val * 26, cy - val * 26);
      }
      ctx.strokeStyle = '#4a8fe7';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#c88a4b';
      ctx.fillText(t('E(z,t) ELECTRIC FIELD (VERTICAL)', 'E(z,t) میدان الکتریکی (عمودی)'), isFa ? w - pad : pad, 26);
      ctx.fillStyle = '#4a8fe7';
      ctx.fillText(
        t('B(z,t) MAGNETIC FIELD (ORTHOGONAL) · PROPAGATING AT c', 'B(z,t) میدان مغناطیسی (عمود بر آن) · انتشار با سرعت نور c'),
        isFa ? w - pad : pad,
        44
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
    }
  }, [
    activeExp,
    charges,
    showEquipotential,
    currentAmps,
    magnetFreq,
    coilTurns,
    phase,
    primaryFreqKHz,
    resonanceGain,
    waveFreqMHz,
    isFa,
    t,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeExp !== 'electric-field' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setCharges((prev) => {
      if (prev.length >= 6) return prev.slice(1).concat({ x: nx, y: ny, q: prev.length % 2 === 0 ? 2 : -2 });
      return [...prev, { x: nx, y: ny, q: prev.length % 2 === 0 ? 2 : -2 }];
    });
  };

  return (
    <div className="museum-plate" style={{ padding: '1.5rem' }}>
      <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
        {t('Interactive Apparatus · Six Electromagnetism Experiments', 'دستگاه تعاملی · شش آزمایش الکترومغناطیس')}
      </div>
      <h3 className="section-heading">{t('The Electric Age Laboratory', 'آزمایشگاهِ عصر الکتریسیته')}</h3>

      {/* Experiment Selector Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '0.5rem',
          marginBottom: '1.25rem',
        }}
      >
        {EXPERIMENTS.map((exp) => (
          <button
            key={exp.id}
            type="button"
            className="museum-btn-ghost"
            data-active={activeExp === exp.id}
            onClick={() => setActiveExp(exp.id)}
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              textAlign: isFa ? 'right' : 'left',
              padding: '0.7rem 0.85rem',
              textTransform: 'none',
              letterSpacing: 'normal',
            }}
          >
            <span className="font-mono" style={{ fontSize: '0.64rem', color: 'var(--electric-copper)' }}>
              {t(`EXP ${exp.num}`, `آزمایش ${exp.num}`)} · {t(exp.law, exp.lawFa)}
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-ivory)', marginTop: '0.2rem' }}>
              {t(exp.title, exp.titleFa)}
            </span>
          </button>
        ))}
      </div>

      {/* Controls per experiment */}
      <div
        style={{
          padding: '1rem 1.25rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1rem',
        }}
      >
        {activeExp === 'electric-field' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.88rem', color: 'var(--ink-parchment)' }}>
              {t(
                'Click anywhere inside the field chamber to place alternating point charges (max 6). Field vectors follow ',
                'در هر نقطه از محفظه کلیک کنید تا بارهای نقطه‌ایِ متناوب قرار گیرند (حداکثر ۶ بار). بردارهای میدان تابع '
              )}
              <MathFormula tex="\mathbf{E}(\mathbf{r}) = \sum_i \frac{k_e q_i}{|\mathbf{r}-\mathbf{r}_i|^2}\hat{r}_i" />.
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="museum-btn-ghost" onClick={() => setShowEquipotential((s) => !s)}>
                {showEquipotential ? t('Hide Equipotential', 'نهفتن هم‌پتانسیل‌ها') : t('Show Equipotential', 'نمایش هم‌پتانسیل‌ها')}
              </button>
              <button
                type="button"
                className="museum-btn-ghost"
                onClick={() =>
                  setCharges([
                    { x: 0.34, y: 0.5, q: 2 },
                    { x: 0.66, y: 0.5, q: -2 },
                  ])
                }
              >
                {t('Reset Dipole', 'بازنشانی دوقطبی')}
              </button>
            </div>
          </div>
        )}

        {activeExp === 'magnetic-wire' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label htmlFor="mag-i" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}>
                <span>{t('CONDUCTOR CURRENT (I)', 'شدت جریان رسانا (I)')}</span>
                <span style={{ color: 'var(--electric-blue)', direction: 'ltr', unicodeBidi: 'isolate' }}>
                  {currentAmps > 0 ? `+${currentAmps}` : currentAmps} A
                </span>
              </label>
              <input
                id="mag-i"
                type="range"
                min={-25}
                max={25}
                step={1}
                value={currentAmps}
                onChange={(e) => setCurrentAmps(parseInt(e.target.value, 10))}
                className="instrument-slider"
              />
            </div>
            <div className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--ink-parchment)' }}>
              {t('At r = 5 cm:', 'در فاصلهٔ r = 5 cm:')} B = {((4e-7 * Math.PI * Math.abs(currentAmps)) / (2 * Math.PI * 0.05) * 1e6).toFixed(1)} μT (<MathFormula tex="B = \frac{\mu_0 I}{2\pi r}" />)
            </div>
          </div>
        )}

        {activeExp === 'faraday-induction' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label htmlFor="far-freq" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}>
                <span>{t('MAGNET OSCILLATION RATE', 'نرخ نوسان آهنربا')}</span>
                <span style={{ color: 'var(--electric-blue)' }}>{magnetFreq.toFixed(1)} Hz</span>
              </label>
              <input id="far-freq" type="range" min={0.2} max={3.0} step={0.1} value={magnetFreq} onChange={(e) => setMagnetFreq(parseFloat(e.target.value))} className="instrument-slider" />
            </div>
            <div>
              <label htmlFor="far-turns" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}>
                <span>{t('COIL WINDINGS (N)', 'تعداد دور سیم‌پیچ (N)')}</span>
                <span style={{ color: 'var(--electric-copper)' }}>{coilTurns} {t('turns', 'دور')}</span>
              </label>
              <input id="far-turns" type="range" min={25} max={250} step={5} value={coilTurns} onChange={(e) => setCoilTurns(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
          </div>
        )}

        {activeExp === 'ac-vs-dc' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
            <div>
              <label htmlFor="ac-v" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('AC LINE VOLTAGE', 'ولتاژ خط متناوب (AC)')}</span>
                <span style={{ color: 'var(--electric-blue)' }}>{acVoltageKV} kV</span>
              </label>
              <input id="ac-v" type="range" min={11} max={345} step={1} value={acVoltageKV} onChange={(e) => setAcVoltageKV(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div>
              <label htmlFor="dc-v" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('EARLY DC VOLTAGE', 'ولتاژ خط مستقیم (DC)')}</span>
                <span style={{ color: 'var(--electric-copper)' }}>{dcVoltageKV.toFixed(1)} kV</span>
              </label>
              <input id="dc-v" type="range" min={0.5} max={10} step={0.5} value={dcVoltageKV} onChange={(e) => setDcVoltageKV(parseFloat(e.target.value))} className="instrument-slider" />
            </div>
            <div>
              <label htmlFor="line-r" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('LINE RESISTANCE (R)', 'مقاومت خط انتقال (R)')}</span>
                <span>{lineResistance} Ω</span>
              </label>
              <input id="line-r" type="range" min={1} max={20} step={1} value={lineResistance} onChange={(e) => setLineResistance(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-parchment)' }}>
              {t(`For ${gridPowerMW} MW load (`, `برای بار ${gridPowerMW} مگاوات (`)}
              <MathFormula tex="P_{\text{loss}} = I^2 R" />
              {t('):', '):')}
              <br />
              {t('AC Loss:', 'تلفات AC:')} <strong style={{ color: 'var(--electric-blue)' }}>{acLossMW.toFixed(4)} MW</strong><br />
              {t('DC Loss:', 'تلفات DC:')} <strong style={{ color: 'var(--electric-copper)' }}>{Math.min(gridPowerMW, dcLossMW).toFixed(2)} MW</strong>
            </div>
          </div>
        )}

        {activeExp === 'tesla-coil' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label htmlFor="tc-cap" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('PRIMARY CAPACITOR (C₁)', 'خازن مدار اولیه (C₁)')}</span>
                <span style={{ color: 'var(--electric-copper)' }}>{primaryCapNF} nF</span>
              </label>
              <input id="tc-cap" type="range" min={10} max={60} step={1} value={primaryCapNF} onChange={(e) => setPrimaryCapNF(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div>
              <label htmlFor="tc-ind" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('PRIMARY INDUCTOR (L₁)', 'سلف مدار اولیه (L₁)')}</span>
                <span style={{ color: 'var(--electric-copper)' }}>{primaryIndUH} μH</span>
              </label>
              <input id="tc-ind" type="range" min={15} max={80} step={1} value={primaryIndUH} onChange={(e) => setPrimaryIndUH(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--ink-parchment)' }}>
              {t('Tune ', 'تنظیم ')}
              <MathFormula tex="f_1 = \frac{1}{2\pi\sqrt{L_1 C_1}}" />
              {t(' to match 159.2 kHz.', ' برای هم‌فرکانسی با 159.2 kHz.')}
              <br />
              {t('Peak Terminal:', 'ولتاژ قلهٔ ترمینال:')} <strong style={{ color: 'var(--electric-blue)' }}>{secondaryPeakKV.toFixed(0)} kV</strong> ({t(`${(resonanceGain * 100).toFixed(0)}% coupled`, `جفت‌شدگی ${(resonanceGain * 100).toFixed(0)}٪`)})
            </div>
          </div>
        )}

        {activeExp === 'em-wave' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label htmlFor="em-f" className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}>
                <span>{t('FREQUENCY (ν)', 'بسامد موج (ν)')}</span>
                <span style={{ color: 'var(--electric-blue)' }}>{waveFreqMHz} MHz</span>
              </label>
              <input id="em-f" type="range" min={30} max={240} step={5} value={waveFreqMHz} onChange={(e) => setWaveFreqMHz(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-parchment)' }}>
              {t('Wavelength', 'طول‌موج')} <MathFormula tex="\lambda = c/\nu" /> = {(299.792 / waveFreqMHz).toFixed(2)} m · <MathFormula tex="\mathbf{E} \perp \mathbf{B} \perp \mathbf{c}" />
            </div>
          </div>
        )}
      </div>

      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        style={{
          width: '100%',
          height: '290px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
          cursor: activeExp === 'electric-field' ? 'crosshair' : 'default',
        }}
      />
    </div>
  );
};
