# Current architecture contract

Reconciled with source on October 10, 2026; source inspection does not establish fresh behavioral or hosted validation. [manual review and pending checks](homepage-manual-validation.md) records the limits.

## Source map

| Canonical source | Responsibility |
| --- | --- |
| [content](../content/) | Recursive Markdown pages, briefs, local assets and metadata |
| [atlas-content-loader.mjs](../prototypes/atlas-content-loader.mjs) | Standalone discovery, Markdown compilation, diagnostics and referenced-asset packing |
| [atlas-procedural.template.html](../prototypes/atlas-procedural.template.html) | Shared shell and controls |
| [atlas-procedural.css](../prototypes/atlas-procedural.css) | Reading/map layout, responsive behavior and visual states |
| [atlas-procedural.js](../prototypes/atlas-procedural.js) | Canvas geography, travel, reading, history, links and controls |
| [atlas-procedural-layout.mjs](../prototypes/atlas-procedural-layout.mjs) | Generic seeded page/stop layout and connected routes |
| [build-atlas-procedural.mjs](../prototypes/build-atlas-procedural.mjs) | Derived standalone HTML and build report |
| [build-plugin.mjs](../publishing/build-plugin.mjs) | Derives plugin frontend assets, guarded initial content, ZIP and manifest |
| [plugin source](../wordpress-plugin/winding-atlas-content/) | PHP endpoints, imports, Markdown editor, source guarding, visibility and contact backend |

The plugin builder extracts/transforms frontend sources; editing generated plugin frontend files alone will be lost on rebuild. PHP/editor backend files are maintained in the plugin directory. Static/theme release alternatives are derived historical outputs, not the current content-update workflow.

## Generic content and addresses

Every folder with content.md is an ordinary page, with arbitrary nesting and no project/digest subtype or page-name layout exceptions. Asset folders are excluded; other containers are traversed and descendants attach to the nearest page ancestor. Folder paths identify pages; the first H1 supplies a display title, with the folder name as fallback. A missing brief uses the first ordinary non-child-reference paragraph, or an empty brief if none exists; it does not force a title-only fallback or necessarily issue a missing-brief warning.

Immediate-child references expand in their authored order and location. Complete atlas/page-chooser discovery remains independent of those body references. H2 sections form stops within a page; lower headings stay in the containing stop. Nested pages retain usable reading space. Detailed syntax, anchors, diagnostics, responsive blocks, image sequencing and Markdown draft status belong in [authoring](markdown-authoring.md).

Fragment URLs identify pages/headings without server directory rewrites. Preserve deep links, refresh, browser Back/Forward and reading-position restoration. Geography remains fixed during navigation/history within one loaded document and changes on reload; address identity survives geography changes. Section stops expose outgoing page destinations without an intermediate arrival click. Fast Travel, ancestor breadcrumbs, overview, About Me, Contact Me and Skip provide direct access. Parent toolbar controls and the same-page stop dropdown were removed; the current-page breadcrumb returns from a section to arrival.

## Runtime and publishing modes

The standalone build compiles Markdown and packs referenced supported assets into the generated HTML. It requires a rebuild for source changes outside the live content watcher. A browser creates its displayed world from a fresh random seed; deterministic build layout is validation/fallback data, not fixed visitor geography.

The live-content WordPress plugin obtains a server-filtered saved snapshot through REST and compiles it for the shared frontend. Editor saves and complete folder imports update that snapshot without rebuilding plugin code. The local PHP router additionally offers repository-source preview on refresh; that source mode and administrator/mail simulation routes are development tooling, absent from the shipped plugin. Local saves do not update hosted content. See [preview/build commands](../publishing/README.md) and [installation/recovery](../release/PLUGIN-INSTALL.md).

## Interaction, visibility and contact requirements

Desktop reading panels and their feathered backing remain continuous in world space at departure/arrival. Adjacent travel retains its generated path; distant camera tracking is bounded around the same route, with exact arrival framing. Skip, speed changes, redirection, history, keyboard focus and reduced motion remain supported. UI animation clocks are independent of travel. Motion comfort requires user review beyond numerical checks.

Keep the AI article initially Draft. Markdown H2 status supersedes separate Published/Draft controls; migration must carry prior choices once. Public responses, navigation and generated public output exclude draft prose, while authenticated preview includes it. Hidden-section URLs fall back to the containing page with an unavailable notice. Guard direct source access and prevent public caching of administrator previews. These are continuing requirements with hosted checks pending, even where locally implemented.

Contact remains accessible in the header/mobile navigation. Preserve metadata contact links, optional name/email, email when a reply is requested, required bounded message, spam protection, duplicate-submit prevention, accessible success/errors and retained input on failure. The backend uses wp_mail with a configured recipient. Local mail capture proves a harness response, not actual inbox delivery. Keep development failure controls outside production.

Implementation handoffs must preserve canonical sources, reproducible artifacts, focused checks, a review checklist and precise installation instructions, while reporting unavailable checks honestly. Package identity, local functional results, manual acceptance and hosted compatibility are separate claims.
