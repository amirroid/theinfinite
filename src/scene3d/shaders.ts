/**
 * High-Contrast, Interactive Custom GLSL Shaders for THE INFINITE
 * Supports live gravitational tidal stretching (uStretch) and cursor spacetime warp (uPointerWorld).
 */

export const ACCRETION_DISK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ACCRETION_DISK_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uStretch;
  uniform vec3 uCameraPos;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.09 + vec2(19.3, 27.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uIntensity <= 0.004) discard;

    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);

    // Innermost stable edge contracts inward when gravitational stretch increases
    float innerEdge = mix(0.245, 0.175, clamp(uStretch, 0.0, 1.0));
    float outerEdge = 0.99;
    if (r < innerEdge || r > outerEdge) discard;

    float innerRamp = smoothstep(innerEdge, innerEdge + 0.032, r);
    float outerFade = 1.0 - smoothstep(0.50, outerEdge, r);
    float radialMask = innerRamp * outerFade;

    float theta = atan(p.y, p.x);

    // Keplerian differential shear + inward tidal stretching spiral
    float omega = (1.55 + uStretch * 0.9) / pow(max(r, 0.18), 1.48);
    float twist = 7.4 + uStretch * 5.2;
    float spiralAngle = theta + uTime * omega * 0.48 - twist * log(max(r, 0.07));

    vec2 flowCoord = vec2(r * (14.5 + uStretch * 7.0), spiralAngle * 2.0);
    float f1 = fbm(flowCoord + vec2(-uTime * 0.25 * uStretch, uTime * 0.22));
    float f2 = fbm(flowCoord * 2.4 - vec2(uTime * 0.16, 0.0));
    float darkLanes = smoothstep(0.20, 0.86, f1 * 0.65 + f2 * 0.45);
    float sharpRings = 0.50 + 0.50 * sin(r * 70.0 + f1 * 6.0);
    float density = clamp(darkLanes * sharpRings, 0.0, 1.0);

    // Relativistic Doppler beaming
    vec3 radialDir = normalize(vec3(vWorldPos.x, 0.0, vWorldPos.z) + vec3(1e-5));
    vec3 tangentDir = normalize(vec3(-radialDir.z, 0.0, radialDir.x));
    vec3 toCam = normalize(uCameraPos - vWorldPos);
    float dopplerProj = dot(tangentDir, toCam);
    float doppler = clamp(1.0 + (0.74 + 0.25 * uStretch) * dopplerProj, 0.24, 2.35);

    float temp = 1.0 - smoothstep(innerEdge, 0.82, r);
    vec3 outerCol = vec3(0.30, 0.10, 0.04);
    vec3 midCol = vec3(0.90, 0.56, 0.23);
    vec3 innerCol = vec3(1.0, 0.97, 0.90);

    vec3 baseCol = mix(outerCol, midCol, smoothstep(0.0, 0.46, temp));
    baseCol = mix(baseCol, innerCol, smoothstep(0.46, 1.0, temp));
    baseCol += vec3(0.16, 0.25, 0.42) * max(0.0, dopplerProj) * pow(temp, 1.3);

    float iscoGlow = exp(-pow((r - (innerEdge + 0.024)) * 34.0, 2.0)) * (0.9 + 0.45 * uStretch);

    float alpha = radialMask * (0.18 + 0.82 * density + iscoGlow * 0.45) * uIntensity;
    vec3 finalCol = (baseCol * (0.45 + 1.2 * density) + vec3(1.0, 0.95, 0.86) * iscoGlow) * doppler;

    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.98));
  }
