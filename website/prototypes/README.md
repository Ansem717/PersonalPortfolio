# Portfolio concept studies

**Current implementation: [atlas-procedural.html](atlas-procedural.html).** Read [Markdown authoring](../docs/markdown-authoring.md) for the content contract and [procedural notes](atlas-procedural-notes.md) for the preview. The current build has 22 template pages, including five résumé digests beneath About Me, page/heading URLs, and browser history. Earlier prototypes and the iteration history below are historical references, not instructions to revert the current implementation.

These studies preserve all three alternatives. They do not implement the Markdown publishing system and do not select a final design.

The subsequent preferred direction is Winding Atlas. Open `atlas-camera.html` for the revised continuous-camera study with unique geography per area; see `atlas-camera-notes.md` for its behavior and verified checks. The original three-way comparison remains unchanged below.

The latest iteration is `atlas-content.html`: all 17 real pages, 45 Markdown-derived reading stops, visible content and images on arrival, clickable return paths, and shorter motion. See `atlas-content-notes.md` for build instructions and prototype adaptations.

## Open

- `stills.html`: all three styled concept stills side by side on desktop; select an image for full resolution.
- `index.html`: self-contained clickable comparison. Use the three concept selectors to change navigation styles while keeping the current page.
- `portfolio-worlds.fragment.html`: editable source for the interactive comparison and in-conversation preview.
- `stills/`: the three generated PNGs, 1536 × 1024.
- `image-prompts.md`: exact prompts used with the built-in image generation tool.

The HTML files can be opened locally without installing dependencies. A local static server also works.

## Try

1. Start on Video Games and switch between all three concepts.
2. Enter WHITESPACE → Design Notes → An Iteration to test four levels below Home.
3. Move through Overview, Approach, and Reflection on the deepest page.
4. Return through the ancestor trail or Parent control.
5. Open Contents and jump directly to Strike Arena: Wasteland, Board Games, or another page.
6. Try About Me and the résumé shortcut from any location.

Folded World uses hinged rotation and scale. Cabinet uses scale and depth. Atlas uses diagonal travel between terraces. Navigation is click/tap based, with native keyboard buttons and reduced-motion support. Optional host design controls adjust motion, duration, and the terracotta accent.

## Deliberate prototype limits

- The page tree is sample data based on the real folder structure. Design Notes and An Iteration are explicitly labeled demo pages added only to demonstrate deeper recursion.
- Copy and imagery are illustrative, including generated still text. They do not describe verified project features or accomplishments.
- Reading sections demonstrate navigation; they are not parsed from Markdown.
- The résumé shortcut demonstrates its destination; it does not download a PDF.
- Navigation state is local to the comparison. Production URL routing, browser Back integration, and a complete Markdown renderer remain future implementation work.
- The stills explore atmosphere and materials; the wireframes demonstrate mechanics with simplified geometry. They are not pixel-matched implementations of the stills.
- Palette values in the prototype are exploratory, not an approved final palette.

## Verification

`check.cjs` is a browser smoke-check script for recursive navigation, direct page access, responsive bounds, and reduced motion. It uses the bundled Playwright installation by default; set `PLAYWRIGHT_MODULE` to another installed module path if needed. Browser launch could not complete in this environment, so its visual and interaction checks are not claimed as passed. The source receives a separate JavaScript syntax check.

## Regenerating the standalone preview

Use the visualization skill's `scripts/render.py` on `portfolio-worlds.fragment.html`, with `index.html` as the destination and `--force` to update this generated file. The original in-conversation fragment is also stored in this task's visualization directory.
