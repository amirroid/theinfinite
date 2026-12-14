import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ACCRETION_DISK_FRAGMENT,
  ACCRETION_DISK_VERTEX,
  LENSING_HALO_FRAGMENT,
  LENSING_HALO_VERTEX,
  SPACETIME_GRID_FRAGMENT,
  SPACETIME_GRID_VERTEX,
} from './shaders';
import { Scroll3DState } from './scrollTimeline';
import { PLATES } from '../data/archiveManifest';
import {
  ElectricityTimelineStage,
  MinkowskiLightCone,
  NewtonianOrbitSystem,
  QuantumWaveStage,
} from './TimelineChapters3D';

interface StageProps {
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Infinite Galactic SkyDome: vast subtle dust band & unresolved deep-space haze
 * extending to infinity so the scene never feels bounded by a flat dark wall.
 */
const InfiniteCosmosDome: React.FC = () => {
  const frag = /* glsl */ `
    varying vec3 vDir;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise3(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }

    float fbm3(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise3(p);
        p = p * 2.06 + vec3(1.7, 3.1, 2.3);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 d = normalize(vDir);
      // Inclined galactic plane
      float plane = abs(d.y * 0.82 + d.x * 0.42 - d.z * 0.38);
      float band = exp(-plane * plane * 11.0);

      float dust = fbm3(d * 3.8);
      float fineDust = fbm3(d * 10.5);
      float rift = smoothstep(0.32, 0.78, dust) * (1.0 - smoothstep(0.45, 0.85, fineDust) * 0.55);

      vec3 deepVoid = vec3(0.014, 0.018, 0.028);
      vec3 galacticGlow = vec3(0.055, 0.068, 0.105) * band * rift;
      vec3 warmCore = vec3(0.11, 0.075, 0.042) * band * pow(max(0.0, d.z * -0.6 + d.x * 0.8), 2.0) * dust;

      gl_FragColor = vec4(deepVoid + galacticGlow + warmCore, 1.0);
    }
  `;

  const vert = /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[280, 48, 32]} />
      <shaderMaterial
        vertexShader={vert}
        fragmentShader={frag}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
};

