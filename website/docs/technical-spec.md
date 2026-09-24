# Recursive Markdown Pages

Status: approved high-level direction; implementation details remain open.

## Purpose

Build a personal portfolio whose pages can be added and nested through Markdown and folders. Everything is a **page**: categories, individual works, biographies, and deeper supporting material all use the same model. Do not introduce a special project type or a fixed nesting depth.

## Content model

- `website/content/` is the root page and homepage.
- Each page folder contains `content.md` for its full Markdown content and `brief.md` for its preview.
- An optional `Assets/` folder contains local images, videos, PDFs, and other attachments.
- Child page folders repeat the same structure recursively. Asset and other non-page folders must not become pages.
- The folder name identifies a page within its parent. An explicit title in Markdown supplies its display title, allowing names such as **Strike Arena: Wasteland**. The exact title syntax is deferred.

Existing Markdown and asset examples are placeholders. Folder names and hierarchy inform the system; old copy, links, style guidance, and navigation instructions do not define requirements.

## References and rendering

- Ordinary Markdown supplies headings, prose, lists, images, and conventional links.
- `[[FOLDER NAME]]` references an immediate child of the current page. Resolve by folder name, not display title.
- A reference expands into the child's visible brief and a link labeled with its display title. Opening the link accesses the full child page.
- References appear in their authored order and position. Prefer references on their own lines because they expand into blocks.
- Code examples containing reference syntax remain literal.
- Ordinary Markdown links handle external destinations, downloads, and links elsewhere in the site; assets use relative paths.

## Publishing and navigation

- A build discovers the recursive page tree and produces a static website. Adding a page requires no hand-written route or component.
- Every page has a direct address derived from its full folder path. The same folder name may occur beneath different parents.
- Adding a child reference makes that page part of its parent's authored presentation.
- Provide ancestor navigation, Home, About Me, and easy résumé access through About Me. A compact page index supports direct access without mandatory exploration.
- Browser history and direct links work normally. Returning restores the visitor's place, including scroll position where applicable.
- Nested pages retain a comfortable reading area rather than becoming progressively narrower.
- Flag unresolved references, address conflicts, and missing briefs during authoring/build checks. A missing brief falls back to a title-only link.

## Relationship to the experience

The content model is shared by all three design candidates. The presentation must support a spatial, gamified experience rather than defaulting to a basic scrolling article. Exact Markdown-to-spatial-layout behavior is deferred until a concept is selected; no custom layout markup is required by this high-level specification.

## Deferred decisions

Framework, explicit-title syntax, address normalization, deployment, and detailed validation rules will be specified later. Verify recursive nesting, punctuation in titles, local references, missing briefs, direct links, and return navigation during implementation.
