import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathFormula } from '../components/MathFormula';
import { useLanguage } from '../i18n/LanguageContext';

type Wave3DMode = 'interference' | 'chladni';

const WAVE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uMode;
  uniform float uK;
  uniform float uM;
  uniform float uN;
  uniform float uSep;

  varying vec2 vUv;
  varying float vAmp;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = 0.0;

    if (uMode < 0.5) {
      vec2 s1 = vec2(-uSep, 0.0);
      vec2 s2 = vec2(uSep, 0.0);
      float r1 = length(pos.xy - s1);
      float r2 = length(pos.xy - s2);
      float w1 = sin(r1 * uK - uTime * 3.4) / (1.0 + 0.16 * r1);
      float w2 = sin(r2 * uK - uTime * 3.4) / (1.0 + 0.16 * r2);
      h = (w1 + w2) * 0.52;
    } else {
      vec2 p = pos.xy / 5.5; // normalized [-1..1]
      float pi = 3.14159265;
      float modeVal = cos(uN * pi * p.x) * cos(uM * pi * p.y) - cos(uM * pi * p.x) * cos(uN * pi * p.y);
      h = modeVal * cos(uTime * 2.6) * 0.58;
    }

    pos.z += h;
    vAmp = h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vAmp;

  void main() {
    float lines = 48.0;
    vec2 coord = vUv * lines;
    vec2 g = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line = 1.0 - min(min(g.x, g.y), 1.0);

    vec2 centered = (vUv - 0.5) * 2.0;
    float edgeFade = 1.0 - smoothstep(0.65, 0.99, length(centered));

    // Highlight zero-amplitude Chladni/interference nodal lines in warm gold
    float nodal = exp(-vAmp * vAmp * 95.0);
    vec3 crest = vec3(0.45, 0.72, 1.0);
    vec3 trough = vec3(0.06, 0.11, 0.20);
    vec3 nodeCol = vec3(0.92, 0.74, 0.44);

    vec3 surf = mix(trough, crest, smoothstep(-0.65, 0.65, vAmp));
    surf = mix(surf, nodeCol, nodal * 0.65);

    vec3 col = mix(surf * 0.55, mix(crest, nodeCol, nodal), line);
    float alpha = max(line * 0.85, 0.22 + abs(vAmp) * 0.45 + nodal * 0.35) * edgeFade;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`;

const WaveSurfaceMesh: React.FC<{
  mode: Wave3DMode;
  wavenumber: number;
  modeN: number;
  modeM: number;
  separation: number;
  reducedMotion: boolean;
}> = ({ mode, wavenumber, modeN, modeM, separation, reducedMotion }) => {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMode: { value: 0 },
      uK: { value: 2.6 },
      uN: { value: 3 },
      uM: { value: 5 },
      uSep: { value: 1.8 },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = reducedMotion ? 0.4 : clock.getElapsedTime();
    matRef.current.uniforms.uMode.value = mode === 'interference' ? 0 : 1;
    matRef.current.uniforms.uK.value = wavenumber;
    matRef.current.uniforms.uN.value = modeN;
    matRef.current.uniforms.uM.value = modeM;
    matRef.current.uniforms.uSep.value = separation;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[11, 11, 140, 140]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={WAVE_VERT}
        fragmentShader={WAVE_FRAG}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const WaveInterference3D: React.FC = () => {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Wave3DMode>('interference');
  const [wavenumber, setWavenumber] = useState(2.6);
  const [separation, setSeparation] = useState(1.8);
  const [modeN, setModeN] = useState(2);
  const [modeM, setModeM] = useState(5);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  return (
    <div className="museum-plate" style={{ padding: '1.65rem' }}>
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
            {t('3D WebGL Wave Chamber · Drag to Orbit', 'تالار سه‌بعدی موج WebGL · برای چرخش بکشید')}
          </div>
          <h3 className="section-heading" style={{ marginBottom: '0.25rem' }}>
            {t('Two-Source Interference & Chladni Standing Modes', 'تداخل دوچشمه‌ای و مدهای ایستای کلادنی')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
            {t(
              'Observe constructive wave crests (blue), destructive troughs, and stationary golden nodal contours where opposing waves cancel identically (',
              'قله‌های تداخل سازنده (آبی)، فرودهای ویرانگر و خطوط گرهی طلاییِ ساکن را ببینید؛ جایی که دو موج یکدیگر را دقیقاً خنثی می‌کنند ('
            )}
            <MathFormula tex="\Psi = 0" />
            {t(').', ').')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="museum-btn-ghost"
            data-active={mode === 'interference'}
            onClick={() => setMode('interference')}
          >
            {t('2-Source Interference', 'تداخل دوچشمه‌ای')}
          </button>
          <button
            type="button"
            className="museum-btn-ghost"
            data-active={mode === 'chladni'}
            onClick={() => setMode('chladni')}
          >
            {t('Chladni Resonance', 'تشدید کلادنی')}
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          padding: '0.95rem 1.2rem',
          background: 'rgba(11, 13, 18, 0.72)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1rem',
        }}
      >
        {mode === 'interference' ? (
          <>
            <div>
              <label className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('WAVENUMBER (k = 2π/λ)', 'عدد موج (k = 2π/λ)')}</span>
                <span style={{ color: 'var(--accent-gold)' }}>{wavenumber.toFixed(1)} rad/m</span>
              </label>
              <input type="range" min={1.2} max={5.2} step={0.1} value={wavenumber} onChange={(e) => setWavenumber(parseFloat(e.target.value))} className="instrument-slider" />
            </div>
            <div>
              <label className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('SOURCE SEPARATION (d)', 'فاصلهٔ دو چشمه (d)')}</span>
                <span style={{ color: 'var(--accent-blue)' }}>{(separation * 2).toFixed(1)} m</span>
              </label>
              <input type="range" min={0.6} max={3.4} step={0.1} value={separation} onChange={(e) => setSeparation(parseFloat(e.target.value))} className="instrument-slider" />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('HARMONIC INDEX (n)', 'شاخص هارمونیک (n)')}</span>
                <span style={{ color: 'var(--accent-gold)' }}>{modeN}</span>
              </label>
              <input type="range" min={1} max={7} step={1} value={modeN} onChange={(e) => setModeN(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div>
              <label className="font-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}>
                <span>{t('HARMONIC INDEX (m)', 'شاخص هارمونیک (m)')}</span>
                <span style={{ color: 'var(--accent-blue)' }}>{modeM}</span>
              </label>
              <input type="range" min={1} max={8} step={1} value={modeM} onChange={(e) => setModeM(parseInt(e.target.value, 10))} className="instrument-slider" />
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {[
                { label: t('(2,5) Cross', '(2,5) صلیبی'), n: 2, m: 5 },
                { label: t('(3,7) Mandala', '(3,7) ماندالا'), n: 3, m: 7 },
                { label: t('(4,8) Lattice', '(4,8) شبکه'), n: 4, m: 8 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="museum-btn-ghost"
                  style={{ padding: '0.25rem 0.55rem', fontSize: '0.63rem' }}
                  onClick={() => {
                    setModeN(p.n);
                    setModeM(p.m);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div style={{ height: '380px', width: '100%', background: '#040508', border: '1px solid var(--border-hairline)' }}>
        <Canvas dpr={[1, 1.75]} camera={{ position: [7.2, 5.4, 7.2], fov: 42 }}>
          <color attach="background" args={['#040508']} />
          <WaveSurfaceMesh
            mode={mode}
            wavenumber={wavenumber}
            modeN={modeN}
            modeM={modeM}
            separation={separation}
            reducedMotion={reducedMotion}
          />
          <OrbitControls enablePan={false} enableZoom={true} minDistance={5} maxDistance={16} enableDamping />
        </Canvas>
      </div>
    </div>
  );
};
