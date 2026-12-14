import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathFormula } from '../components/MathFormula';
import { VolumetricLightning } from './VolumetricLightning';
import { useLanguage } from '../i18n/LanguageContext';

type Electric3DMode = 'tesla-coil' | 'magnetic-field' | 'em-wave';

const TeslaCoil3D: React.FC<{
  tuning: number;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; down: number }>;
}> = ({ tuning, reducedMotion, pointerRef }) => {
  const pulseLightRef = useRef<THREE.PointLight | null>(null);
  const ionRingRef = useRef<THREE.Mesh | null>(null);
  const opRef = useRef<number>(1);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0.5 : clock.getElapsedTime();
    opRef.current = 0.5 + tuning * 0.5;

    if (pulseLightRef.current) {
      pulseLightRef.current.intensity =
        2.4 + tuning * (2.2 + 1.4 * Math.sin(t * 17.0) + pointerRef.current.down * 2.5);
    }
    if (ionRingRef.current) {
      const s = 1.0 + 0.1 * Math.sin(t * 9.0) + pointerRef.current.down * 0.12;
      ionRingRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[0, -0.45, 0]}>
      <pointLight ref={pulseLightRef} position={[0, 2.2, 0.3]} color="#7ab8ff" intensity={3.2} distance={14} />

      {/* Base insulating plinth + induction ring */}
      <mesh position={[0, -1.7, 0]}>
        <cylinderGeometry args={[2.1, 2.3, 0.28, 40]} />
        <meshStandardMaterial color="#12161e" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, -1.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.05, 2.15, 64]} />
        <meshBasicMaterial color="#d1945a" side={THREE.DoubleSide} transparent opacity={0.45} />
      </mesh>

      {/* Primary copper turns */}
      {[1.5, 1.72, 1.94].map((rad, i) => (
        <mesh key={rad} position={[0, -1.42 + i * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[rad, 0.05, 16, 56]} />
          <meshStandardMaterial color="#e0a05f" roughness={0.26} metalness={0.88} />
        </mesh>
      ))}

      {/* Secondary high-voltage copper resonator column */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 3.2, 36]} />
        <meshStandardMaterial color="#b5763c" roughness={0.34} metalness={0.82} />
      </mesh>

      {/* Toroid terminal */}
      <mesh position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.28, 24, 56]} />
        <meshStandardMaterial color="#c4cfdf" roughness={0.18} metalness={0.94} />
      </mesh>

      {/* Ionization halo */}
      <mesh ref={ionRingRef} position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.5, 64]} />
        <meshBasicMaterial
          color="#6aa1e8"
          side={THREE.DoubleSide}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <VolumetricLightning
        opacityRef={opRef}
        pointerRef={pointerRef}
        origin={[0, 1.92, 0]}
        toroidRadius={1.06}
        intensityScale={0.7 + tuning * 0.55}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

