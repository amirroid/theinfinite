---
name: immersive-3d-scrollytelling
description: >-
  Build high-quality, GPU-accelerated, scroll-controlled 3D storytelling
  experiences using Three.js, React Three Fiber, custom GLSL shaders, GSAP
  ScrollTrigger, and Lenis.
---

# Immersive 3D Scrollytelling

Active workspace implementation skill. See and follow the canonical specification at `skills/immersive-3d-scrollytelling/SKILL.md`.

Key mandates:
- Scroll position (`0 → 1`) is the deterministic source of truth for camera trajectory, shader uniforms, and DOM overlays via GSAP `ScrollTrigger`.
- Keep one persistent `<Canvas>` pinned across the 8-scene Black Hole & General Relativity sequence; mutate Three.js objects and shader uniforms via refs inside `useFrame` without per-frame React state updates.
- Ensure upward scrolling cleanly reverses all transforms and overlays.
- Adapt DPR, particle counts, and camera framing for mobile; honor `prefers-reduced-motion` and handle WebGL unavailability gracefully.
