# Living atlas: inexpensive procedural atmosphere

Preview: http://127.0.0.1:4179

Start: `node website/prototypes/preview-living-atlas.mjs`

This is a sibling of the code-only renderer, not a change to the portfolio's header, navigation, or content. No generated images, image assets, libraries, tracking, or location requests are used.

## Additions

- Deep blue water with two animated wave functions, restrained sun glints and approximate shoreline foam. Water is a single plane; there is no fluid simulation or reflected-scene rendering.
- Five settlements made from simple boxes, roof triangles, paths and towers. Buildings do not run any simulation.
- Small shader-animated flags and 36 translucent chimney-smoke puffs. Warm windows brighten after sunset; they are emissive color, not extra shadow-casting lights.
- Directional sunlight driven by the visitor's browser-local clock. Approximate sunrise at 06:00, sunset at 18:00; morning/evening light comes from opposite directions. This is artistic local time, not astronomical solar position, geographic east/west, or seasonally accurate sunrise/sunset.
- Hour slider for reviewing day/night, a return-to-local-time control, and pause/resume. These are renderer-study controls, not proposed portfolio navigation.

## Cost controls

Geometry reduced from 236,546 to 124,545 triangles including settlements. Meshes are generated only on startup/seed changes. One 1024px shadow map is cached until terrain or sun changes. The water plane is excluded from shadow casting to avoid grazing-angle self-shadow artifacts. Surface shadows use nine depth samples instead of 25. No reflections pass, physics, agents, additional dynamic lights, or service costs.

Animation is capped at approximately 24 updates per second, pauses rendering in hidden tabs, and starts paused with reduced-motion preference. Device performance still needs broader profiling; a frame cap is not a measured performance guarantee. Tiny flag shadow motion is intentionally not updated every frame.

## Privacy

The clock/time zone are used locally and are not transmitted. No analytics endpoint or geolocation code exists. Country analytics would be a separate decision: approximate IP-derived country can avoid a device-location prompt but remains visitor data and is unreliable with VPNs. Time zone is not a reliable country identifier.

## Verification

`node website/prototypes/living-atlas-check.cjs`

Tests local-time default, morning/noon/evening/night previews, pause/resume, reduced-motion default, seed regeneration, absence of browser errors, and only two resource requests (HTML and JS). Screenshots and report: `checks/living-atlas/`.