const MagneticField3D: React.FC<{ currentNorm: number; reducedMotion: boolean }> = ({
  currentNorm,
  reducedMotion,
}) => {
  const particleRef = useRef<THREE.Points | null>(null);

  const { curves, tubeGeos } = useMemo(() => {
    const cList: THREE.CatmullRomCurve3[] = [];
    const gList: THREE.TubeGeometry[] = [];
    const azCount = 10;
    const shells = [2.2, 3.4];

    shells.forEach((R) => {
      for (let a = 0; a < azCount; a++) {
        const phi = (a / azCount) * Math.PI * 2;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 48; i++) {
          const theta = 0.22 + (i / 48) * (Math.PI - 0.44);
          const r = R * Math.pow(Math.sin(theta), 2);
          pts.push(
            new THREE.Vector3(
              r * Math.sin(theta) * Math.cos(phi),
              r * Math.cos(theta),
              r * Math.sin(theta) * Math.sin(phi)
            )
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        cList.push(curve);
        gList.push(new THREE.TubeGeometry(curve, 48, 0.02, 6, false));
      }
    });
    return { curves: cList, tubeGeos: gList };
  }, []);

  const particleGeo = useMemo(() => {
    const count = curves.length * 4;
    const pos = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [curves]);

  useEffect(() => {
    return () => {
      tubeGeos.forEach((g) => g.dispose());
      particleGeo.dispose();
    };
  }, [tubeGeos, particleGeo]);

  useFrame(({ clock }) => {
    if (!particleRef.current) return;
    const t = reducedMotion ? 0.25 : clock.getElapsedTime() * 0.28 * currentNorm;
    const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;

    let idx = 0;
    curves.forEach((curve, cIdx) => {
      for (let k = 0; k < 4; k++) {
        const u = (((t + k * 0.25 + cIdx * 0.07) % 1) + 1) % 1;
        const pt = curve.getPointAt(u);
        posAttr.setXYZ(idx++, pt.x, pt.y, pt.z);
      }
    });
    posAttr.needsUpdate = true;
  });

  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.085, 18, 56]} />
        <meshStandardMaterial color="#e0a05f" roughness={0.26} metalness={0.9} />
      </mesh>

      {tubeGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial
            color="#6aa1e8"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      <points ref={particleRef} geometry={particleGeo}>
        <pointsMaterial
          color="#fff7e8"
          size={0.13}
          sizeAttenuation
          transparent
          opacity={0.96}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

const ElectromagneticWave3D: React.FC<{ freqScale: number; reducedMotion: boolean }> = ({
  freqScale,
  reducedMotion,
}) => {
  const { eLine, bLine, eBars, bBars, sampleCount } = useMemo(() => {
    const count = 96;
    const makeLine = (len: number, color: string) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(Array.from({ length: len }, () => new THREE.Vector3())),
        new THREE.LineBasicMaterial({ color, blending: THREE.AdditiveBlending })
      );
    const makeSegs = (len: number, color: string) =>
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(Array.from({ length: len * 2 }, () => new THREE.Vector3())),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })
      );
    return {
      eLine: makeLine(count, '#ebb06e'),
      bLine: makeLine(count, '#7ab8ff'),
      eBars: makeSegs(count, '#d1945a'),
      bBars: makeSegs(count, '#5b9cf0'),
      sampleCount: count,
    };
  }, []);

  useEffect(() => {
    return () => {
      [eLine, bLine, eBars, bBars].forEach((obj) => {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      });
    };
  }, [eLine, bLine, eBars, bBars]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const ePos = eLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    const bPos = bLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    const ebPos = eBars.geometry.getAttribute('position') as THREE.BufferAttribute;
    const bbPos = bBars.geometry.getAttribute('position') as THREE.BufferAttribute;

    const span = 8.6;
    const k = 1.6 * freqScale;
    const w = 3.4 * freqScale;

    for (let i = 0; i < sampleCount; i++) {
      const u = i / (sampleCount - 1);
      const z = (u - 0.5) * span;
      const val = Math.sin(k * z - w * t) * 1.32;
      ePos.setXYZ(i, 0, val, z);
      bPos.setXYZ(i, val, 0, z);

      if (i % 2 === 0) {
        ebPos.setXYZ(i * 2, 0, 0, z);
        ebPos.setXYZ(i * 2 + 1, 0, val, z);
        bbPos.setXYZ(i * 2, 0, 0, z);
        bbPos.setXYZ(i * 2 + 1, val, 0, z);
      } else {
        ebPos.setXYZ(i * 2, 0, 0, z);
        ebPos.setXYZ(i * 2 + 1, 0, 0, z);
        bbPos.setXYZ(i * 2, 0, 0, z);
        bbPos.setXYZ(i * 2 + 1, 0, 0, z);
      }
    }
    ePos.needsUpdate = true;
    bPos.needsUpdate = true;
    ebPos.needsUpdate = true;
    bbPos.needsUpdate = true;
  });

  return (
    <group rotation={[0.18, 0.6, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 8.8, 8]} />
        <meshBasicMaterial color="#868d9b" transparent opacity={0.5} />
      </mesh>
      <primitive object={eLine} />
      <primitive object={bLine} />
      <primitive object={eBars} />
      <primitive object={bBars} />
    </group>
  );
};

