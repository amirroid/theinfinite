import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Square } from 'lucide-react';
import { MathFormula } from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';

type WaveShape = 'sine' | 'triangle' | 'sawtooth' | 'square';

const WAVE_LABELS: Record<WaveShape, { en: string; fa: string }> = {
  sine: { en: 'sine', fa: 'سینوسی' },
  triangle: { en: 'triangle', fa: 'مثلثی' },
  sawtooth: { en: 'sawtooth', fa: 'اره‌ای' },
  square: { en: 'square', fa: 'مربعی' },
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNote(freq: number): string {
  const midi = 69 + 12 * Math.log2(freq / 440);
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  const sign = cents >= 0 ? `+${cents}` : `${cents}`;
  return `${name}${octave} (${sign}¢)`;
}

function evalWave(shape: WaveShape, phaseRad: number): number {
  const u = ((phaseRad / (Math.PI * 2)) % 1 + 1) % 1; // 0..1
  if (shape === 'sine') return Math.sin(phaseRad);
  if (shape === 'square') return u < 0.5 ? 1 : -1;
  if (shape === 'sawtooth') return 2 * u - 1;
  // triangle
  return 1 - 4 * Math.abs(Math.round(u - 0.25) - (u - 0.25));
}

export const FrequencyGeneratorLab: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const [f1, setF1] = useState(440);
  const [shape1, setShape1] = useState<WaveShape>('sine');
  const [osc2Enabled, setOsc2Enabled] = useState(true);
  const [f2, setF2] = useState(443); // 3 Hz acoustic beat default
  const [shape2, setShape2] = useState<WaveShape>('sine');
  const [volume, setVolume] = useState(0.22);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<{
    ctx: AudioContext;
    osc1: OscillatorNode;
    osc2: OscillatorNode;
    gain1: GainNode;
    gain2: GainNode;
    master: GainNode;
    analyser: AnalyserNode;
  } | null>(null);

  const initAudio = async () => {
    if (!audioRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      const master = ctx.createGain();
      const analyser = ctx.createAnalyser();

      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.78;

      osc1.type = shape1;
      osc1.frequency.value = f1;
      osc2.type = shape2;
      osc2.frequency.value = f2;

      gain1.gain.value = 0.5;
      gain2.gain.value = osc2Enabled ? 0.5 : 0;
      master.gain.value = 0.0001;

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(master);
      gain2.connect(master);
      master.connect(analyser);
      analyser.connect(ctx.destination);

      osc1.start();
      osc2.start();

      audioRef.current = { ctx, osc1, osc2, gain1, gain2, master, analyser };
    }
    if (audioRef.current.ctx.state === 'suspended') {
      await audioRef.current.ctx.resume();
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.ctx.close().catch(() => {});
        audioRef.current = null;
      }
    };
  }, []);

  // Sync parameters smoothly to live Web Audio nodes
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const now = a.ctx.currentTime;
    a.osc1.type = shape1;
    a.osc1.frequency.setTargetAtTime(f1, now, 0.02);
    a.osc2.type = shape2;
    a.osc2.frequency.setTargetAtTime(f2, now, 0.02);
    a.gain2.gain.setTargetAtTime(osc2Enabled ? 0.5 : 0.0, now, 0.03);
    a.master.gain.setTargetAtTime(playing ? volume * 0.45 : 0.0001, now, 0.04);
  }, [f1, shape1, f2, shape2, osc2Enabled, playing, volume]);

  const togglePlayback = async () => {
    if (!playing) {
      try {
        await initAudio();
        if (audioRef.current) {
          audioRef.current.master.gain.setTargetAtTime(
            volume * 0.45,
            audioRef.current.ctx.currentTime,
            0.05
          );
        }
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      if (audioRef.current) {
        audioRef.current.master.gain.setTargetAtTime(
          0.0001,
          audioRef.current.ctx.currentTime,
          0.04
        );
      }
      setPlaying(false);
    }
  };

  // Real-time Oscilloscope + FFT Spectrum Preview Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const startMs = performance.now();
    const timeBuf = new Float32Array(2048);
    const freqBuf = new Uint8Array(1024);

    const draw = (nowMs: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#05070b';
      ctx.fillRect(0, 0, w, h);

      const splitY = h * 0.54;
      ctx.strokeStyle = 'rgba(244, 239, 230, 0.1)';
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(w, splitY);
      ctx.stroke();

      const elapsed = prefersReduced ? 0 : (nowMs - startMs) / 1000;
      const liveAnalyser = playing && audioRef.current ? audioRef.current.analyser : null;

      // --- TOP: TIME-DOMAIN OSCILLOSCOPE ---
      const scopeMid = splitY * 0.52;
      ctx.strokeStyle = 'rgba(244, 239, 230, 0.12)';
      ctx.beginPath();
      ctx.moveTo(16, scopeMid);
      ctx.lineTo(w - 16, scopeMid);
      ctx.stroke();

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#d4a96a';
      ctx.font = isFa ? '12px "Mikhak", sans-serif' : '11px "IBM Plex Mono", monospace';
      ctx.fillText(
        liveAnalyser
          ? t('LIVE AUDIO ANALYSER · TIME-DOMAIN WAVEFORM', 'تحلیلگر زندهٔ صدا · شکل موج در حوزهٔ زمان')
          : t('MATHEMATICAL PREVIEW · TIME-DOMAIN SUPERPOSITION (PRESS PLAY FOR AUDIO)', 'پیش‌نمایش ریاضی · برهم‌نهی در حوزهٔ زمان (برای صدا دکمهٔ پخش را بزنید)'),
        isFa ? w - 16 : 16,
        22
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';

      ctx.beginPath();
      if (liveAnalyser) {
        liveAnalyser.getFloatTimeDomainData(timeBuf);
        // Zero-crossing trigger search for rock-steady waveform display
        let trig = 0;
        for (let i = 1; i < 600; i++) {
          if (timeBuf[i - 1] < 0 && timeBuf[i] >= 0) {
            trig = i;
            break;
          }
        }
        const span = Math.min(720, timeBuf.length - trig);
        for (let i = 0; i < span; i++) {
          const x = 16 + (i / (span - 1)) * (w - 32);
          const y = scopeMid - timeBuf[trig + i] * (splitY * 0.72);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        // Exact synthesized preview over 25 ms window
        const windowSec = 0.025;
        const samples = 280;
        for (let i = 0; i <= samples; i++) {
          const t = (i / samples) * windowSec + elapsed * 0.004;
          const v1 = evalWave(shape1, 2 * Math.PI * f1 * t);
          const v2 = osc2Enabled ? evalWave(shape2, 2 * Math.PI * f2 * t) : 0;
          const combined = osc2Enabled ? (v1 + v2) * 0.48 : v1 * 0.85;
          const x = 16 + (i / samples) * (w - 32);
          const y = scopeMid - combined * (splitY * 0.34);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = playing ? '#6aa1e8' : '#d4a96a';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // --- BOTTOM: FFT HARMONIC SPECTRUM (LEFT) + LISSAJOUS PHASE KNOT (RIGHT) ---
      const specTop = splitY + 12;
      const specBot = h - 20;
      const specH = specBot - specTop;
      const lissSize = Math.min(w * 0.28, specH + 8);
      const specRight = w - lissSize - 32;

      ctx.strokeStyle = 'rgba(244, 239, 230, 0.08)';
      ctx.beginPath();
      ctx.moveTo(specRight + 14, splitY + 8);
      ctx.lineTo(specRight + 14, h - 8);
      ctx.stroke();

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#868d9b';
      ctx.font = isFa ? '11px "Mikhak", sans-serif' : '10px "IBM Plex Mono", monospace';
      ctx.fillText(
        liveAnalyser
          ? t('LIVE FFT SPECTRUM (0 – 4,000 Hz)', 'طیف زندهٔ FFT (۰ تا ۴٬۰۰۰ هرتز)')
          : t('HARMONIC OVERTONE SPECTRUM (0 – 4,000 Hz)', 'طیف هارمونیک و فراآهنگ‌ها (۰ تا ۴٬۰۰۰ هرتز)'),
        isFa ? specRight - 6 : 16,
        specTop + 12
      );
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';

      if (liveAnalyser) {
        liveAnalyser.getByteFrequencyData(freqBuf);
        const sampleRate = audioRef.current!.ctx.sampleRate;
        const binHz = sampleRate / liveAnalyser.fftSize;
        const maxBins = Math.min(freqBuf.length, Math.floor(4000 / binHz));
        const barW = (specRight - 20) / maxBins;
        for (let i = 1; i < maxBins; i++) {
          const mag = freqBuf[i] / 255;
          if (mag < 0.01) continue;
          const bh = mag * (specH - 22);
          const x = 16 + i * barW;
          ctx.fillStyle = mag > 0.5 ? '#d4a96a' : '#6aa1e8';
          ctx.fillRect(x, specBot - bh, Math.max(1.5, barW * 0.8), bh);
        }
      } else {
        const drawHarmonics = (freq: number, shape: WaveShape, color: string) => {
          const maxN = shape === 'sine' ? 1 : 9;
          for (let n = 1; n <= maxN; n++) {
            if ((shape === 'square' || shape === 'triangle') && n % 2 === 0) continue;
            const hf = freq * n;
            if (hf > 4000) break;
            const amp =
              shape === 'sine'
                ? 1
                : shape === 'sawtooth'
                ? 1 / n
                : shape === 'square'
                ? 1 / n
                : 1 / (n * n);
            const x = 16 + (hf / 4000) * (specRight - 24);
            const bh = amp * (specH - 26);
            ctx.fillStyle = color;
            ctx.fillRect(x - 2, specBot - bh, 4, bh);
          }
        };
        drawHarmonics(f1, shape1, '#d4a96a');
        if (osc2Enabled) drawHarmonics(f2, shape2, '#6aa1e8');
      }

      // Lissajous Phase Plot (X = f1, Y = f2)
      const lx = specRight + 14 + (w - (specRight + 14)) * 0.5;
      const ly = specTop + specH * 0.54;
      const lr = Math.min(lissSize * 0.36, specH * 0.36);

      ctx.direction = isFa ? 'rtl' : 'ltr';
      ctx.textAlign = isFa ? 'right' : 'left';
      ctx.fillStyle = '#d4a96a';
      ctx.font = isFa ? '11px "Mikhak", sans-serif' : '10px "IBM Plex Mono", monospace';
      ctx.fillText(t('LISSAJOUS PHASE', 'شکل فاز لیساژو'), isFa ? w - 16 : specRight + 24, specTop + 12);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(212, 169, 106, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const lSamples = 260;
      const phaseDrift = elapsed * 0.7;
      const ratio = osc2Enabled ? f2 / f1 : 1;
      for (let i = 0; i <= lSamples; i++) {
        const theta = (i / lSamples) * Math.PI * 2 * 4;
        const px = lx + evalWave(shape1, theta) * lr;
        const py = ly + evalWave(osc2Enabled ? shape2 : shape1, theta * ratio + phaseDrift) * lr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      if (!prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [f1, shape1, f2, shape2, osc2Enabled, playing, isFa, t]);

  const speedOfSound = 343; // m/s in dry air at 20 C
  const wavelengthM = speedOfSound / f1;
  const periodMs = 1000 / f1;
  const beatHz = osc2Enabled ? Math.abs(f1 - f2) : 0;

  return (
    <div className="museum-plate" style={{ padding: '1.65rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.35rem',
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
            {t('Acoustic Synthesizer · Web Audio API', 'سینتی‌سایزر آکوستیک · Web Audio API')}
          </div>
          <h3 className="section-heading" style={{ marginBottom: '0.25rem' }}>
            {t('Precision Frequency Generator & Live Audio Preview', 'مولد دقیق بسامد و پیش‌نمایش زندهٔ صدا')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
            {t(
              'Audition pure and harmonic waveforms via live Web Audio oscillators, observe real-time FFT harmonic overtones, and test acoustic beat interference (',
              'موج‌های سینوسی و هارمونیک را با نوسانگرهای زندهٔ صوتی بشنوید، طیف FFT هم‌آهنگ‌ها را زنده ببینید و تداخل ضربان آکوستیک ('
            )}
            <MathFormula tex="f_{\text{beat}} = |f_1 - f_2|" />
            {t(').', ') را بیازمایید.')}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={togglePlayback}
            className="museum-btn"
            style={{
              borderColor: playing ? 'var(--accent-blue)' : 'var(--border-gold)',
              background: playing ? 'rgba(106, 161, 232, 0.16)' : 'rgba(212, 169, 106, 0.1)',
            }}
          >
            {playing ? <Square size={13} /> : <Play size={13} />}
            <span>{playing ? t('Stop Audio Preview', 'توقف پخش صدا') : t('Play Audio Preview', 'پخش پیش‌نمایش صدا')}</span>
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
          gap: '1.35rem',
          padding: '1.15rem 1.25rem',
          background: 'rgba(11, 13, 18, 0.72)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1.25rem',
        }}
      >
        {/* Oscillator 1 */}
        <div>
          <div
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span style={{ color: 'var(--accent-gold)' }}>{t('OSCILLATOR 1 (f₁)', 'نوسانگر ۱ (f₁)')}</span>
            <span style={{ color: 'var(--ink-ivory)', direction: 'ltr', unicodeBidi: 'isolate' }}>{f1} Hz · {freqToNote(f1)}</span>
          </div>
          <input
            aria-label={t('Oscillator 1 Frequency', 'بسامد نوسانگر ۱')}
            type="range"
            min={20}
            max={2000}
            step={1}
            value={f1}
            onChange={(e) => setF1(parseInt(e.target.value, 10))}
            className="instrument-slider"
          />
          <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
            {[-10, -1, 1, 10].map((delta) => (
              <button
                key={delta}
                type="button"
                className="museum-btn-ghost"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.63rem', direction: 'ltr', unicodeBidi: 'isolate' }}
                onClick={() => setF1((v) => Math.min(2000, Math.max(20, v + delta)))}
              >
                {delta > 0 ? `+${delta}` : delta} Hz
              </button>
            ))}
            {[110, 220, 440, 528, 1000].map((preset) => (
              <button
                key={preset}
                type="button"
                className="museum-btn-ghost"
                data-active={f1 === preset}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.63rem' }}
                onClick={() => setF1(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.55rem', flexWrap: 'wrap' }}>
            {(['sine', 'triangle', 'sawtooth', 'square'] as WaveShape[]).map((sh) => (
              <button
                key={sh}
                type="button"
                className="museum-btn-ghost"
                data-active={shape1 === sh}
                style={{ padding: '0.25rem 0.55rem', fontSize: '0.63rem' }}
                onClick={() => setShape1(sh)}
              >
                {t(WAVE_LABELS[sh].en, WAVE_LABELS[sh].fa)}
              </button>
            ))}
          </div>
        </div>

        {/* Oscillator 2 (Beat & Harmony) */}
        <div>
          <div
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <button
              type="button"
              onClick={() => setOsc2Enabled((v) => !v)}
              style={{
                color: osc2Enabled ? 'var(--accent-blue)' : 'var(--ink-muted)',
                textDecoration: 'underline',
                fontFamily: 'inherit',
                fontSize: 'inherit',
              }}
            >
              {osc2Enabled ? t('OSCILLATOR 2: ON', 'نوسانگر ۲: روشن') : t('OSCILLATOR 2: OFF', 'نوسانگر ۲: خاموش')}
            </button>
            <span style={{ color: 'var(--ink-ivory)' }}>{f2} Hz</span>
          </div>
          <input
            aria-label={t('Oscillator 2 Frequency', 'بسامد نوسانگر ۲')}
            type="range"
            min={20}
            max={2000}
            step={1}
            value={f2}
            disabled={!osc2Enabled}
            onChange={(e) => setF2(parseInt(e.target.value, 10))}
            className="instrument-slider"
            style={{ opacity: osc2Enabled ? 1 : 0.35 }}
          />
          <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
            {[
              { label: t('Beat +3 Hz', 'ضربان +3 Hz'), fn: () => setF2(Math.min(2000, f1 + 3)) },
              { label: t('Fifth 3:2', 'فاصلهٔ پنجم 3:2'), fn: () => setF2(Math.min(2000, Math.round(f1 * 1.5))) },
              { label: t('Octave 2:1', 'اکتاو 2:1'), fn: () => setF2(Math.min(2000, f1 * 2)) },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className="museum-btn-ghost"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.63rem' }}
                onClick={() => {
                  setOsc2Enabled(true);
                  p.fn();
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.55rem', flexWrap: 'wrap' }}>
            {(['sine', 'triangle', 'sawtooth', 'square'] as WaveShape[]).map((sh) => (
              <button
                key={sh}
                type="button"
                className="museum-btn-ghost"
                data-active={shape2 === sh}
                style={{ padding: '0.25rem 0.55rem', fontSize: '0.63rem' }}
                onClick={() => setShape2(sh)}
              >
                {t(WAVE_LABELS[sh].en, WAVE_LABELS[sh].fa)}
              </button>
            ))}
          </div>
        </div>

        {/* Output Level & Safe Gain */}
        <div>
          <div
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginBottom: '0.45rem' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              {playing ? <Volume2 size={13} color="#6aa1e8" /> : <VolumeX size={13} />}
              {t('PREVIEW GAIN', 'بلندی خروجی صدا')}
            </span>
            <span style={{ color: 'var(--accent-gold)' }}>{Math.round(volume * 100)}%</span>
          </div>
          <input
            aria-label={t('Audio Preview Gain', 'بلندی خروجی صدا')}
            type="range"
            min={0.02}
            max={0.75}
            step={0.02}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="instrument-slider"
          />
          <div style={{ marginTop: '0.85rem', display: 'grid', gap: '0.3rem', fontSize: '0.76rem', color: 'var(--ink-silver)' }} className="font-mono">
            <div>{t('Wavelength (air 20°C):', 'طول‌موج (هوای ۲۰°C):')} λ = {wavelengthM.toFixed(3)} m</div>
            <div>{t('Period:', 'دورهٔ تناوب:')} T = {periodMs.toFixed(3)} ms</div>
            <div>{t('Beat Frequency:', 'بسامد ضربان:')} {osc2Enabled ? `${beatHz} Hz` : t('Disabled', 'غیرفعال')}</div>
          </div>
        </div>
      </div>

      {/* Live Waveform + FFT Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '320px',
          display: 'block',
          border: '1px solid var(--border-hairline)',
        }}
      />
    </div>
  );
};
