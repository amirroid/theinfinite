import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Evolving Procedural Observatory Soundscape (Web Audio API).
 * - Warm detuned cosmic pads cycling gently across suspended harmonic voicings
 * - Slow resonant low-pass filter sweep + stereo ping-pong echo tail
 * - Soft crystalline harmonic bell chimes
 * Disabled by default; activates cleanly only on user gesture.
 */
export const AmbientSoundToggle: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  const cleanupAudio = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    masterGainRef.current = null;
  };

  useEffect(() => {
    return () => cleanupAudio();
  }, []);

  const startSoundscape = async () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;

      // Warm master low-pass filter with slow organic LFO breathing
      const mainFilter = ctx.createBiquadFilter();
      mainFilter.type = 'lowpass';
      mainFilter.frequency.value = 620;
      mainFilter.Q.value = 1.4;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.065; // ~15s cosmic breath
      lfoGain.gain.value = 280;
      lfo.connect(lfoGain);
      lfoGain.connect(mainFilter.frequency);
      lfo.start();

      // Stereo delay/space tail
      const delayL = ctx.createDelay(2.0);
      const delayR = ctx.createDelay(2.0);
      delayL.delayTime.value = 0.42;
      delayR.delayTime.value = 0.63;
      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.42;
      fbR.gain.value = 0.38;

      const merger = ctx.createChannelMerger(2);
      delayL.connect(fbR);
      fbR.connect(delayR);
      delayR.connect(fbL);
      fbL.connect(delayL);

      delayL.connect(merger, 0, 0);
      delayR.connect(merger, 0, 1);

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.34;
      merger.connect(wetGain);
      wetGain.connect(master);

      mainFilter.connect(master);
      mainFilter.connect(delayL);
      master.connect(ctx.destination);

      // Deep sub-bass foundation (D1 = 36.71 Hz + A1 = 55 Hz)
      [
        { f: 36.71, type: 'sine' as OscillatorType, g: 0.28 },
        { f: 55.0, type: 'triangle' as OscillatorType, g: 0.14 },
      ].forEach((voice) => {
        const osc = ctx.createOscillator();
        const vg = ctx.createGain();
        osc.type = voice.type;
        osc.frequency.value = voice.f;
        vg.gain.value = voice.g;
        osc.connect(vg);
        vg.connect(mainFilter);
        osc.start();
      });

      // Evolving 4-voice celestial pad (Dm9 -> Bbmaj7#11 -> Fmaj9 -> Asus4)
      const chords = [
        [146.83, 220.0, 261.63, 329.63], // D3, A3, C4, E4
        [116.54, 174.61, 220.0, 329.63], // Bb2, F3, A3, E4
        [174.61, 220.0, 261.63, 392.0],  // F3, A3, C4, G4
        [110.0, 164.81, 220.0, 293.66],  // A2, E3, A3, D4
      ];

      const padOscs: { oscA: OscillatorNode; oscB: OscillatorNode }[] = [];
      chords[0].forEach((freq) => {
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        const vg = ctx.createGain();
        oscA.type = 'sawtooth';
        oscB.type = 'triangle';
        oscA.frequency.value = freq;
        oscB.frequency.value = freq * 1.0035; // gentle analog chorus detune
        vg.gain.value = 0.042;
        oscA.connect(vg);
        oscB.connect(vg);
        vg.connect(mainFilter);
        oscA.start();
        oscB.start();
        padOscs.push({ oscA, oscB });
      });

      // Soft crystalline overtone chime triggered subtly every 4.5s
      const chimeScale = [587.33, 659.25, 880.0, 1046.5, 1174.66];
      let step = 0;

      const triggerChime = (freq: number) => {
        if (!ctxRef.current || ctxRef.current.state !== 'running') return;
        const now = ctxRef.current.currentTime;
        const osc = ctxRef.current.createOscillator();
        const env = ctxRef.current.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
        osc.connect(env);
        env.connect(delayL);
        env.connect(mainFilter);
        osc.start(now);
        osc.stop(now + 3.6);
      };

      timerRef.current = window.setInterval(() => {
        step += 1;
        if (step % 2 === 0) {
          const chord = chords[(step / 2) % chords.length];
          const now = ctx.currentTime;
          padOscs.forEach((pair, idx) => {
            const target = chord[idx];
            pair.oscA.frequency.setTargetAtTime(target, now, 1.8);
            pair.oscB.frequency.setTargetAtTime(target * 1.0035, now, 1.8);
          });
        }
        const chimeFreq = chimeScale[(step * 3) % chimeScale.length];
        triggerChime(chimeFreq);
      }, 4500);

      ctxRef.current = ctx;
      masterGainRef.current = master;
    }

    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(0.16, ctxRef.current.currentTime, 1.1);
    }
  };

  const toggleSound = async () => {
    if (!enabled) {
      try {
        await startSoundscape();
        setEnabled(true);
      } catch {
        setEnabled(false);
      }
    } else {
      if (masterGainRef.current && ctxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0.0001, ctxRef.current.currentTime, 0.35);
      }
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient observatory soundscape' : 'Play ambient observatory soundscape'}
      title={enabled ? 'Observatory Soundscape: On' : 'Observatory Soundscape: Off'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.45rem',
        padding: '0.35rem 0.55rem',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.63rem',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: enabled ? 'var(--accent-gold)' : 'var(--ink-silver)',
        transition: 'color 0.3s var(--ease-cinema)',
      }}
    >
      {enabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
      <span className="sound-label">{enabled ? 'Sound On' : 'Sound'}</span>
    </button>
  );
};
