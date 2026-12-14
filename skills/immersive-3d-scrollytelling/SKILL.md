---
name: immersive-3d-scrollytelling
description: >-
  Build high-quality, GPU-accelerated, scroll-controlled 3D storytelling
  experiences using Three.js, React Three Fiber, custom GLSL shaders, GSAP
  ScrollTrigger, and Lenis.
---

# Immersive 3D Scrollytelling

## Purpose

Build high-quality, GPU-accelerated, scroll-controlled 3D storytelling experiences in which a persistent WebGL stage, camera choreography, custom GLSL shaders, and editorial typography operate as one unified narrative instrument.

## Core Principles

1. **Scroll Position as Source of Truth**: Scroll progress (`0 → 1`) drives camera position, orientation, shader uniforms, and narrative visibility. Never create disconnected animations that merely fire once when entering the viewport.
2. **Intentional Camera Choreography**: Move the virtual camera along deliberate paths (approach, orbit, pull-back, geodesic tracking, wave fly-through) synchronized with labeled GSAP timelines.
3. **GSAP + ScrollTrigger Coordination**: Use GSAP timelines with named chapter labels (`scene01` … `scene08`) and `ScrollTrigger` (`scrub: true` or smooth numeric scrub) to coordinate DOM layers and 3D state simultaneously.
4. **Actual 3D Rendering**: Use Three.js / React Three Fiber for genuine 3D geometry, depth, and perspective—never substitute CSS tricks or 2D sprites for 3D environments.
5. **Custom GLSL Shaders**: Author custom vertex and fragment shaders for physically grounded visual phenomena (black hole accretion disk & Doppler beaming, background starfield lensing, photon ring, spacetime metric deformation, gravitational quadrupole waves).
6. **Persistent Main WebGL Canvas**: Keep one primary WebGL canvas pinned across the entire scrollytelling sequence rather than mounting/unmounting separate contexts per section.
7. **Separation of Concerns**: Keep 3D scene graphs, shader uniforms, and imperative `useFrame` loops cleanly separated from the editorial HTML overlay layer.
8. **Reversible & Deterministic Animation**: Scrolling upward must smoothly reverse camera transforms, geometry deformation, and text overlays identically to scrolling downward.
9. **Single Coordinated Animation Loop**: Drive per-frame shaders and orbital rotation inside one `useFrame` loop; synchronize scroll state via mutable refs (`scrollStateRef`) rather than calling `setState` on every animation frame.
10. **Performance Discipline & Disposal**: Limit `dpr` (`[1, 1.75]` on desktop, `[1, 1.5]` on mobile), adapt mesh segments and particle counts by viewport width, avoid heavy multi-pass post-processing, and dispose geometries/materials/ScrollTriggers cleanly on unmount.
11. **Reduced Motion & WebGL Fallback**: Honor `prefers-reduced-motion: reduce` (allow direct chapter jumping and gentle static/minimal motion) and provide a graceful fallback if WebGL context creation fails.
12. **Scientific Honesty**: Clearly distinguish educational illustrations (such as embedding-diagram spacetime curvature or illustrative ray-bending) from full numerical relativity simulations.
13. **Editorial Restraint**: Avoid generic AI gradients, glowing neon clutter, or repetitive card grids; let the dark 3D environment, asymmetric serif typography, and restrained amber/gold/ivory palette carry the composition.

## Required Workflow

1. **Inspect** the existing project structure, React version, and package constraints.
2. **Storyboard** the sequential scenes with camera coordinates, target look-at vectors, shader uniform transitions, and editorial text beats.
3. **Design 3D Scene Architecture**: central shared uniform/progress ref (`progress`, `sceneWeights`, `pointerOffset`), persistent `<Canvas>`, and modular 3D scene components.
4. **Prototype Camera & Scroll Timeline First**: prove the pinned stage, continuous GSAP ScrollTrigger scrub, and reversible camera trajectory before layering secondary galleries.
5. **Implement Custom Shaders & 3D Meshes**: accretion disk, black hole horizon + photon ring, lensed starfield skybox, vertex-deformed 3D spacetime grid, curved geodesic light paths, orbital time-dilation beacons, and binary gravitational-wave ripples.
6. **Build the Editorial HTML Layer**: timed scientific annotations, LaTeX equations (`katex`), and chapter progress markers layered cleanly (`pointer-events: none` container with selective interactive controls).
7. **Synchronize Scroll & 3D**: wire Lenis smooth scroll (when motion is enabled) with `ScrollTrigger.update`, and verify smooth forward/backward scrubbing.
8. **Responsive & Fallback Tuning**: adapt FOV, camera distance, particle count, and grid subdivisions on mobile viewports; provide a non-WebGL fallback.
9. **Verify**: run `tsc -b`, `vite build`, and live browser inspection across scroll checkpoints on desktop and mobile viewports.