export const ElectricAgeStage3D: React.FC = () => {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Electric3DMode>('tesla-coil');
  const [tuning, setTuning] = useState<number>(0.9);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pointerRef = useRef<{ x: number; y: number; down: number }>({ x: 0, y: 0, down: 0 });

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  return (
    <div className="museum-plate" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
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
            {t('3D WebGL Laboratory · Drag to Orbit', 'آزمایشگاه سه‌بعدی WebGL · برای چرخش بکشید')}
          </div>
          <h3 className="section-heading" style={{ marginBottom: '0.2rem' }}>
            {t('Three-Dimensional Electromagnetism Chamber', 'تالار سه‌بعدیِ الکترومغناطیس')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-silver)' }}>
            {t(
              'Explore Nikola Tesla’s resonant transformer, 3D dipole magnetic flux lines with particle trajectories, and orthogonal electromagnetic waves propagating at ',
              'ترانسفورماتور تشدیدی نیکولا تسلا، خطوط شار مغناطیسی دوقطبی به همراه مسیر ذرات و امواج الکترومغناطیسی متعامد در حال انتشار با سرعت '
            )}
            <MathFormula tex="c" />.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { id: 'tesla-coil' as Electric3DMode, label: t('3D Tesla Coil', 'سیم‌پیچ تسلا ۳بعدی') },
            { id: 'magnetic-field' as Electric3DMode, label: t('3D Magnetic Field Lines', 'خطوط میدان مغناطیسی') },
            { id: 'em-wave' as Electric3DMode, label: t('3D EM Wave', 'موج الکترومغناطیسی ۳بعدی') },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              className="museum-btn-ghost"
              data-active={mode === btn.id}
              onClick={() => setMode(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          flexWrap: 'wrap',
          padding: '0.85rem 1.15rem',
          background: 'rgba(15, 23, 38, 0.45)',
          border: '1px solid var(--border-hairline)',
          marginBottom: '1rem',
        }}
      >
        <div style={{ flex: '1 1 260px' }}>
          <label
            htmlFor="el3d-param"
            className="font-mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', marginBottom: '0.4rem' }}
          >
            <span>
              {mode === 'tesla-coil'
                ? t('RESONANT COUPLING GAIN', 'بهرهٔ جفت‌شدگی تشدیدی')
                : mode === 'magnetic-field'
                ? t('CURRENT FLOW INTENSITY', 'شدت جریان القایی')
                : t('WAVE FREQUENCY SCALE', 'ضریب بسامد موج')}
            </span>
            <span style={{ color: 'var(--electric-blue)' }}>{Math.round(tuning * 100)}%</span>
          </label>
          <input
            id="el3d-param"
            type="range"
            min={0.2}
            max={1.3}
            step={0.05}
            value={tuning}
            onChange={(e) => setTuning(parseFloat(e.target.value))}
            className="instrument-slider"
          />
        </div>
        <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-silver)' }}>
          {mode === 'tesla-coil' &&
            t(
              'Multi-layered plasma corona & ionization ring · Drag canvas to orbit',
              'هالهٔ پلاسمای چندلایه و حلقهٔ یونش · برای چرخش دوربین بکشید'
            )}
          {mode === 'magnetic-field' &&
            t(
              'Dipole flux r = R·sin²(θ) · Cyclotron tracers along field lines',
              'شار دوقطبی r = R·sin²(θ) · ردیاب‌های سیکلوترونی در طول خطوط میدان'
            )}
          {mode === 'em-wave' &&
            t(
              'Copper: E(z,t) vertical · Electric Blue: B(z,t) orthogonal',
              'مسی: E(z,t) عمودی · آبی الکتریک: B(z,t) افقی و متعامد'
            )}
        </div>
      </div>

      <div
        style={{ height: '400px', width: '100%', background: '#040509', border: '1px solid var(--border-hairline)' }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
          pointerRef.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
        }}
        onPointerDown={() => {
          pointerRef.current.down = 1;
        }}
        onPointerUp={() => {
          pointerRef.current.down = 0;
        }}
        onPointerLeave={() => {
          pointerRef.current.down = 0;
        }}
      >
        <Canvas dpr={[1, 1.75]} camera={{ position: [4.0, 2.0, 5.1], fov: 44 }}>
          <color attach="background" args={['#040509']} />
          <ambientLight intensity={0.45} />
          <pointLight position={[5, 6, 5]} intensity={1.9} color="#f4efe6" />
          <pointLight position={[-4, -2, -4]} intensity={1.0} color="#6aa1e8" />

          {mode === 'tesla-coil' && (
            <TeslaCoil3D tuning={tuning} reducedMotion={reducedMotion} pointerRef={pointerRef} />
          )}
          {mode === 'magnetic-field' && <MagneticField3D currentNorm={tuning} reducedMotion={reducedMotion} />}
          {mode === 'em-wave' && <ElectromagneticWave3D freqScale={tuning} reducedMotion={reducedMotion} />}

          <OrbitControls enablePan={false} enableZoom={true} minDistance={3.0} maxDistance={10} enableDamping />
        </Canvas>
      </div>
    </div>
  );
};
