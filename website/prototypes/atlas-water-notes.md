# Winding Atlas: full-screen iteration

Open `atlas-water.html` directly in a browser. Build with `node website/prototypes/build-atlas-water.mjs`. The original continuous-camera baseline remains unchanged; this sibling incorporates the user's subsequent feedback.

## Current behavior

- The application occupies `100dvh`. A compact header contains the persistent Andy Malik identity, smaller dynamic page title, clickable breadcrumbs, parent navigation, About Me / Résumés, whole-atlas control, grouped page selector, same-page stop selector, and Camera Motion toggle. The footer and outer document scrolling are removed.
- The canvas occupies all remaining height. Transparent content containers scroll internally, with independent scroll positions retained per page/heading. Desktop places content beside the island; narrow screens reserve water below a wider geographic view.
- Content containers have individual world anchors. Departing content remains visible and moves out of frame with the island during travel. On arrival, its opacity fades out and the destination fades in over 700ms at its own world anchor. There is no screen-fixed text swap or document scroll reset. Reduced motion removes the fade and travel.
- Path travel has constant zoom. Page anchors are 10% closer and local stop offsets are also 10% shorter. Travel is distance-based (2.2ms per world unit, minimum 4.5 seconds, maximum 22 seconds for cross-branch journeys). The explicit full-atlas command still changes framing. Arrive now skips travel.
- Header and map parent controls always navigate to the directory parent, including when the current content is a heading or the page was reached from an unrelated quick jump. The parent route passes through the page arrival stop when needed. The Stop selector provides return to the current page's arrival content independently of parent navigation.
- The map retains all 17 page folders and 45 arrival/H2 stops. Lower headings stay within their section. All branches remain geographically connected, and each page has a distinct stable anchor.

## Content fixtures

At the user's request, all page `content.md` and `brief.md` files now use varied-length lorem ipsum. Page identities, H2 structure, authored child-reference order, existing asset files, and résumé PDFs remain. Stale child aliases have been normalized to real folder names, nonexistent placeholder references removed, and legacy content image references converted to Markdown image syntax. Every one of the 17 page folders contains `Assets/`, `content.md`, and `brief.md`; empty asset folders have `.gitkeep` files. The metadata files are not treated as pages.

`seed-atlas-lorem.mjs` records the fixture-writing operation. It is not part of the normal build and should only be rerun when explicitly regenerating placeholder copy. The builder reports zero warnings for these fixtures. Production copy and final page-title conventions remain future work.

## Verification

Run `node website/prototypes/atlas-water-check.cjs`. It defaults to bundled Playwright and the versioned Edge executable; set `BROWSER_EXECUTABLE` to check another Chromium browser. A separate headless instance of the installed Opera GX executable was used with a temporary browser profile, without interacting with the user's browser session.

The check covers all pages/stops, required folder contents, images, an actual résumé PDF download, both parent controls after unrelated navigation, per-stop scroll retention, overview heading retention, world-anchored text remaining opaque during travel, arrival fades, constant zoom sampled through natural arrival, skip and reduced motion, and no outer scrolling at seven viewport sizes (1440×900 through 320×568). Screenshots named `fullscreen-*` and `report.json` in `checks/water-atlas/` belong to this iteration; older screenshots there are historical.

Visual inspection included desktop, narrow layouts, and the full overview. Pacing and composition remain available for user feedback; these checks establish behavior, not final design approval.
