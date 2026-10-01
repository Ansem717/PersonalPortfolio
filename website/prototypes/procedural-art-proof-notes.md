# Code-only procedural art proof

Run `node website/prototypes/preview-procedural-art.mjs`, then open http://127.0.0.1:4178.

This isolated renderer does not change the portfolio header, interaction model, or content. Its controls are renderer diagnostics, not proposed website features. It does not load or use any of the previously generated image assets.

## What is procedural

- Seeded irregular contours, dimensions, elevations, and layer offsets.
- Eight actual 3D landform meshes: 36 cliff strata with 224 contour samples and 30 top-surface rings each; 236,546 triangles including the ground.
- GLSL surface color variation, grain, normal perturbation, and strata shading, evaluated from mathematical noise.
- Directional diffuse/specular lighting and a 2048px depth shadow map, calculated from the mesh and current light position. The shadow texture is a GPU render target, not a loaded image.
- Seed changes regenerate vertex data; light changes render new shadows.

Raw WebGL 2 is used without libraries, image files, texture downloads, API calls, or generated imagery. HTML + one JavaScript file are the only requested resources. Screenshots in `checks/` are test evidence and are never loaded by the renderer.

## What this proves and does not prove

It proves the terrain, material detail, and changing light/shadow can be rendered procedurally in the browser. The artistic result is available to judge directly. It is not a claim of pixel equivalence with the original generated concept, nor of completed production optimization.

The composition uses eight authored landform centers to isolate the rendering problem. Local landforms are seeded procedural meshes. The portfolio's recursive layout, labels, route integration and responsive behavior have intentionally not been migrated to this renderer. No mobile work is included.

## Verification

`node website/prototypes/procedural-art-check.cjs` runs against the local preview and checks successful WebGL initialization, zero browser errors, only two network requests (HTML and JS), zero HTML image elements, a changed seed, and different rendered screenshots after terrain regeneration and light rotation. The request list, triangle count and WebGL version are recorded in `checks/procedural-art/report.json`.
