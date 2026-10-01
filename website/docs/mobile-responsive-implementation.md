# Mobile responsiveness — implementation for review

Only Mobile Responsiveness is in scope until the user gives “OKAY” to move on. The next phases are Content Pass and Publishing. No further rich art pass is planned.

## Behavior

- On narrow viewports (up to 900 CSS pixels), and short touch viewports up to 1100 pixels wide and 600 pixels tall, the page scrolls normally. The island map is vertically above the active reading content, including in landscape. Desktop keeps simultaneous map and reading banks.
- The header contains identity, the current page title, a parent shortcut, and Menu. Menu reveals breadcrumbs, history, parent, About Me, overview, page chooser and settings. Titles wrap, and mobile controls have at least 44px height.
- The map uses a stable viewport-relative height with a minimum usable height; it can grow if measured navigation labels require more room. Reading has no internal scrolling container. Terrain cannot extend behind the reading content because the canvas is confined to the separate map region.
- The initial reading preview fades toward black. The fade clears over the first 80px of document scrolling. Scroll to read can jump to the article; Back to map appears after scrolling and returns to the top. Scrolling manually works in both directions. Reduced motion disables smooth scrolling.
- Labels are measured with stable widths and placed without collisions. A measured-row fallback preserves every local destination if nearest-space placement cannot fit. Leader lines retain geographic anchors. Enlarged labels can expand the map rather than disappear.
- Mobile Full Atlas retains geographic overview and first exposes the root and its major branches. Selecting a branch pans and zooms to its immediate children. The branch's own label opens its page; nested branches can be explored. All branches returns to the full geographic view. Header navigation remains direct.
- Page/section navigation returns to the map before travel. Back/Forward restores document reading position. Explicit lower-heading links scroll to that heading. Each H2 remains a separate island/reading stop under the existing content contract.
- Camera travel and Skip remain. Only page-title text, breadcrumb text/position, page-chooser text, and Back/Parent text synchronize with travel. Dropdowns, hover, Skip and menu transitions use their own short durations. Text animates inside its original control to preserve typography and alignment.

## Sources and local preview

Runtime: `../prototypes/atlas-procedural.js`; styles: `../prototypes/atlas-procedural.css`; shell: `../prototypes/atlas-procedural.template.html`. Rebuild with `node website/prototypes/build-atlas-procedural.mjs` and serve with `node website/prototypes/preview-atlas-procedural.mjs` at http://127.0.0.1:4175. The server watches content; source changes require an explicit rebuild and browser reload.

## Verification

- Build: 22 pages, 66 stops, 65 routes, zero warnings.
- `atlas-mobile-responsive-check.cjs`: 81 local page views across nine portrait/landscape sizes and 27 generated worlds; no hidden labels, overlapping labels, clipped targets, or horizontal overflow in the samples. Also checks overview/branch labels, minimum target height, map above article, scrolling, fade clearing, return, menu navigation, section return, history, rotation, and enlarged text.
- `atlas-mobile-navigation-check.cjs`: all 66 stops without nested reading scroll, content navigation, reading-position restoration, explicit lower-heading links, menu/settings dismissal, switching between mobile and desktop, desktop label visibility, animated travel, immediate Skip visibility, no toolbar animation ghosts, interruption, and overview travel.
- Existing header navigation, desktop header animation, and static-idle checks pass.
- Visually inspected representative 320px/390px portrait, short landscape, reading, branch overview, enlarged text, desktop, and animated travel screenshots. Images and the responsive measurement report are in `../prototypes/checks/mobile-responsive/`.

These are headless Chromium checks with touch/mobile emulation. Physical iOS/Android, actual browser chrome and safe-area behavior, and user design acceptance remain to be reviewed. Safe-area CSS and stable viewport sizing are implemented but are not claimed physically verified. The original mobile-layout-audit.md remains historical baseline evidence; mobile-layout-current-review.md records the preimplementation review.

## Follow-up feedback fixes

- Mobile branch selection and All branches return now pan and zoom through the existing camera travel system, including Skip, speed settings and reduced motion. Removed the extra Explore suffix.
- The mobile menu slides/fades over the map, with an inert closed state. Back is a left-arrow control. The parent up-arrow remains in the compact header; its duplicate inside the menu is removed. Breadcrumbs remain available.
- Desktop camera zoom fits the local page/section island group vertically with margins, removing the width-driven minimum zoom that cropped the islands. Geometry is preserved.
- The desktop header is a single row (about 61px tall), including identity, title, breadcrumbs and toolbar. Toolbar controls stay together; Back/Parent widths and the page chooser are bounded so longer destination names cannot push Settings down.
- Breadcrumbs interpolate their horizontal position as title width changes. Header text animations are explicitly registered; the camera no longer takes over every active browser animation. Outgoing text stays inside its styled container.
- Renamed the header shortcut to Resumes and removed the decorative map title.
- `atlas-feedback-check.cjs` passes: independent dropdown/Skip/hover timing, text-only travel synchronization, breadcrumb position interpolation, stable typography, toolbar row consistency at five desktop widths, animated mobile menu and branch travel. Actual rendered local terrain vertices fit vertically in 48 sampled desktop views across 12 generated worlds. Screenshots: `../prototypes/checks/responsive-feedback/`.
- Re-ran the 81-view mobile responsive check, all-66-stop mobile navigation check, header navigation/animation checks, and static-idle check successfully.

- Header correction: preserved outgoing title width during fades, aligned breadcrumb/title baselines within one pixel, and verified one-row height at 901, 1024, 1280, 1440 and 1920px widths, including interrupted travel. `atlas-header-compact-check.cjs` records this regression coverage.

- Full-label correction: desktop toolbar controls use intrinsic text widths rather than fixed/equal-width slots. Removed button-label clipping and ellipses, including the page chooser. Compact spacing and responsive typography preserve the single-row header. `atlas-header-labels-check.cjs` verifies every toolbar label across all 66 stops at 1280, 1440 and 1920px (198 views).
