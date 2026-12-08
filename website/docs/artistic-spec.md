# Current design constraints

Winding Atlas is the selected direction, implemented with the procedural Canvas baseline. This document preserves design requirements; implementation and passing functional checks do not establish user acceptance. See [manual review and pending checks](homepage-manual-validation.md).

## Access, composition and reading

Recruiters must reach relevant work and résumés promptly. Preserve Fast Travel, ancestor navigation, section deep links, full geographic overview and immediate Skip. Exploration is optional; do not require steering, tutorials or precise movement. Keyboard focus and reduced motion must retain orientation and direct access.

Keep organic, asymmetric landmasses, varied scale and purposeful open water, with calm aligned reading and controls. Generic recursive pages and H2 stops retain distinct geography. Random connected mainland/islets and independently varying coastlines supersede repeated named silhouettes, rings/chains and diagram-like arrangements. The world persists during navigation/history and refreshes on document load. No page-name framing exceptions; use measured local extents and the typical-page zoom cap rather than the rejected largest-group global scale.

The desktop reading bank has an opaque water-blue core with a feathered boundary, following the article's world position/scale/fade. Geography must not bleed through readable text, and the backing must not intercept destination clicks. Marker placement uses rendered label dimensions, stable widths, geographic leaders and a quiet-water gutter (currently 64px) around reading space. Keep full control labels and a single desktop header row using compact spacing/typography or responsive layout. A permanent second row and clipped/equal-width labels were rejected.

Mobile places the map above normal document reading, with usable targets, a compact Menu and horizontally scrollable header path. Preserve orientation and comfortable reading at any nesting depth. [Responsive behavior](mobile-responsive-implementation.md) records physical-device limits.

## Palette and visual vocabulary

Warm walnut/umber framing, tobacco surfaces, ivory text, restrained terracotta and sparse brass remain the palette roles. The implemented Canvas direction adds dark blue water and narrow shoreline strokes. Typography uses the existing serif page path and legible body styles; contrast must remain readable across actual states and images. Golden-ratio/fractal ideas and faint textures are optional composition tools, not mandatory formulas.

Retain the implemented rectangular control layout and existing boat, semaphore and reading-depth details. Static seeded cottages/sailboats support the geography without a continuous ambient render loop. Art-zoo options are historical studies: the earlier Tidepool/island-button treatment was subsequently superseded by restored rectangular controls. Lead-line markings indicate reading progress, not measured sea depth. Extending Chartmaker, Sailcloth, Treasure trail or other exploratory vocabulary is not an automatic backlog task. 

## Motion and links

Keep camera travel coherent with visible routes and reading panels. Preserve adjacent-route geometry, bounded distant tracking, interruption, exact final framing, speed changes and Skip. Hover, dropdown, Menu, Settings and Skip run on short independent clocks; only registered navigation-text animations synchronize to travel. Avoid unsolicited entry focus while retaining meaningful focus for explicit navigation and headings. Numerical smoothness is separate from subjective comfort.

Portfolio cross-page hyperlinks use the existing vector boat at rest and hover/focus. External, mail, telephone and attachment links request isolated new tabs with the box-arrow symbol. The later same-page-heading decision supersedes the original all-other-links rule: headings navigate the current view. Browser/OS mail or PDF handlers can control the eventual result. Camera Controls/Got it was removed; do not add another unsolicited help overlay. Settings keeps outside click, Escape and the two-second mouse-departure timer, with re-entry cancellation and keyboard/touch handling.

## Authored copy and rejected alternatives

Use educator and AI-Forward accurately; do not invent a formal teaching role. Keep economical concrete prose, no visitor-facing em dashes, and newly authored nautical phrasing limited to the greeting. Explain actual features, with truthful AI coding-agent and code-rendered procedural-art attribution. Keep the article initially Draft. [Authoring rules](markdown-authoring.md) carry these requirements and screenshot/image semantics.

Folded World and Cabinet of Worlds are unselected. Original Winding Atlas preserves access and motion principles; its old implementation proposal is superseded. The opaque full-content/grid/bounce iteration, high-detail asset/WebGL/sunlight/settlement simulation and animated traversal studies were rejected as product baselines. Manual map panning, Cancel, moving-player Skip, older Parent controls and popup guidance are historical. 

Accessibility/browser follow-ups from the art studies remain unverified for their own scopes, including actual scrollbar browser behavior, high-contrast/touch/fallback review where applicable. They do not imply that abandoned styling should be implemented. See the validation table before claiming visual approval.
