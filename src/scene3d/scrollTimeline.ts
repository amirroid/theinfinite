import * as THREE from 'three';

export interface SceneMeta {
  index: number;
  id: string;
  year: string;
  code: string;
  title: string;
  titleFa: string;
  start: number;
  end: number;
}

export const SCROLL_SCENES: SceneMeta[] = [
  { index: 0, id: 'scene01', year: '1687', code: 'ERA 01', title: 'Classical Mechanics · Newton', titleFa: 'مکانیک کلاسیک · نیوتن', start: 0.0, end: 0.085 },
  { index: 1, id: 'scene02', year: '1865–1899', code: 'ERA 02', title: 'The Electric Age · Maxwell & Tesla', titleFa: 'عصر الکتریسیته · ماکسول و تسلا', start: 0.085, end: 0.185 },
  { index: 2, id: 'scene03', year: '1900–1927', code: 'ERA 03', title: 'The Quantum World · Planck & Heisenberg', titleFa: 'دنیای کوانتوم · پلانک و هایزنبرگ', start: 0.185, end: 0.275 },
  { index: 3, id: 'scene04', year: '1905', code: 'ERA 04', title: 'Special Relativity · Light Cones', titleFa: 'نسبیت خاص · مخروط نور', start: 0.275, end: 0.36 },
  { index: 4, id: 'scene05', year: '1916', code: 'ERA 05', title: 'Something Is Bending Light', titleFa: 'گرانش نور را خم می‌کند', start: 0.36, end: 0.455 },
  { index: 5, id: 'scene06', year: '2019', code: 'ERA 06', title: 'The Event Horizon', titleFa: 'افق رویداد سیاه‌چاله', start: 0.455, end: 0.555 },
  { index: 6, id: 'scene07', year: '1915', code: 'ERA 07', title: 'General Relativity · Spacetime', titleFa: 'نسبیت عام · انحنای فضا-زمان', start: 0.555, end: 0.66 },
  { index: 7, id: 'scene08', year: '1919', code: 'ERA 08', title: 'The Geometry of Light', titleFa: 'هندسه مسیر نور', start: 0.66, end: 0.75 },
  { index: 8, id: 'scene09', year: '1971', code: 'ERA 09', title: 'Time Is Not Absolute', titleFa: 'زمان مطلق نیست', start: 0.75, end: 0.835 },
  { index: 9, id: 'scene10', year: '2015', code: 'ERA 10', title: 'Gravitational Waves · LIGO', titleFa: 'امواج گرانشی · لایگو', start: 0.835, end: 0.925 },
  { index: 10, id: 'scene11', year: '2022–∞', code: 'ERA 11', title: 'Beyond What We Know', titleFa: 'فراتر از دانسته‌های ما', start: 0.925, end: 1.0 },
];

export interface Scroll3DState {
  progress: number;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  camFov: number;
  camRoll: number;
  newtonOrbitOpacity: number;
  electricityOpacity: number;
  quantumOpacity: number;
  lightConeOpacity: number;
  blackHoleOpacity: number;
  diskIntensity: number;
  lensingStrength: number;
  gridOpacity: number;
  gridWellDepth: number;
  geodesicOpacity: number;
  clocksOpacity: number;
  waveAmplitude: number;
  binaryMergeFactor: number;
  pointerX: number;
  pointerY: number;
  pointerDown: number;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * C2-continuous centripetal Catmull-Rom spline traversing the complete
 * Physics Timeline from Newton (1687) -> Electromagnetism & Tesla -> Quantum ->
 * Special & General Relativity -> Black Hole -> Gravitational Waves -> Cosmic Horizon.
 */
const CAM_SPLINE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.0, 4.2, 20.5),    // 0.00 Era 01 — Newton Orbits
    new THREE.Vector3(-3.4, 1.45, 9.2),   // 0.13 Era 02 — Electricity & Tesla Coil (closer low-angle power)
    new THREE.Vector3(3.6, 1.85, 9.2),    // 0.23 Era 03 — Quantum Wave-Packet
    new THREE.Vector3(0.0, 2.2, 13.5),    // 0.31 Era 04 — Special Relativity Light Cone
    new THREE.Vector3(4.3, 2.0, 13.6),    // 0.40 Era 05 — Black Hole Emerges
    new THREE.Vector3(4.5, 1.85, 8.6),    // 0.47 Era 06 — Horizon Entry
    new THREE.Vector3(0.3, 4.1, 7.0),     // 0.51 Era 06 — Polar Arc
    new THREE.Vector3(-5.8, 0.78, 6.4),   // 0.55 Era 06 — Edge-on Doppler View
    new THREE.Vector3(-4.6, 6.1, 13.6),   // 0.62 Era 07 — GR Deep Spacetime Funnel
    new THREE.Vector3(2.2, 2.9, 10.6),    // 0.70 Era 08 — Null Geodesic Glide
    new THREE.Vector3(-1.2, 2.45, 11.6),  // 0.79 Era 09 — Time Dilation Clocks
    new THREE.Vector3(0.0, 4.8, 14.8),    // 0.87 Era 10 — Gravitational Wave Sweep
    new THREE.Vector3(0.0, 2.65, 12.0),   // 0.92 Era 10 — Wave Pass-Through
    new THREE.Vector3(0.0, 4.2, 28.5),    // 1.00 Era 11 — Cosmic Horizon
  ],
  false,
  'centripetal',
  0.5
);