const LensedStarfield: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  count: number;
}> = ({ scrollStateRef, count }) => {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Three depth strata spanning near-field parallax (14..32) to deep infinity (35..235)
      const strata = i % 10;
      const r =
        strata < 2
          ? 14 + Math.random() * 20
          : strata < 6
          ? 34 + Math.random() * 75
          : 110 + Math.random() * 130;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const tint = Math.random();
      if (tint < 0.24) {
        colors[i * 3] = 0.74;
        colors[i * 3 + 1] = 0.86;
        colors[i * 3 + 2] = 1.0;
      } else if (tint < 0.68) {
        colors[i * 3] = 0.96;
        colors[i * 3 + 1] = 0.94;
        colors[i * 3 + 2] = 0.90;
      } else {
        colors[i * 3] = 0.94;
        colors[i * 3 + 1] = 0.80;
        colors[i * 3 + 2] = 0.62;
      }

      sizes[i] =
        strata < 2
          ? 1.5 + Math.random() * 1.4
          : Math.random() < 0.1
          ? 3.1
          : 1.0 + Math.random() * 1.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const u = {
      uLensing: { value: 0 },
      uDpr: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      uTime: { value: 0 },
    };

    return { geometry: geo, uniforms: u };
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!materialRef.current) return;
    const s = scrollStateRef.current;
    materialRef.current.uniforms.uLensing.value = s.lensingStrength + s.pointerDown * 0.75 * s.blackHoleOpacity;
    materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute vec3 aColor;
          attribute float aSize;
          uniform float uLensing;
          uniform float uDpr;
          uniform float uTime;
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vColor = aColor;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vec4 bhMv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);

            if (mvPos.z < bhMv.z && uLensing > 0.01) {
              vec2 bhScreen = bhMv.xy / max(0.5, -bhMv.z);
              vec2 starScreen = mvPos.xy / max(0.5, -mvPos.z);
              vec2 diff = starScreen - bhScreen;
              float d = length(diff);
              float einsteinR = 0.17 * (10.0 / max(4.0, -bhMv.z));
              float shift = (einsteinR * einsteinR) / max(d, 0.025);
              vec2 lensed = bhScreen + normalize(diff + vec2(1e-5)) * (d + shift * uLensing * 0.95);
              mvPos.xy = lensed * (-mvPos.z);
            }

            float twinkle = 0.82 + 0.18 * sin(uTime * 0.65 + position.x * 0.25 + position.y * 0.45);
            vAlpha = twinkle * 0.88;
            gl_PointSize = clamp(aSize * uDpr * (26.0 / max(5.0, -mvPos.z)), 1.0, 5.5);
            gl_Position = projectionMatrix * mvPos;
          }
        `}
        fragmentShader={/* glsl */ `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float falloff = smoothstep(0.5, 0.04, d);
            gl_FragColor = vec4(vColor, falloff * vAlpha);
          }
        `}
      />
    </points>
  );
};

/**
 * 3D Accretion Dust Embers spiraling around the equatorial plane for true volumetric depth.
 */
const AccretionDustParticles: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  count: number;
  reducedMotion: boolean;
}> = ({ scrollStateRef, count, reducedMotion }) => {
  const pointsRef = useRef<THREE.Points | null>(null);
  const matRef = useRef<THREE.PointsMaterial | null>(null);

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.75 + Math.pow(Math.random(), 0.68) * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 0.26 * (1 + (r - 1.7) * 0.2);
      pos[i * 3] = Math.cos(theta) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const intensity = scrollStateRef.current.diskIntensity;
    if (!pointsRef.current || !matRef.current) return;
    pointsRef.current.visible = intensity > 0.01;
    matRef.current.opacity = intensity * 0.85;
    if (!reducedMotion && pointsRef.current.visible) {
      pointsRef.current.rotation.y += delta * 0.24;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} rotation={[0.14, 0, 0.08]} visible={false}>
      <pointsMaterial
        ref={matRef}
        color="#ffe8c2"
        size={0.068}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/**
 * Subtle collimated relativistic polar jets emerging along the black hole spin axis.
 */
const PolarRelativisticJets: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const topMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const botMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const jetUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.diskIntensity * scrollStateRef.current.lensingStrength;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.02;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    [topMatRef.current, botMatRef.current].forEach((m) => {
      if (m) {
        m.uniforms.uTime.value = t;
        m.uniforms.uOpacity.value = op;
      }
    });
  });

  const jetFrag = /* glsl */ `
    uniform float uTime;
    uniform float uOpacity;
    varying vec2 vUv;
    void main() {
      float axial = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.25, 1.0, vUv.y));
      float pulse = 0.72 + 0.28 * sin(vUv.y * 18.0 - uTime * 3.8 + vUv.x * 6.283);
      vec3 col = mix(vec3(0.45, 0.72, 1.0), vec3(0.96, 0.90, 0.78), 1.0 - vUv.y);
      gl_FragColor = vec4(col, axial * pulse * uOpacity * 0.22);
    }
  `;
  const jetVert = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  return (
    <group ref={groupRef} rotation={[0.14, 0, 0.08]} visible={false}>
      <mesh position={[0, 4.4, 0]}>
        <cylinderGeometry args={[0.85, 0.14, 7.2, 24, 1, true]} />
        <shaderMaterial
          ref={topMatRef}
          uniforms={jetUniforms}
          vertexShader={jetVert}
          fragmentShader={jetFrag}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -4.4, 0]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.85, 0.14, 7.2, 24, 1, true]} />
        <shaderMaterial
          ref={botMatRef}
          uniforms={jetUniforms}
          vertexShader={jetVert}
          fragmentShader={jetFrag}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

const BlackHoleEntity: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const { camera } = useThree();
  const haloMeshRef = useRef<THREE.Mesh | null>(null);
  const diskMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const haloMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const horizonMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const diskUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uStretch: { value: 0 },
      uCameraPos: { value: new THREE.Vector3(0, 2, 12) },
    }),
    []
  );

  const haloUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uLensing: { value: 0 },
      uDisk: { value: 0 },
      uStretch: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const smoothStretch = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const s = scrollStateRef.current;
    const ptrDist = Math.min(1, Math.hypot(s.pointerX, s.pointerY) * 0.6);
    const targetStretch = Math.min(1, s.pointerDown * 0.85 + (1 - ptrDist) * 0.22 * s.lensingStrength);
    smoothStretch.current = THREE.MathUtils.damp(smoothStretch.current, targetStretch, 5.5, Math.min(delta, 0.05));

    if (diskMatRef.current) {
      diskMatRef.current.uniforms.uTime.value = t;
      diskMatRef.current.uniforms.uIntensity.value = s.diskIntensity;
      diskMatRef.current.uniforms.uStretch.value = smoothStretch.current;
      diskMatRef.current.uniforms.uCameraPos.value.copy(camera.position);
    }
    if (haloMatRef.current) {
      haloMatRef.current.uniforms.uTime.value = t;
      haloMatRef.current.uniforms.uOpacity.value = s.blackHoleOpacity;
      haloMatRef.current.uniforms.uLensing.value = s.lensingStrength;
      haloMatRef.current.uniforms.uDisk.value = s.diskIntensity;
      haloMatRef.current.uniforms.uStretch.value = smoothStretch.current;
      haloMatRef.current.uniforms.uPointer.value.set(s.pointerX, s.pointerY);
    }
    if (horizonMatRef.current) {
      horizonMatRef.current.opacity = s.blackHoleOpacity;
    }
    if (haloMeshRef.current) {
      haloMeshRef.current.quaternion.copy(camera.quaternion);
      const scale = 1.0 + smoothStretch.current * 0.12;
      haloMeshRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group>
      <mesh renderOrder={1}>
        <sphereGeometry args={[1.38, 48, 48]} />
        <meshBasicMaterial ref={horizonMatRef} color="#020305" transparent opacity={0} />
      </mesh>

      <mesh ref={haloMeshRef} renderOrder={2}>
        <planeGeometry args={[9.4, 9.4]} />
        <shaderMaterial
          ref={haloMatRef}
          uniforms={haloUniforms}
          vertexShader={LENSING_HALO_VERTEX}
          fragmentShader={LENSING_HALO_FRAGMENT}
          transparent
          depthWrite={false}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2 + 0.14, 0, 0.08]} renderOrder={3}>
        <planeGeometry args={[12.8, 12.8, 1, 1]} />
        <shaderMaterial
          ref={diskMatRef}
          uniforms={diskUniforms}
          vertexShader={ACCRETION_DISK_VERTEX}
          fragmentShader={ACCRETION_DISK_FRAGMENT}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

const SpacetimeGridMesh: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  segments: number;
  reducedMotion: boolean;
}> = ({ scrollStateRef, segments, reducedMotion }) => {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uWellDepth: { value: 0 },
      uWaveAmp: { value: 0 },
      uBinaryPhase: { value: 0 },
      uStretch: { value: 0 },
      uPointerWorld: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const smoothStretch = useRef(0);
  const smoothPtr = useRef({ x: 0, y: 0 });

  useFrame(({ clock }, delta) => {
    if (!matRef.current) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const s = scrollStateRef.current;
    const dt = Math.min(delta, 0.05);

    smoothStretch.current = THREE.MathUtils.damp(smoothStretch.current, s.pointerDown, 5.5, dt);
    smoothPtr.current.x = THREE.MathUtils.damp(smoothPtr.current.x, s.pointerX * 7.5, 6.0, dt);
    smoothPtr.current.y = THREE.MathUtils.damp(smoothPtr.current.y, -s.pointerY * 5.5, 6.0, dt);

    matRef.current.uniforms.uTime.value = t;
    matRef.current.uniforms.uOpacity.value = s.gridOpacity;
    matRef.current.uniforms.uWellDepth.value = s.gridWellDepth;
    matRef.current.uniforms.uWaveAmp.value = s.waveAmplitude;
    matRef.current.uniforms.uBinaryPhase.value = t * 1.55;
    matRef.current.uniforms.uStretch.value = smoothStretch.current;
    matRef.current.uniforms.uPointerWorld.value.set(smoothPtr.current.x, smoothPtr.current.y);
  });

  return (
    <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
      <planeGeometry args={[64, 64, segments, segments]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={SPACETIME_GRID_VERTEX}
        fragmentShader={SPACETIME_GRID_FRAGMENT}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const GeodesicLightRays: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const rays = useMemo(() => {
    const impactParams = [-3.6, -2.55, 2.55, 3.6, 4.9];
    return impactParams.map((b, idx) => {
      const pts: THREE.Vector3[] = [];
      let x = -13;
      let z = b;
      let vx = 0.28;
      let vz = 0;
      for (let i = 0; i < 110; i++) {
        const r2 = x * x + z * z + 1.8;
        const r = Math.sqrt(r2);
        const pull = 3.2 / (r2 * r);
        vx -= pull * x;
        vz -= pull * z;
        const spd = Math.hypot(vx, vz);
        vx = (vx / spd) * 0.26;
        vz = (vz / spd) * 0.26;
        x += vx;
        z += vz;
        const y = -0.35 - 1.55 / Math.sqrt(r2 + 1.2);
        pts.push(new THREE.Vector3(x, y, z));
        if (x > 13) break;
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 84, idx === 1 || idx === 2 ? 0.028 : 0.018, 8, false);
      return { curve, geo, isPrimary: idx === 1 || idx === 2, phaseOffset: idx * 0.19 };
    });
  }, []);

  useEffect(() => () => rays.forEach((r) => r.geo.dispose()), [rays]);

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.geodesicOpacity;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0.45 : clock.getElapsedTime() * 0.26;
    rays.forEach((ray, i) => {
      const mesh = groupRef.current?.children[i * 2] as THREE.Mesh | undefined;
      if (mesh && mesh.material instanceof THREE.MeshBasicMaterial) {
        mesh.material.opacity = op * (ray.isPrimary ? 0.9 : 0.5);
      }
      const pulse = pulseRefs.current[i];
      if (pulse) {
        const u = (t + ray.phaseOffset) % 1;
        pulse.position.copy(ray.curve.getPointAt(u));
        if (pulse.material instanceof THREE.MeshBasicMaterial) {
          pulse.material.opacity = op;
        }
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {rays.map((ray, i) => (
        <React.Fragment key={i}>
          <mesh geometry={ray.geo}>
            <meshBasicMaterial
              color={ray.isPrimary ? '#f4efe6' : '#d4a96a'}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={(el) => {
              pulseRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.09, 14, 14]} />
            <meshBasicMaterial color="#fff9ed" transparent opacity={0} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

const TimeDilationObservers: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const innerHandRef = useRef<THREE.Mesh | null>(null);
  const outerHandRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const op = scrollStateRef.current.clocksOpacity;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (innerHandRef.current) innerHandRef.current.rotation.z = -t * 0.92;
    if (outerHandRef.current) outerHandRef.current.rotation.z = -t * 2.2;
    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        obj.material.opacity = op * 0.92;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <group position={[-2.4, -0.35, 1.4]}>
        <mesh>
          <ringGeometry args={[0.72, 0.76, 52]} />
          <meshBasicMaterial color="#d4a96a" side={THREE.DoubleSide} transparent opacity={0} />
        </mesh>
        <mesh ref={innerHandRef}>
          <boxGeometry args={[0.035, 0.62, 0.02]} />
          <meshBasicMaterial color="#f4efe6" transparent opacity={0} />
        </mesh>
      </group>

      <group position={[4.8, 0.75, 2.2]}>
        <mesh>
          <ringGeometry args={[0.72, 0.76, 52]} />
          <meshBasicMaterial color="#6aa1e8" side={THREE.DoubleSide} transparent opacity={0} />
        </mesh>
        <mesh ref={outerHandRef}>
          <boxGeometry args={[0.035, 0.62, 0.02]} />
          <meshBasicMaterial color="#f4efe6" transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
};

const BinaryGravitationalPair: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const body1Ref = useRef<THREE.Group | null>(null);
  const body2Ref = useRef<THREE.Group | null>(null);

  useFrame(({ clock, camera }) => {
    const f = scrollStateRef.current.binaryMergeFactor;
    if (!groupRef.current) return;
    groupRef.current.visible = f > 0.01;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const angle = t * 1.55;
    const sep = 1.65;

    if (body1Ref.current) {
      body1Ref.current.position.set(Math.cos(angle) * sep, -1.1, Math.sin(angle) * sep);
      body1Ref.current.quaternion.copy(camera.quaternion);
    }
    if (body2Ref.current) {
      body2Ref.current.position.set(-Math.cos(angle) * sep, -1.1, -Math.sin(angle) * sep);
      body2Ref.current.quaternion.copy(camera.quaternion);
    }
    groupRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        obj.material.opacity = f;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <group ref={body1Ref}>
        <mesh>
          <sphereGeometry args={[0.48, 28, 28]} />
          <meshBasicMaterial color="#030508" transparent opacity={0} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.48, 0.54, 40]} />
          <meshBasicMaterial color="#d4a96a" side={THREE.DoubleSide} transparent opacity={0} />
        </mesh>
      </group>
      <group ref={body2Ref}>
        <mesh>
          <sphereGeometry args={[0.42, 28, 28]} />
          <meshBasicMaterial color="#030508" transparent opacity={0} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.42, 0.48, 40]} />
          <meshBasicMaterial color="#6aa1e8" side={THREE.DoubleSide} transparent opacity={0} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Frame-rate-independent exponentially damped CameraRig for fluid cinematic motion.
 */
const CameraRig: React.FC<{
  scrollStateRef: React.MutableRefObject<Scroll3DState>;
  reducedMotion: boolean;
}> = ({ scrollStateRef, reducedMotion }) => {
  const { camera } = useThree();
  const smoothPos = useRef(new THREE.Vector3(0, 4.2, 20.5));
  const smoothTarget = useRef(new THREE.Vector3(0, 0, 0));
  const smoothPtr = useRef({ x: 0, y: 0, z: 0 });
  const smoothFov = useRef(48);
  const smoothRoll = useRef(0);

  useFrame((_, delta) => {
    const s = scrollStateRef.current;
    const dt = Math.min(delta, 0.05);
    const lambda = reducedMotion ? 60 : 8.5;
    const ptrLambda = 5.2;

    const parallaxX = reducedMotion ? 0 : 1.95;
    const parallaxY = reducedMotion ? 0 : 1.15;
    const pullZ = reducedMotion ? 0 : s.pointerDown * 1.8;

    smoothPtr.current.x = THREE.MathUtils.damp(smoothPtr.current.x, s.pointerX * parallaxX, ptrLambda, dt);
    smoothPtr.current.y = THREE.MathUtils.damp(smoothPtr.current.y, s.pointerY * parallaxY, ptrLambda, dt);
    smoothPtr.current.z = THREE.MathUtils.damp(smoothPtr.current.z, pullZ, ptrLambda, dt);

    smoothPos.current.x = THREE.MathUtils.damp(smoothPos.current.x, s.camPos[0] + smoothPtr.current.x, lambda, dt);
    smoothPos.current.y = THREE.MathUtils.damp(smoothPos.current.y, s.camPos[1] + smoothPtr.current.y, lambda, dt);
    smoothPos.current.z = THREE.MathUtils.damp(smoothPos.current.z, s.camPos[2] - smoothPtr.current.z, lambda, dt);

    smoothTarget.current.x = THREE.MathUtils.damp(smoothTarget.current.x, s.camTarget[0] + smoothPtr.current.x * 0.14, lambda, dt);
    smoothTarget.current.y = THREE.MathUtils.damp(smoothTarget.current.y, s.camTarget[1] + smoothPtr.current.y * 0.1, lambda, dt);
    smoothTarget.current.z = THREE.MathUtils.damp(smoothTarget.current.z, s.camTarget[2], lambda, dt);

    const targetRoll = reducedMotion ? 0 : s.camRoll - s.pointerX * 0.032;
    smoothRoll.current = THREE.MathUtils.damp(smoothRoll.current, targetRoll, ptrLambda, dt);

    camera.up.set(Math.sin(smoothRoll.current), Math.cos(smoothRoll.current), 0);
    camera.position.copy(smoothPos.current);
    camera.lookAt(smoothTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.damp(smoothFov.current, s.camFov, 4.5, dt);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
      smoothFov.current = nextFov;
    }
  });

  return null;
};

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const BlackHoleStage: React.FC<StageProps> = ({ scrollStateRef, isMobile, reducedMotion }) => {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  const fallbackView = (
    <div style={{ position: 'absolute', inset: 0, background: '#050608' }}>
      <img
        src={PLATES.m87BlackHole.src}
        alt="Supermassive Black Hole M87* Fallback"
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, rgba(5,6,8,0.25), #050608 85%)',
        }}
      />
    </div>
  );

  if (!webglSupported) return fallbackView;

  return (
    <WebGLErrorBoundary fallback={fallbackView}>
      <Canvas
        dpr={isMobile ? [1, 1.4] : [1, 1.75]}
        camera={{ fov: isMobile ? 56 : 50, near: 0.1, far: 500, position: [0, 4.2, 20.5] }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: '#030407' }}
      >
        <color attach="background" args={['#030407']} />
        <fogExp2 attach="fog" args={['#030407', 0.0042]} />
        <ambientLight intensity={0.42} />
        <pointLight position={[5, 6, 6]} intensity={1.6} color="#f4efe6" />
        <pointLight position={[-5, -2, -4]} intensity={0.9} color="#6aa1e8" />
        <CameraRig scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <InfiniteCosmosDome />
        <LensedStarfield scrollStateRef={scrollStateRef} count={isMobile ? 1800 : 4200} />
        <NewtonianOrbitSystem scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <ElectricityTimelineStage scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <QuantumWaveStage
          scrollStateRef={scrollStateRef}
          count={isMobile ? 550 : 1100}
          reducedMotion={reducedMotion}
        />
        <MinkowskiLightCone scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <AccretionDustParticles
          scrollStateRef={scrollStateRef}
          count={isMobile ? 380 : 880}
          reducedMotion={reducedMotion}
        />
        <PolarRelativisticJets scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <BlackHoleEntity scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <SpacetimeGridMesh
          scrollStateRef={scrollStateRef}
          segments={isMobile ? 72 : 118}
          reducedMotion={reducedMotion}
        />
        <GeodesicLightRays scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <TimeDilationObservers scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
        <BinaryGravitationalPair scrollStateRef={scrollStateRef} reducedMotion={reducedMotion} />
      </Canvas>
    </WebGLErrorBoundary>
  );
};
