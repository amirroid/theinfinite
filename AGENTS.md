# THE INFINITE — Project Engineering Guidelines

When building or modifying 3D scrollytelling scenes, WebGL shaders, or scroll-choreographed chapters in this repository, read and follow the reusable skill at:

- `skills/immersive-3d-scrollytelling/SKILL.md` (also registered in `.agents/skills/immersive-3d-scrollytelling/SKILL.md`).

Core project rules:
- Preserve scientific accuracy and clearly label simplified visualizations vs. exact numerical solutions.
- Maintain editorial restraint (midnight black, charcoal, warm ivory, subtle antique gold, controlled electric blue—avoid generic neon or AI template cards).
- Keep `tsc -b && vite build` warning-free and clean up all GSAP ScrollTriggers, Lenis instances, and Three.js geometries/materials on unmount.
