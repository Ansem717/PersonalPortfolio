# Current mobile review — September 25, 2026

## Scope and accepted direction

The original mobile-layout-audit.md remains the baseline. This review rebuilt and served the current atlas-procedural project at http://127.0.0.1:4175. No runtime layout changes were made. Remaining project phases: mobile responsiveness, content pass, publishing. There is no further rich art pass.

The user wants a generous island map vertically above text on every mobile page. Normal page scrolling must move the island out of view and expose all reading content. A fade-to-black treatment over the initial text should signal further reading. A Back to map button and scrolling to the top both return to the map. Desktop may continue showing map and text together. The fade should not permanently obscure text while reading; its exact scroll behavior remains an implementation design detail.

## Fresh evidence

Build: 22 pages, 66 stops, 65 routes, zero warnings.

Ran atlas-mobile-review-current.cjs against the HTTP preview: nine portrait/landscape sizes, About Me, Full Stack Developer Digest, Video Games, and two overview sizes. Measurements and screenshots: ../prototypes/checks/mobile-review-current/. This reuses the baseline measurement method against the latest build and preserves the original evidence separately. Each document load generates a different world, so collision counts are sample results, not invariants.

- At 320x568 the header is 217.8px tall and reading is 169.1px tall. About Me has 12 colliding label pairs and Video Games nine.
- Sampled portrait destinations are no longer hidden; this improves on the baseline. Narrow-screen label overlap is still present.
- At 568x320 the digest header is 170px tall, reading is 61px tall, and both section markers are hidden.
- At 667x375 About Me has 14 overlapping label pairs; the layout still switches to desktop framing based on width despite limited height.
- Full Atlas has 30 overlapping label pairs at 390x844 and 88 at 667x375.
- Visually inspected 390x844 About Me, 568x320 About Me, and 390x844 Full Atlas screenshots. Terrain continues behind the top of portrait reading content; landscape labels crowd around a small formation; overview labels obscure the geography.
- CSS fixes html/body to the viewport with overflow:hidden and gives articles their own overflow:auto. This prevents the newly requested document-scroll interaction. There is no Back to map reading action or requested mobile fade affordance.

## Implementation implications

Use a compact mobile header and expanded navigation. Allocate a generous map region independently of article length, followed by naturally flowing content. Preserve geographic travel within the map. Add the initial reading fade and a Back to map action, ensuring the fade clears when reading. Keep the vertical order on landscape phones too. Resolve local label crowding and define overview detail selection separately; more map height alone will not fix the full overview. Verify navigation from scrolled content, section stops, history and scroll restoration, viewport rotation, large text, and several regenerated worlds.

Limitations: headless Chromium with touch/mobile emulation and reduced motion. Physical iOS/Android, browser chrome/safe areas, text enlargement, and animated travel remain unverified.
