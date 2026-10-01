# Writing atlas pages

The content tree is the source of truth. Every `content.md` and `brief.md` currently contains replaceable template copy. Page names, digest names, paragraph wording, and project descriptions do not trigger special behavior.

## Files and discovery

- A folder containing `content.md` is a page. Nest folders as deeply as needed.
- The root must contain `content.md`. `Assets/` is excluded from page discovery; `site.md` is metadata, not a page.
- Containers without `content.md` are traversed. Their pages attach to the nearest ancestor page in the atlas.
- Put an optional `brief.md` alongside `content.md`. Without it, the first ordinary paragraph supplies the brief.
- Use `brief.md` for one or two short paragraphs, with inline emphasis or ordinary links. Keep headings, child expansions, and large media in `content.md`.
- The root uses the reserved identity `home`; do not name a direct child folder `home`.

## Page title and stops

The first top-level `# Heading` supplies the display title and is shown at arrival. Without one, the folder name supplies the title. Folder names remain the identity used by links, so a folder named `Strike Arena Wasteland` can display `Strike Arena: Wasteland`.

Opening content belongs to arrival. Each top-level `## Heading` starts another stop on the same page. `###` through `######` remain in the surrounding stop. Headings inside blockquotes, lists, or fenced code do not create stops. Use one H1 per page.

```md
# Display title

Opening introduction with **emphasis**.

## Example

Content at the Example stop.

### Supporting detail

More detail at that same stop.
```

Paragraphs, lists, blockquotes, tables, fenced code, emphasis, and images use ordinary Markdown. Raw HTML is displayed literally, not executed. Code examples stay literal.

## Child brief expansions

Put an immediate child folder's exact name in double brackets, preferably as its own paragraph:

```md
[[Child Folder]]
```

This renders the child's display title as a link followed by its brief. Only authored expansions appear in the body, in authored order. The atlas and page chooser still discover all real pages, including children not referenced in the body. A display title is not an alias for a folder name. Double brackets do not refer to images or distant pages.

## Links to pages and headings

Ordinary Markdown links navigate without expanding a brief. Relative paths start in the author's page folder; paths beginning `/` start at `website/content`. Both a page folder and its `content.md` are accepted. Use angle brackets around destinations containing spaces.

```md
[Child](<Child Folder/content.md>)
[Parent](../content.md)
[Another branch](</Video Games/WHITESPACE/content.md>)
[Section elsewhere](</Video Games/WHITESPACE/content.md#example>)
[Section on this page](#example)
[Smaller heading on this page](#supporting-detail)
```

Heading anchors lowercase the heading, remove punctuation, and join whitespace with hyphens. Repeated anchors receive `-2`, `-3`, etc., in document order. Non-Latin letters and digits are retained. A lower-level heading link opens its containing stop and scrolls to that heading.

Renaming a folder changes its page URL. Renaming a heading changes its anchor. Update links accordingly; redirects are not generated. Prefer simple heading text when it will be linked externally.

## Images and downloads

```md
![Useful alternative text](Assets/cover.svg)
[Download a PDF](Assets/document.pdf)
[Shared résumé](../Assets/1Page_AndyMalik_Producer_Summer2026.pdf)
[External site](https://example.com)
[Contact](mailto:me@andymalik.com)
```

Local asset paths must be explicit and stay inside the content root. Supported packed assets: SVG, PNG, JPEG, WebP, GIF, PDF. Downloads appear where authored; there is no automatic résumé bar. Images should use local assets. External HTTP(S) links open a new tab; email and telephone links use their usual handlers.

## Digest templates

About Me references five ordinary child pages: Producer Digest, Game Developer Digest, Full Stack Developer Digest, Game Designer Digest, and Educator Digest. Each links to its matching existing résumé. Their cross-page examples are syntax demonstrations, not curated evidence or claims. Replace their prose and destinations in the later content pass. No special digest renderer, role filter, or homepage role menu exists.

## Browser addresses

Share the address bar URL after navigating. Fragment routing works with the local static server and standalone HTML, without host rewrite rules:

```text
http://127.0.0.1:4175/atlas-procedural.html#/About%20Me/Producer%20Digest
http://127.0.0.1:4175/atlas-procedural.html#/Video%20Games/WHITESPACE?section=example
```

Refresh restores the destination. Back/Forward restore visited destinations immediately. Whole Atlas also has a URL (`view=atlas`) retaining its return destination. Invalid destinations show a notice and Home. Modified clicks on authored page links can open a new tab.

## Build, diagnostics, and checks

```powershell
node website/prototypes/build-atlas-procedural.mjs
node website/prototypes/preview-atlas-procedural.mjs
```

The preview watches content, rebuilds, and reloads browsers while retaining their URL. The build report is `website/prototypes/atlas-procedural-build-report.json`. Missing pages, headings, child references, assets, and unsupported links produce warnings with source filenames and line numbers; they do not silently become working destinations. Preview warnings also print in the terminal. Fix warnings before publishing. Each document load generates a new world using a fresh browser-generated random seed. Geography stays fixed while navigating within that document, including Back/Forward. Reloading reshuffles geography while preserving the linked page/heading destination. The same seed and content remain reproducible internally. No placement cache is used.

```powershell
node website/prototypes/atlas-markdown-check.mjs
node website/prototypes/atlas-procedural-layout-check.mjs
node website/prototypes/atlas-procedural-watch-check.mjs
node website/prototypes/atlas-procedural-check.cjs
node website/prototypes/atlas-publishing-check.cjs
node website/prototypes/atlas-scale-check.mjs
```

Browser checks use the existing bundled Playwright and installed Edge path; override `BROWSER_EXECUTABLE` if needed. These checks are development tools, not part of page authoring.