`;

export const LENSING_HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LENSING_HALO_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uLensing;
  uniform float uDisk;
  uniform float uStretch;
  uniform vec2 uPointer;

  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.004) discard;

    vec2 p = vUv * 2.0 - 1.0;
    // Interactive gravitational tidal shear toward pointer & stretch
    float rRaw = length(p);
    vec2 pullDir = normalize(uPointer + vec2(1e-5));
    float tidalPull = dot(p, pullDir) * uStretch * 0.085;
    float r = rRaw - tidalPull * smoothstep(0.25, 0.85, rRaw);
    float angle = atan(p.y, p.x);

    float shadowR = mix(0.32, 0.295, uStretch * 0.65);
    float photonRing = exp(-pow((r - shadowR) * 44.0, 2.0)) * (1.28 + 0.45 * uStretch);
    float subRing = exp(-pow((r - (shadowR + 0.028)) * 20.0, 2.0)) * (0.55 + 0.3 * uStretch);

    float archBand = exp(-pow((r - (0.375 + uStretch * 0.02)) * 10.5, 2.0)) * (0.32 + 0.68 * abs(sin(angle)));
    float filaments = 0.8 + 0.2 * sin(angle * 8.0 - uTime * 1.6);

    float corona = exp(-pow((r - 0.46) * (3.6 - uStretch * 0.8), 2.0)) * (uLensing + uStretch * 0.45) * 0.48;
    float distantSeed = exp(-r * r * 14.0) * (1.0 - uDisk) * 0.45;

    vec3 ringCol = vec3(1.0, 0.94, 0.82) * (photonRing + subRing) * (0.75 + 0.72 * uLensing);
    vec3 archCol = vec3(0.92, 0.58, 0.24) * archBand * filaments * uDisk * 1.1;
    vec3 coronaCol = vec3(0.40, 0.65, 0.96) * corona + vec3(0.90, 0.80, 0.64) * distantSeed;

    if (r < shadowR - 0.014) {
      gl_FragColor = vec4(0.005, 0.007, 0.011, uOpacity);
      return;
    }

    float shadowMask = smoothstep(shadowR - 0.02, shadowR + 0.01, r);
    vec3 col = (ringCol + archCol + coronaCol) * shadowMask;
    float alpha = clamp(((photonRing + subRing) * 0.98 + archBand * uDisk * 0.88 + corona * 0.7 + distantSeed) * uOpacity * shadowMask, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

export const SPACETIME_GRID_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uWellDepth;
  uniform float uWaveAmp;
  uniform float uBinaryPhase;
  uniform float uStretch;
  uniform vec2 uPointerWorld;

  varying vec2 vGridUv;
  varying float vCurvature;
  varying float vWave;
  varying float vSlope;

  float evalSurface(vec2 xy) {
    float r = length(xy);
    // Deep elastic relativistic throat that stretches noticeably deeper with uStretch
    float throatDepth = 10.2 + uStretch * 7.2;
    float softening = mix(2.0, 1.35, uStretch);
    float well = -uWellDepth * (throatDepth / sqrt(r * r + softening));

    // Interactive live cursor gravity dimple
    float dPtr = length(xy - uPointerWorld);
    float cursorDimple = -(0.85 + uStretch * 2.2) / sqrt(dPtr * dPtr + 2.2);

    float theta = atan(xy.y, xy.x);
    float k = 1.48;
    float decay = 1.0 / (1.0 + 0.095 * r);
    float innerMask = smoothstep(0.8, 2.5, r);
    float wave = uWaveAmp * (1.35 + uStretch * 0.55) * sin(k * r - uTime * 3.2 + 2.0 * theta) * decay * innerMask;

    vec2 m1 = vec2(cos(uBinaryPhase), sin(uBinaryPhase)) * 1.75;
    vec2 m2 = -m1;
    float d1 = length(xy - m1);
    float d2 = length(xy - m2);
    float binaryWell = -uWaveAmp * (2.45 / sqrt(d1 * d1 + 0.85) + 2.45 / sqrt(d2 * d2 + 0.85));

    return well + cursorDimple * clamp(uWellDepth + uWaveAmp, 0.25, 1.0) + wave + binaryWell;
  }

  void main() {
    vGridUv = uv;
    vec3 pos = position;

    float h = evalSurface(pos.xy);
    float hx = evalSurface(pos.xy + vec2(0.25, 0.0));
    float hy = evalSurface(pos.xy + vec2(0.0, 0.25));
    vSlope = clamp(length(vec2(hx - h, hy - h)) * 1.9, 0.0, 1.0);

    float r = length(pos.xy);
    float theta = atan(pos.y, pos.x);
    float decay = 1.0 / (1.0 + 0.095 * r);
    float innerMask = smoothstep(0.8, 2.5, r);
    float wave = uWaveAmp * (1.35 + uStretch * 0.55) * sin(1.48 * r - uTime * 3.2 + 2.0 * theta) * decay * innerMask;

    pos.z += h;

    vCurvature = clamp((-h) * 0.16, 0.0, 1.0);
    vWave = wave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const SPACETIME_GRID_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uWaveAmp;

  varying vec2 vGridUv;
  varying float vCurvature;
  varying float vWave;
  varying float vSlope;

  void main() {
    if (uOpacity <= 0.004) discard;

    float fineLines = 84.0;
    vec2 coordFine = vGridUv * fineLines;
    vec2 gFine = abs(fract(coordFine - 0.5) - 0.5) / fwidth(coordFine);
    float fineLine = 1.0 - min(min(gFine.x, gFine.y), 1.0);

    float majorLines = 21.0;
    vec2 coordMajor = vGridUv * majorLines;
    vec2 gMajor = abs(fract(coordMajor - 0.5) - 0.5) / fwidth(coordMajor);
    float majorLine = 1.0 - min(min(gMajor.x, gMajor.y), 1.0);

    float line = max(fineLine * 0.45, majorLine * 1.0);

    vec2 centered = (vGridUv - 0.5) * 2.0;
    float radialFade = 1.0 - smoothstep(0.42, 0.99, length(centered));

    vec3 flatCol = vec3(0.45, 0.52, 0.64);
    vec3 wellCol = vec3(0.95, 0.70, 0.36);
    vec3 crestCol = vec3(0.48, 0.75, 1.0);
    vec3 troughCol = vec3(0.04, 0.06, 0.11);

    vec3 lineCol = mix(flatCol, wellCol, vCurvature);
    lineCol = mix(lineCol, crestCol, clamp(max(0.0, vWave) * 1.2 * uWaveAmp, 0.0, 0.95));

    vec3 surfaceFill = mix(vec3(0.02, 0.03, 0.05), vec3(0.35, 0.22, 0.09), vCurvature * 0.85 + vSlope * 0.35);
    surfaceFill = mix(surfaceFill, mix(troughCol, vec3(0.15, 0.30, 0.54), smoothstep(-0.4, 0.6, vWave)), uWaveAmp * 0.85);

    float lineAlpha = line * (0.56 + 0.44 * vCurvature + 0.4 * abs(vWave));
    float fillAlpha = (0.09 + 0.28 * vCurvature + 0.18 * vSlope + 0.24 * abs(vWave) * uWaveAmp);

    vec3 col = mix(surfaceFill, lineCol, clamp(line, 0.0, 1.0));
    float alpha = max(lineAlpha, fillAlpha) * radialFade * uOpacity;
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`;
