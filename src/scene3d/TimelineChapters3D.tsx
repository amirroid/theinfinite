import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Scroll3DState } from './scrollTimeline';
import { VolumetricLightning } from './VolumetricLightning';

/**
 * ERA 01 (1687): Newtonian Universal Gravitation & Keplerian Elliptical Orbits
 */
export const NewtonianOrbitSystem: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const planetRefs = useRef<(THREE.Mesh | null)[]>([]);

  const orbits = useMemo(() => {
    const specs = [
      { a: 3.1, e: 0.22, tiltX: 0.24, tiltZ: 0.08, speed: 0.95, radius: 0.14, color: '#d4a96a' },
      { a: 5.0, e: 0.14, tiltX: -0.18, tiltZ: 0.12, speed: 0.52, radius: 0.19, color: '#8ab4e8' },
      { a: 7.4, e: 0.28, tiltX: 0.14, tiltZ: -0.16, speed: 0.29, radius: 0.16, color: '#c4bdb0' },
    ];

    return specs.map((sp) => {
      const b = sp.a * Math.sqrt(1 - sp.e * sp.e);
      const c = sp.a * sp.e;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 96; i++) {
        const theta = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * sp.a - c, 0, Math.sin(theta) * b));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      return { ...sp, b, c, curve, geo };
    });
  }, []);

  useEffect(() => () => orbits.forEach((o) => o.geo.dispose()), [orbits]);

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.newtonOrbitOpacity;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0.8 : clock.getElapsedTime();
    orbits.forEach((o, i) => {
      const planet = planetRefs.current[i];
      if (planet) {
        const u = ((t * o.speed * 0.14 + i * 0.31) % 1 + 1) % 1;
        planet.position.copy(o.curve.getPointAt(u));
        if (planet.material instanceof THREE.MeshBasicMaterial) {
          planet.material.opacity = op;
        }
      }
    });

    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Line && obj.material instanceof THREE.LineBasicMaterial) {
        obj.material.opacity = op * 0.42;
      }
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        obj.material.opacity = op * 0.9;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Central Solar Anchor */}
      <mesh>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshBasicMaterial color="#fff3d9" transparent opacity={0} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.78, 32, 32]} />
        <meshBasicMaterial color="#d4a96a" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {orbits.map((o, i) => (
        <group key={i} rotation={[o.tiltX, 0, o.tiltZ]}>
          <lineLoop geometry={o.geo}>
            <lineBasicMaterial color="#d4a96a" transparent opacity={0} />
          </lineLoop>
          <mesh
            ref={(el) => {
              planetRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[o.radius, 20, 20]} />
            <meshBasicMaterial color={o.color} transparent opacity={0} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * ERA 02 (1865–1899): High-Contrast 3D Electricity, Tesla Coil Corona, Dipole Flux & Vector EM Wave
 */
export const ElectricityTimelineStage: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const tracerRef = useRef<THREE.Points | null>(null);
  const pulseLightRef = useRef<THREE.PointLight | null>(null);
  const ionRingRef = useRef<THREE.Mesh | null>(null);
  const boltOpacityRef = useRef<number>(0);
  const ptrRef = useRef<{ x: number; y: number; down: number }>({ x: 0, y: 0, down: 0 });

  // 2. High-Contrast 3D Dipole Magnetic Flux Cage + Tracer Particles
  const { fluxCurves, fluxTubes, tracerGeo } = useMemo(() => {
    const curves: THREE.CatmullRomCurve3[] = [];
    const tubes: THREE.TubeGeometry[] = [];
    const azCount = 10;
    [2.5, 3.8].forEach((R) => {
      for (let a = 0; a < azCount; a++) {
        const phi = (a / azCount) * Math.PI * 2;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 44; i++) {
          const theta = 0.22 + (i / 44) * (Math.PI - 0.44);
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
        curves.push(curve);
        tubes.push(new THREE.TubeGeometry(curve, 44, 0.022, 6, false));
      }
    });

    const pCount = curves.length * 4;
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pCount * 3), 3));
    return { fluxCurves: curves, fluxTubes: tubes, tracerGeo: tGeo };
  }, []);

  // 3. 3D Orthogonal Electromagnetic Wave with Vector Field Bars (E copper, B sapphire)
  const { eWave, bWave, eBars, bBars, waveSamples } = useMemo(() => {
    const count = 96;
    const makeLine = (len: number, color: string) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(Array.from({ length: len }, () => new THREE.Vector3())),
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
    const makeSegments = (barCount: number, color: string) =>
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(Array.from({ length: barCount * 2 }, () => new THREE.Vector3())),
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
    return {
      eWave: makeLine(count, '#ebb06e'),
      bWave: makeLine(count, '#7ab8ff'),
      eBars: makeSegments(count, '#d1945a'),
      bBars: makeSegments(count, '#5b9cf0'),
      waveSamples: count,
    };
  }, []);

  useEffect(() => {
    return () => {
      fluxTubes.forEach((g) => g.dispose());
      tracerGeo.dispose();
      [eWave, bWave, eBars, bBars].forEach((obj) => {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      });
    };
  }, [fluxTubes, tracerGeo, eWave, bWave, eBars, bBars]);

  useFrame(({ clock }) => {
    const s = scrollStateRef.current;
    const op = s.electricityOpacity;
    boltOpacityRef.current = op;
    ptrRef.current.x = s.pointerX;
    ptrRef.current.y = s.pointerY;
    ptrRef.current.down = s.pointerDown;

    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0.5 : clock.getElapsedTime();

    if (pulseLightRef.current) {
      pulseLightRef.current.intensity = op * (3.8 + 1.8 * Math.sin(t * 17.0) + s.pointerDown * 2.5);
    }
    if (ionRingRef.current) {
      const scale = 1.0 + 0.1 * Math.sin(t * 9.5) + s.pointerDown * 0.14;
      ionRingRef.current.scale.set(scale, scale, 1);
      if (ionRingRef.current.material instanceof THREE.MeshBasicMaterial) {
        ionRingRef.current.material.opacity = op * 0.52;
      }
    }

    // Animate fast cyclotron tracer particles
    if (tracerRef.current) {
      const tAttr = tracerGeo.getAttribute('position') as THREE.BufferAttribute;
      let idx = 0;
      fluxCurves.forEach((c, cIdx) => {
        for (let k = 0; k < 4; k++) {
          const u = ((t * 0.34 + k * 0.25 + cIdx * 0.07) % 1 + 1) % 1;
          const pt = c.getPointAt(u);
          tAttr.setXYZ(idx++, pt.x, pt.y, pt.z);
        }
      });
      tAttr.needsUpdate = true;
    }

    // Animate 3D EM wave + orthogonal vector bars
    const eAttr = eWave.geometry.getAttribute('position') as THREE.BufferAttribute;
    const bAttr = bWave.geometry.getAttribute('position') as THREE.BufferAttribute;
    const ebAttr = eBars.geometry.getAttribute('position') as THREE.BufferAttribute;
    const bbAttr = bBars.geometry.getAttribute('position') as THREE.BufferAttribute;
    const axisX = 3.5;
    const axisY = -0.35;

    for (let i = 0; i < waveSamples; i++) {
      const u = i / (waveSamples - 1);
      const z = (u - 0.5) * 13.5;
      const amp = Math.sin(z * 1.38 - t * 3.8) * 1.18;
      eAttr.setXYZ(i, axisX, axisY + amp, z);
      bAttr.setXYZ(i, axisX + amp, axisY, z);

      // Draw every 2nd vector bar cleanly
      if (i % 2 === 0) {
        ebAttr.setXYZ(i * 2, axisX, axisY, z);
        ebAttr.setXYZ(i * 2 + 1, axisX, axisY + amp, z);
        bbAttr.setXYZ(i * 2, axisX, axisY, z);
        bbAttr.setXYZ(i * 2 + 1, axisX + amp, axisY, z);
      } else {
        ebAttr.setXYZ(i * 2, axisX, axisY, z);
        ebAttr.setXYZ(i * 2 + 1, axisX, axisY, z);
        bbAttr.setXYZ(i * 2, axisX, axisY, z);
        bbAttr.setXYZ(i * 2 + 1, axisX, axisY, z);
      }
    }
    eAttr.needsUpdate = true;
    bAttr.needsUpdate = true;
    ebAttr.needsUpdate = true;
    bbAttr.needsUpdate = true;

    (eWave.material as THREE.LineBasicMaterial).opacity = op * 0.96;
    (bWave.material as THREE.LineBasicMaterial).opacity = op * 0.96;
    (eBars.material as THREE.LineBasicMaterial).opacity = op * 0.42;
    (bBars.material as THREE.LineBasicMaterial).opacity = op * 0.42;

    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        obj.material.opacity = op;
        obj.material.transparent = true;
      } else if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial && obj !== ionRingRef.current) {
        obj.material.opacity = op * 0.48;
      } else if (obj instanceof THREE.Points && obj.material instanceof THREE.PointsMaterial) {
        obj.material.opacity = op * 0.98;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <group position={[-0.65, -0.35, 0]}>
        <pointLight ref={pulseLightRef} position={[0, 2.3, 0.4]} color="#7ab8ff" intensity={0} distance={14} />

        {/* Base copper induction ring */}
        <mesh position={[0, -1.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.22, 64]} />
          <meshBasicMaterial color="#d1945a" side={THREE.DoubleSide} transparent opacity={0} />
        </mesh>

        {/* Primary copper windings */}
        {[1.45, 1.72, 2.0].map((rad, i) => (
          <mesh key={rad} position={[0, -1.45 + i * 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[rad, 0.055, 16, 56]} />
            <meshStandardMaterial color="#e0a05f" roughness={0.26} metalness={0.88} />
          </mesh>
        ))}

        {/* Secondary copper resonator column */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 3.35, 36]} />
          <meshStandardMaterial color="#b5763c" roughness={0.34} metalness={0.82} />
        </mesh>

        {/* Brushed aluminum toroid terminal */}
        <mesh position={[0, 2.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.28, 24, 56]} />
          <meshStandardMaterial color="#c4cfdf" roughness={0.18} metalness={0.94} />
        </mesh>

        {/* Electrostatic ionization envelope ring */}
        <mesh ref={ionRingRef} position={[0, 2.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.25, 1.52, 64]} />
          <meshBasicMaterial
            color="#6aa1e8"
            side={THREE.DoubleSide}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Real Volumetric Fractal Lightning Bolts (attracted toward mouse pointer) */}
        <VolumetricLightning
          opacityRef={boltOpacityRef}
          pointerRef={ptrRef}
          origin={[0, 2.02, 0]}
          toroidRadius={1.06}
          intensityScale={1.08}
          reducedMotion={reducedMotion}
        />

        {/* High-contrast dipole magnetic flux tubes */}
        {fluxTubes.map((geo, i) => (
          <mesh key={i} geometry={geo}>
            <meshBasicMaterial
              color="#6aa1e8"
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Charged particles spiraling along magnetic flux */}
        <points ref={tracerRef} geometry={tracerGeo}>
          <pointsMaterial
            color="#fff7e8"
            size={0.135}
            sizeAttenuation
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>

      {/* Right: 3D EM Wave with vector field bars */}
      <mesh position={[3.5, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 13.5, 8]} />
        <meshBasicMaterial color="#868d9b" transparent opacity={0} />
      </mesh>
      <primitive object={eWave} />
      <primitive object={bWave} />
      <primitive object={eBars} />
      <primitive object={bBars} />
    </group>
  );
};

/**
 * ERA 03 (1900–1927): The Quantum World — Standing Matter Waves & Probability Cloud
 */
export const QuantumWaveStage: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  count: number;
  reducedMotion: boolean;
}> = ({ scrollStateRef, count, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const cloudMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const { cloudGeo, cloudUniforms, standingRings } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Hydrogen-like radial probability cloud with angular harmonic nodes
      const r = 0.6 + Math.pow(Math.random(), 0.65) * 3.8;
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;
      pos[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      pos[i * 3 + 1] = r * Math.cos(theta);
      pos[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
      phases[i] = r * 2.4 + phi * 3.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const rings = [3, 4, 5].map((n, idx) => {
      const R = 1.6 + idx * 0.95;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const waveR = R + 0.18 * Math.sin(n * a);
        pts.push(new THREE.Vector3(Math.cos(a) * waveR, 0.14 * Math.cos(n * a), Math.sin(a) * waveR));
      }
      return {
        geo: new THREE.BufferGeometry().setFromPoints(pts),
        tilt: [idx * 0.42 - 0.3, idx * 0.5, 0.25 * idx] as [number, number, number],
      };
    });

    return {
      cloudGeo: geo,
      cloudUniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uDpr: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
      standingRings: rings,
    };
  }, [count]);

  useEffect(() => {
    return () => {
      cloudGeo.dispose();
      standingRings.forEach((r) => r.geo.dispose());
    };
  }, [cloudGeo, standingRings]);

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.quantumOpacity;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (cloudMatRef.current) {
      cloudMatRef.current.uniforms.uTime.value = t;
      cloudMatRef.current.uniforms.uOpacity.value = op;
    }
    if (!reducedMotion) {
      groupRef.current.rotation.y = t * 0.16;
    }
    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Line && obj.material instanceof THREE.LineBasicMaterial) {
        obj.material.opacity = op * 0.72;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <points geometry={cloudGeo}>
        <shaderMaterial
          ref={cloudMatRef}
          uniforms={cloudUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={/* glsl */ `
            attribute float aPhase;
            uniform float uTime;
            uniform float uDpr;
            varying float vAmp;
            void main() {
              float osc = 0.5 + 0.5 * sin(aPhase - uTime * 2.2);
              vAmp = osc;
              vec3 p = position * (0.94 + 0.08 * osc);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = (1.6 + 2.2 * osc) * uDpr * (14.0 / max(3.0, -mv.z));
              gl_Position = projectionMatrix * mv;
            }
          `}
          fragmentShader={/* glsl */ `
            uniform float uOpacity;
            varying float vAmp;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              if (d > 0.5) discard;
              vec3 col = mix(vec3(0.42, 0.63, 0.91), vec3(0.95, 0.85, 0.65), vAmp);
              float a = smoothstep(0.5, 0.05, d) * (0.28 + 0.65 * vAmp) * uOpacity;
              gl_FragColor = vec4(col, a);
            }
          `}
        />
      </points>

      {/* De Broglie Quantized Standing-Wave Rings */}
      {standingRings.map((r, i) => (
        <lineLoop key={i} geometry={r.geo} rotation={r.tilt}>
          <lineBasicMaterial color={i % 2 === 0 ? '#6aa1e8' : '#d4a96a'} transparent opacity={0} />
        </lineLoop>
      ))}
    </group>
  );
};

/**
 * ERA 04 (1905): Special Relativity Minkowski Light Cone
 */
export const MinkowskiLightCone: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.lightConeOpacity;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    if (!reducedMotion) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.14;
    }
    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        obj.material.opacity = op * (obj.userData.baseOpacity ?? 0.24);
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Future Light Cone */}
      <mesh position={[0, 2.2, 0]} rotation={[Math.PI, 0, 0]} userData={{ baseOpacity: 0.16 }}>
        <coneGeometry args={[2.9, 4.4, 32, 4, true]} />
        <meshBasicMaterial color="#d4a96a" wireframe transparent opacity={0} />
      </mesh>
      {/* Past Light Cone */}
      <mesh position={[0, -2.2, 0]} userData={{ baseOpacity: 0.12 }}>
        <coneGeometry args={[2.9, 4.4, 32, 4, true]} />
        <meshBasicMaterial color="#6aa1e8" wireframe transparent opacity={0} />
      </mesh>
      {/* Present Hypersurface Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} userData={{ baseOpacity: 0.55 }}>
        <ringGeometry args={[2.85, 2.92, 64]} />
        <meshBasicMaterial color="#f4efe6" side={THREE.DoubleSide} transparent opacity={0} />
      </mesh>
    </group>
  );
};