const TARGET_SPLINE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.4, 0.35, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.0, -1.55, 0.0),
    new THREE.Vector3(0.0, -0.55, 0.0),
    new THREE.Vector3(1.05, 0.0, 0.0),
    new THREE.Vector3(0.0, -0.65, 0.0),
    new THREE.Vector3(0.0, -0.4, 0.0),
    new THREE.Vector3(0.0, 0.0, 0.0),
  ],
  false,
  'centripetal',
  0.5
);

const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();

export function evaluateCameraAtProgress(
  p: number,
  isMobile: boolean,
  outPos: [number, number, number],
  outTarget: [number, number, number]
): void {
  const cp = clamp01(p);
  CAM_SPLINE.getPointAt(cp, tmpPos);
  TARGET_SPLINE.getPointAt(cp, tmpTarget);

  const zScale = isMobile ? 1.24 : 1.0;
  const xScale = isMobile ? 0.84 : 1.0;

  outPos[0] = tmpPos.x * xScale;
  outPos[1] = tmpPos.y;
  outPos[2] = tmpPos.z * zScale;

  outTarget[0] = tmpTarget.x;
  outTarget[1] = tmpTarget.y;
  outTarget[2] = tmpTarget.z;
}

export function evaluateSceneUniforms(p: number, state: Scroll3DState, isMobile: boolean): void {
  const cp = clamp01(p);
  state.progress = cp;
  evaluateCameraAtProgress(cp, isMobile, state.camPos, state.camTarget);

  // Dynamic cinematic FOV breathing: wide infinite cosmos -> tight Black Hole -> expansive GR & departure
  const baseFov = isMobile ? 56 : 46;
  const horizonTighten = smoothstep(0.36, 0.50, cp) * (1 - smoothstep(0.56, 0.68, cp)) * 6.5;
  const infiniteExpand = (1 - smoothstep(0.0, 0.14, cp)) * 6.0 + smoothstep(0.86, 1.0, cp) * 9.5;
  state.camFov = baseFov - horizonTighten + infiniteExpand;

  // Subtle orbital banking roll across curved camera arcs
  state.camRoll =
    Math.sin(cp * Math.PI * 3.0) * 0.032 +
    smoothstep(0.42, 0.54, cp) * (1 - smoothstep(0.56, 0.66, cp)) * 0.045;

  // Era 01: Newton Orbital Mechanics (0.00 -> 0.095)
  state.newtonOrbitOpacity = 1 - smoothstep(0.06, 0.105, cp);

  // Era 02: Electricity, Tesla Coil, Magnetic Loops & EM Wave (0.075 -> 0.195)
  state.electricityOpacity = smoothstep(0.065, 0.105, cp) * (1 - smoothstep(0.165, 0.205, cp));

  // Era 03: Quantum World Wave-Packet & Quantized Harmonics (0.175 -> 0.285)
  state.quantumOpacity = smoothstep(0.165, 0.205, cp) * (1 - smoothstep(0.255, 0.295, cp));

  // Era 04: Special Relativity Minkowski Light Cone (0.265 -> 0.37)
  state.lightConeOpacity = smoothstep(0.255, 0.295, cp) * (1 - smoothstep(0.34, 0.38, cp));

  // Era 05 -> 09: Black Hole, Accretion Disk & Lensing
  state.blackHoleOpacity = smoothstep(0.345, 0.415, cp) * (1 - smoothstep(0.81, 0.855, cp));
  state.diskIntensity = smoothstep(0.365, 0.445, cp) * (1 - smoothstep(0.80, 0.85, cp));
  state.lensingStrength = smoothstep(0.36, 0.45, cp) * (1 - smoothstep(0.81, 0.89, cp));

  // Era 07 -> 10: 3D Deformable Spacetime Grid
  const gridIn = smoothstep(0.535, 0.585, cp);
  const gridOut = 1 - smoothstep(0.92, 0.985, cp);
  state.gridOpacity = gridIn * gridOut;
  state.gridWellDepth = smoothstep(0.56, 0.63, cp) * (1 - smoothstep(0.815, 0.865, cp));

  // Era 08: Geodesics
  state.geodesicOpacity = smoothstep(0.645, 0.685, cp) * (1 - smoothstep(0.735, 0.775, cp));

  // Era 09: Gravitational Time Dilation Clocks
  state.clocksOpacity = smoothstep(0.735, 0.77, cp) * (1 - smoothstep(0.82, 0.855, cp));

  // Era 10: Binary Gravitational Waves
  state.binaryMergeFactor = smoothstep(0.82, 0.865, cp) * (1 - smoothstep(0.93, 0.985, cp));
  state.waveAmplitude = smoothstep(0.835, 0.875, cp) * (1 - smoothstep(0.925, 0.98, cp));
}

export function getActiveSceneIndex(p: number): number {
  for (let i = SCROLL_SCENES.length - 1; i >= 0; i--) {
    if (p >= SCROLL_SCENES[i].start) return i;
  }
  return 0;
}

export function getSceneOverlayWeight(p: number, idx: number): number {
  const sc = SCROLL_SCENES[idx];
  const fade = 0.022;
  if (idx === 0) {
    return 1 - smoothstep(sc.end - fade, sc.end + fade * 0.5, p);
  }
  if (idx === SCROLL_SCENES.length - 1) {
    return smoothstep(sc.start - fade * 0.5, sc.start + fade, p);
  }
  const enter = smoothstep(sc.start - fade * 0.5, sc.start + fade, p);
  const exit = 1 - smoothstep(sc.end - fade, sc.end + fade * 0.5, p);
  return enter * exit;
}
