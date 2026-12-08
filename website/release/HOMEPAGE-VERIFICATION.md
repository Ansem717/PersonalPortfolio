# Homepage revision verification

October 7, 2026. The homepage revision is implemented and the focused local checks passed. Andy's review and subjective motion-comfort assessment are pending.

Review URL: [http://127.0.0.1:4186/](http://127.0.0.1:4186/). The local PHP authoring preview is running and reads `website/content/` directly on refresh. The uploaded-snapshot integration view remains separately available at `?atlas_content=uploaded`. Restart/stop commands and eight unchecked review items are in [homepage-manual-validation.md](../docs/homepage-manual-validation.md).

Implemented in canonical sources:

- Correct educator greeting, economical Home copy, and both complete guide versions directly in Home’s `content.md`, with eleven genuine screenshot assets. Generic `<!-- atlas:desktop -->`, `<!-- atlas:mobile -->` and `<!-- atlas:end -->` authoring markers select the matching content. There is no Home/guide-heading substitution from separate files. Breakpoint changes retain the guide section address.
- General Markdown image indexing across H2 sections, with one random first side per document and stable alternating sides for the loaded document. Guide variants and briefs have independent sequences.
- Persistent portfolio-link boats using the existing vector silhouette, hover/focus movement, and reduced-motion support. Every other rendered link requests an isolated new tab with the box-arrow symbol, including attachments and mail links. Same-page heading links navigate in the current view.
- Complete removal of the Camera Controls popup and its storage/dismissal behavior, while preserving standalone Skip. Settings closes on outside click or a two-second mouse departure; re-entry cancels, keyboard/touch remain usable, and layout changes clear timers.
- Continuous desktop panel positioning: its world anchor is derived from the same final framing that determines its idle screen position. Departures no longer switch between mismatched anchors.
- Camera tracking for multi-edge routes uses exact continuous integration over a compact route window, bounded to 120 world units. The displayed route and player remain on the original generated route. Adjacent routes bypass smoothing completely, and arrival framing is exact.
- Responsive measurements refresh before route-label placement; the mobile atlas button displays its complete label.

Fresh verification:

- `node website/prototypes/atlas-markdown-check.mjs`: passed, including image indices across section boundaries and page/section/mail/telephone/asset link classification.
- `node website/prototypes/atlas-route-regression-check.mjs`: passed for nine previously problematic seeds, preserving routes around other page groups.
- `node website/publishing/check-homepage-revision.mjs`: passed against real PHP with WordPress API stand-ins. It exercises normal content updates without resetting visibility/contact settings; public Draft filtering and source protection; both guides at 320, 390, 844, 901 and 1440 pixels; image loading/alternation/stability; Settings timers, outside click, Escape and touch; real link clicks with motion on/off; every published hyperlink; distant travel, redirection, speed changes, Skip, exact framing, history and reduced motion. No page errors.
- `node website/publishing/check-plugin-package.mjs`: passed for all 87 bundled file hashes, protected Markdown, guide assets and test-tool exclusion.
- `node website/publishing/check-local-authoring.mjs`: passed. It checks responsive content on an arbitrarily renamed non-Home page, a same-tab guide click, a real source edit appearing after refreshing localhost without building/uploading, mobile/desktop selection, separate uploaded snapshots, protected source URLs, and authenticated access to the Draft AI article. Temporary verification edits were restored.
- Canonical builds: 23 pages, 67 stops, 66 routes, no content warnings. Standalone and plugin sources agree. Legacy static/theme release copies were regenerated through their builder so exported Home copy also says educator.
- Visual inspection of the rendered desktop guide, mobile guide, and feature crops confirmed readable screenshots and alternating placement. Browser screenshots and numerical evidence are in [homepage-revision-checks/report.json](homepage-revision-checks/report.json).

The measured 4-edge example retained the adjacent path and final framing exactly. Its camera tracking remained bounded, and all intermediate join checks passed. These numerical checks are regression evidence, not proof of subjective motion comfort.

The rebuilt installable artifact is [winding-atlas-content-plugin.zip](winding-atlas-content-plugin.zip); [plugin-manifest.json](plugin-manifest.json) records its SHA-256 and bundled hashes. Updating the plugin retains uploaded revisions and visibility configuration; updating content still uses the normal content upload workflow.

Same-page heading hyperlinks, including Explore the Atlas, navigate the current atlas view. Cross-page portfolio hyperlinks show the boat. External links and attachments request isolated new tabs with the box-arrow symbol. Browser settings/server headers can invoke a PDF viewer or file download, and mail links may invoke an OS mail handler.

Local editing: save `website/content/content.md` and refresh `http://127.0.0.1:4186/`. No rebuild or upload is needed for text changes in this local source preview. Hosted WordPress still requires the normal content upload. To see the Draft AI article locally, log in at `/test-login`, then open `/?atlas_preview=1#/?section=how-i-built-this-website`.

**Hosted WordPress validation: not performed by Andy, still pending.** No hosted deployment, real inbox-delivery test, or Andy approval is claimed. The AI article remains Draft, titled How I Built This Website, with AI coding-agent attribution, procedural artwork attribution and AI-Forward wording intact. Older broad verification artifacts describe prior local versions and are not evidence for this revision.
