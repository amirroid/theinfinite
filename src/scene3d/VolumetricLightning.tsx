import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

const LIGHTNING_VERT = /* glsl */ `
  attribute float aBrightness;
  varying vec2 vUv;
  varying float vBrightness;
  void main() {
    vUv = uv;
    vBrightness = aBrightness;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIGHTNING_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vBrightness;

  void main() {
    if (uOpacity <= 0.005 || vBrightness <= 0.01) discard;

    // Normalized distance from ribbon centerline (0 at center, 1 at edge)
    float d = abs(vUv.y * 2.0 - 1.0);

    // Three-tier realistic plasma profile:
    // 1. Needle-hot white-violet/ivory ionized core
    float core = exp(-d * d * 52.0);
    // 2. Electric cyan-sapphire inner plasma sheath
    float innerAura = exp(-d * d * 11.0);
    // 3. Soft atmospheric ionization bloom (eliminates any ribbon edge)
    float outerBloom = exp(-d * d * 2.4);

    // Sharp root ignition & needle-fine tip taper
    float alongFade = smoothstep(0.0, 0.04, vUv.x) * (1.0 - smoothstep(0.68, 1.0, vUv.x));

    vec3 coreCol = vec3(1.0, 0.99, 1.0) * core * 1.9;
    vec3 innerCol = vec3(0.45, 0.78, 1.0) * innerAura * 1.15;
    vec3 outerCol = vec3(0.16, 0.42, 0.92) * outerBloom * 0.55;

    vec3 col = (coreCol + innerCol + outerCol) * vBrightness;
    float alpha = clamp((core + innerAura * 0.78 + outerBloom * 0.38) * alongFade * vBrightness * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

function prand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Recursive midpoint-displacement fractal lightning path generator (writes into pre-allocated pts array of length 2^levels + 1).
 * Produces authentic multi-scale sharp lightning zig-zags rather than uniform random jitter.
 */
function buildFractalPath(
  pts: THREE.Vector3[],
  start: THREE.Vector3,
  end: THREE.Vector3,
  levels: number,
  initialDisp: number,
  seed: number
): number {
  const count = (1 << levels) + 1;
  pts[0].copy(start);
  pts[count - 1].copy(end);

  let step = count - 1;
  let disp = initialDisp;
  let s = seed;

  for (let lvl = 0; lvl < levels; lvl++) {
    const half = step >> 1;
    for (let i = 0; i < count - 1; i += step) {
      const midIdx = i + half;
      pts[midIdx].lerpVectors(pts[i], pts[i + step], 0.5);
      // Anisotropic displacement: sharper perpendicular jags
      const rx = prand((s += 1.37)) - 0.5;
      const ry = prand((s += 2.19)) - 0.5;
      const rz = prand((s += 3.07)) - 0.5;
      pts[midIdx].x += rx * disp;
      pts[midIdx].y += ry * disp * 0.85;
      pts[midIdx].z += rz * disp;
    }
    step = half;
    disp *= 0.54; // Fractal Hurst falloff
  }
  return count;
}

interface BoltRibbonSlot {
  geo: THREE.BufferGeometry;
  pts: THREE.Vector3[];
  maxVerts: number;
}

function createBoltSlot(levels: number): BoltRibbonSlot {
  const ptCount = (1 << levels) + 1;
  const vertCount = ptCount * 2;
  const pos = new Float32Array(vertCount * 3);
  const uv = new Float32Array(vertCount * 2);
  const bright = new Float32Array(vertCount);
  const indices: number[] = [];

  for (let i = 0; i < ptCount; i++) {
    const u = i / (ptCount - 1);
    uv[i * 4 + 0] = u;
    uv[i * 4 + 1] = 0;
    uv[i * 4 + 2] = u;
    uv[i * 4 + 3] = 1;
    bright[i * 2] = 1;
    bright[i * 2 + 1] = 1;
    if (i < ptCount - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aBrightness', new THREE.BufferAttribute(bright, 1));
  geo.setIndex(indices);

  return {
    geo,
    pts: Array.from({ length: ptCount }, () => new THREE.Vector3()),
    maxVerts: vertCount,
  };
}

interface LightningTree {
  main: BoltRibbonSlot;      // 33 pts (levels = 5)
  branchA: BoltRibbonSlot;   // 17 pts (levels = 4)
  branchB: BoltRibbonSlot;   // 17 pts (levels = 4)
  subTwig: BoltRibbonSlot;   // 9 pts (levels = 3, branches off branchA)
  isAttracted: boolean;
  phaseOffset: number;
}

export const VolumetricLightning: React.FC<{
  opacityRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number; down: number }>;
  origin?: [number, number, number];
  toroidRadius?: number;
  intensityScale?: number;
  reducedMotion?: boolean;
}> = ({
  opacityRef,
  pointerRef,
  origin = [0, 2.02, 0],
  toroidRadius = 1.08,
  intensityScale = 1.0,
  reducedMotion = false,
}) => {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);

  // 7 complete multi-generation fractal lightning trees (28 volumetric ribbon geometries)
  const trees: LightningTree[] = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        main: createBoltSlot(5),     // 33 fractal points
        branchA: createBoltSlot(4),  // 17 fractal points
        branchB: createBoltSlot(4),  // 17 fractal points
        subTwig: createBoltSlot(3),  // 9 fractal points
        isAttracted: i < 2,
        phaseOffset: i * 1.37,
      })),
    []
  );

  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);

  const sharedMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: LIGHTNING_VERT,
        fragmentShader: LIGHTNING_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms]
  );

  useEffect(() => {
    return () => {
      sharedMaterial.dispose();
      trees.forEach((tr) => {
        tr.main.geo.dispose();
        tr.branchA.geo.dispose();
        tr.branchB.geo.dispose();
        tr.subTwig.geo.dispose();
      });
    };
  }, [trees, sharedMaterial]);

  const scratch = useMemo(
    () => ({
      start: new THREE.Vector3(),
      end: new THREE.Vector3(),
      bEnd: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      toCam: new THREE.Vector3(),
      perp: new THREE.Vector3(),
    }),
    []
  );

  const writeRibbon = (
    slot: BoltRibbonSlot,
    count: number,
    baseWidth: number,
    brightness: number
  ) => {
    const posAttr = slot.geo.getAttribute('position') as THREE.BufferAttribute;
    const brAttr = slot.geo.getAttribute('aBrightness') as THREE.BufferAttribute;
    const pts = slot.pts;

    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const curr = pts[i];
      const next = i < count - 1 ? pts[i + 1] : pts[i];
      const prev = i > 0 ? pts[i - 1] : pts[i];

      scratch.dir.subVectors(next, prev).normalize();
      scratch.toCam.subVectors(camera.position, curr).normalize();
      scratch.perp.crossVectors(scratch.dir, scratch.toCam);
      if (scratch.perp.lengthSq() < 1e-6) {
        scratch.perp.set(1, 0, 0);
      } else {
        scratch.perp.normalize();
      }

      // Taper sharply toward needle tip
      const width = baseWidth * (1.0 - u * 0.84);
      posAttr.setXYZ(
        i * 2,
        curr.x + scratch.perp.x * width,
        curr.y + scratch.perp.y * width,
        curr.z + scratch.perp.z * width
      );
      posAttr.setXYZ(
        i * 2 + 1,
        curr.x - scratch.perp.x * width,
        curr.y - scratch.perp.y * width,
        curr.z - scratch.perp.z * width
      );

      // Subtle hot plasma nodes along the bolt
      const nodeBright = brightness * (1.0 - u * 0.35);
      brAttr.setX(i * 2, nodeBright);
      brAttr.setX(i * 2 + 1, nodeBright);
    }
    posAttr.needsUpdate = true;
    brAttr.needsUpdate = true;
  };

  useFrame(({ clock }) => {
    const op = opacityRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = op > 0.01;
    if (!groupRef.current.visible) return;

    uniforms.uOpacity.value = op;

    const t = reducedMotion ? 1.2 : clock.getElapsedTime();
    const ptr = pointerRef.current;

    const ptrWorldX = ptr.x * 4.6;
    const ptrWorldY = origin[1] + 0.9 + ptr.y * 2.6;
    const ptrWorldZ = 1.25;

    trees.forEach((tree, tIdx) => {
      // Stepped-leader strike cycle: each bolt fires bright strikes & briefly fades to dim ionized trail
      const cycleSpeed = tree.isAttracted ? 4.2 : 3.1 + tIdx * 0.45;
      const cycleTime = t * cycleSpeed + tree.phaseOffset;
      const cycleIdx = Math.floor(cycleTime);
      const cycleFrac = cycleTime - cycleIdx;

      // Sharp attack, fast double-flicker decay like real lightning!
      const strikeEnv =
        cycleFrac < 0.18
          ? 1.35
          : cycleFrac < 0.32
          ? 0.35
          : cycleFrac < 0.46
          ? 1.1
          : Math.max(0.14, 1.0 - (cycleFrac - 0.46) * 1.75);

      const strikeBoost = (tree.isAttracted ? 1.25 : 0.95) * (1.0 + ptr.down * 0.65);
      const mainBright = strikeEnv * strikeBoost;

      // Seed changes per strike cycle with rapid sub-flicker inside active bursts
      const snapSeed = cycleIdx * 97 + Math.floor(cycleFrac * 7) * 13 + tIdx * 41;

      let startAngle = (tIdx / trees.length) * Math.PI * 2 + t * 0.28 + (prand(cycleIdx + tIdx) - 0.5) * 0.5;
      if (tree.isAttracted) {
        const toPtrAngle = Math.atan2(ptrWorldZ - origin[2], ptrWorldX - origin[0]);
        startAngle = toPtrAngle + (tIdx === 0 ? -0.22 : 0.22);
      }

      scratch.start.set(
        origin[0] + Math.cos(startAngle) * toroidRadius,
        origin[1] + (prand(snapSeed + 1) - 0.5) * 0.1,
        origin[2] + Math.sin(startAngle) * toroidRadius
      );

      if (tree.isAttracted) {
        const reachMix = 0.78 + ptr.down * 0.2;
        scratch.end.set(
          THREE.MathUtils.lerp(scratch.start.x, ptrWorldX, reachMix) + (prand(snapSeed + 2) - 0.5) * 0.5,
          THREE.MathUtils.lerp(scratch.start.y, ptrWorldY, reachMix) + (prand(snapSeed + 3) - 0.5) * 0.45,
          THREE.MathUtils.lerp(scratch.start.z, ptrWorldZ, reachMix)
        );
      } else {
        const reach = (2.4 + prand(snapSeed + 4) * 2.1) * intensityScale * (1 + ptr.down * 0.45);
        const elev = 0.65 + prand(snapSeed + 5) * 2.1;
        scratch.end.set(
          scratch.start.x + Math.cos(startAngle) * reach,
          scratch.start.y + elev,
          scratch.start.z + Math.sin(startAngle) * reach
        );
      }

      const mainCount = buildFractalPath(
        tree.main.pts,
        scratch.start,
        scratch.end,
        5,
        1.15 * intensityScale,
        snapSeed * 3.1
      );
      writeRibbon(tree.main, mainCount, 0.22 * intensityScale, mainBright);

      // Level-1 Branch A (splits around 30%-45% along main leader)
      const splitA = Math.floor(mainCount * (0.28 + prand(snapSeed + 7) * 0.18));
      const angA = startAngle + (tIdx % 2 === 0 ? 0.68 : -0.68);
      const lenA = (1.35 + prand(snapSeed + 8) * 1.1) * intensityScale;
      scratch.bEnd.set(
        tree.main.pts[splitA].x + Math.cos(angA) * lenA,
        tree.main.pts[splitA].y + (0.3 + prand(snapSeed + 9) * 0.9),
        tree.main.pts[splitA].z + Math.sin(angA) * lenA
      );
      const countA = buildFractalPath(tree.branchA.pts, tree.main.pts[splitA], scratch.bEnd, 4, 0.62 * intensityScale, snapSeed + 51);
      writeRibbon(tree.branchA, countA, 0.125 * intensityScale, mainBright * 0.78);

      // Level-2 Sub-twig branching off Branch A
      const splitSub = Math.floor(countA * 0.45);
      const angSub = angA + (tIdx % 2 === 0 ? -0.75 : 0.75);
      const lenSub = (0.75 + prand(snapSeed + 14) * 0.6) * intensityScale;
      scratch.bEnd.set(
        tree.branchA.pts[splitSub].x + Math.cos(angSub) * lenSub,
        tree.branchA.pts[splitSub].y + 0.35,
        tree.branchA.pts[splitSub].z + Math.sin(angSub) * lenSub
      );
      const countSub = buildFractalPath(tree.subTwig.pts, tree.branchA.pts[splitSub], scratch.bEnd, 3, 0.34 * intensityScale, snapSeed + 89);
      writeRibbon(tree.subTwig, countSub, 0.075 * intensityScale, mainBright * 0.56);

      // Level-1 Branch B (splits further out around 58%-74%)
      const splitB = Math.floor(mainCount * (0.56 + prand(snapSeed + 10) * 0.18));
      const angB = startAngle + (tIdx % 2 === 0 ? -0.62 : 0.62);
      const lenB = (1.0 + prand(snapSeed + 11) * 0.9) * intensityScale;
      scratch.bEnd.set(
        tree.main.pts[splitB].x + Math.cos(angB) * lenB,
        tree.main.pts[splitB].y + (0.2 + prand(snapSeed + 12) * 0.7),
        tree.main.pts[splitB].z + Math.sin(angB) * lenB
      );
      const countB = buildFractalPath(tree.branchB.pts, tree.main.pts[splitB], scratch.bEnd, 4, 0.48 * intensityScale, snapSeed + 73);
      writeRibbon(tree.branchB, countB, 0.105 * intensityScale, mainBright * 0.68);
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {trees.map((tree, idx) => (
        <React.Fragment key={idx}>
          <mesh geometry={tree.main.geo} material={sharedMaterial} frustumCulled={false} />
          <mesh geometry={tree.branchA.geo} material={sharedMaterial} frustumCulled={false} />
          <mesh geometry={tree.branchB.geo} material={sharedMaterial} frustumCulled={false} />
          <mesh geometry={tree.subTwig.geo} material={sharedMaterial} frustumCulled={false} />
        </React.Fragment>
      ))}
    </group>
  );
};
