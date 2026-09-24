# Winding Atlas — full-content iteration

**Status: rejected by the user.** Opaque content obscured the map, local transitions replaced real geographic travel, return navigation was confusing, and the full zoomed-out atlas was removed. This document records what was built, not what should be continued. See [SESSION-HANDOFF.md](../docs/SESSION-HANDOFF.md) for the corrected direction. Content-processing code may be reused selectively; the UX must restart from the earlier continuous-camera prototype.

Open `atlas-content.html` for the standalone prototype. The same experience is available inline in the conversation. The standalone version supports the five résumé PDF downloads; an embedding host may restrict downloads.

## Included

- All 17 pages discovered recursively under `website/content`, including Home, About Me, Board Games, Other Projects, and Video Games.
- All 45 reading stops: each page's opening and its second-level Markdown headings.
- Existing placeholder prose and available imagery, visible automatically on arrival. Repeated image files are deduplicated in the embedded payload.
- Child briefs expanded at valid references, plus paths to every real child folder even where placeholder links are stale or missing.
- All five PDF assets under About Me, as working downloads in the standalone version.

## Authoring model demonstrated

`content.md` defines a page; its opening appears immediately on entry. A `## Heading` creates a reading stop within that same page. Smaller headings stay in their surrounding section. `[[Child Folder]]` creates a linked child brief. A child is a separate page only when it is a real folder containing `content.md`.

Titles can contain punctuation. For this prototype, `atlas-content-titles.json` explicitly overrides stale placeholder headings. A new page without an override uses its Markdown H1. This is a preview adaptation, not a rule that folder names must become display titles.

The builder accepts the old `[[image.svg]]` syntax and resolves unique old child titles temporarily. Normal Markdown image syntax and current child folder names should be used going forward. Missing images/links and compatibility resolutions are listed in `atlas-content-build-report.json`; no nonexistent Contact page or synthetic Design Notes page is added. Old navigation instructions about trees and hovering arrows are hidden in the preview. Original content files are unchanged.

## Navigation and motion

The incoming path and its label are both clickable. They return to the prior page/section, following the previous movement in reverse. Ancestor links and the full directory remain available. The directory is an immediate shortcut rather than a long flight.

Normal travel lasts 1.1 seconds with constant zoom. Lateral travel is 27% of the available width, capped at 230 pixels; vertical displacement stays within 26 pixels with a shallow curve. Motion can be disabled, reduced-motion preferences are honored, and active travel can be skipped.

The earlier global camera tour is replaced by short transitions between local reading landscapes. Terrain has stable seeded contours and four asymmetric reading arrangements. Incoming geography blends into view during the bounded translation; this is a compact prototype transition rather than a fully collision-free global map simulation.

Long content uses ordinary document scrolling while the camera remains still. Returning restores the prior reading section and document scroll position in the standalone preview; the conversation host controls scrolling outside the embedded frame.

## Build and checks

Run `node build-atlas-content.mjs` from this directory, or pass its path from the repository root. It uses the bundled Marked parser; `MARKED_MODULE` can point to another installed `marked.esm.js`.

- `atlas-content.template.html`: editable layout, terrain, and navigation.
- `atlas-content.fragment.html`: generated self-contained conversation source, under 1 MB.
- `atlas-content.html`: generated standalone browser version, including compressed local images and PDFs.
- `atlas-content-check.cjs`: browser checks of all 17 pages and 45 stops, content and image arrival, animated camera frames, actual path clicks, résumé download, mobile overflow, and reduced motion.
- `checks/full-atlas/`: screenshots and verification report.

This is a content-and-navigation prototype, not a final style guide or production deployment. It does not change the original Markdown or choose a production framework.
