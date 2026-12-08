# Writing atlas pages

Repository Markdown is the source for local authoring and new imports. Hosted editor saves belong to the host's saved snapshot and must be merged back before importing repository content. Edit each page's `content.md` for its full text, including Home's illustrated guide. Some pages still contain replaceable template copy; inspect each page rather than treating all copy as placeholders. Guide content does not depend on a specific page name or heading.

The local authoring preview at `http://127.0.0.1:4186/` reads these files on every refresh. Saving `website/content/content.md` and refreshing updates Home without rebuilding or uploading. The deployed WordPress plugin uses saved snapshots; update them through its Markdown editor or a complete content-folder import. The local snapshot view is available separately at `http://127.0.0.1:4186/?atlas_content=uploaded`.

Draft sections remain in their source files but are hidden from the public view. The AI article is Draft by instruction. For the local authenticated Draft preview, log in at `/test-login`, then open `/?atlas_preview=1#/?section=how-i-built-this-website`. Source editing does not publish a Draft.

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

## Responsive content within a section

Home's complete guide is directly under `## Map Guide` in `content.md`. Its two versions use these generic Markdown comment markers, which work on any page or section:

```md
<!-- atlas:desktop -->

### Item heading

![Feature screenshot](Assets/feature-desktop.png)

One or two sentences for the visible controls.

<!-- atlas:end -->

<!-- atlas:mobile -->

### Item heading

![Feature screenshot](Assets/feature-mobile.png)

One or two sentences for the visible controls.

<!-- atlas:end -->
```

Content outside these blocks appears in both layouts. Keep `#` and `##` headings outside the blocks so the page and section remain the same destination while resizing. Each displayed document keeps its own alternating image sequence across sections. The markers are authoring instructions and do not appear to visitors. No page title or heading text selects replacement content from another file.

## Independent landmasses

Readers can visit landmasses in any order. Each H2 stop must stand on its own, including enough project and role context to understand its topic without reading the arrival or another stop. Use descriptive topic headings and complete points. Avoid cross-stop sequencing such as "we then," "as discussed above," or "finally." Chronology inside one stop is fine. Repeat essential context briefly when needed; links to other stops are optional further reading, never prerequisites. Verify by reading every stop in isolation and in shuffled order.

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

Same-page heading links, such as `[Map Guide](#map-guide)`, navigate in the current view. `[[Map Guide]]` would mean a child page folder named `Map Guide`, not a section. Cross-page links show the boat; external, mail, telephone, and attachment links request a new tab with the box-arrow symbol.

Renaming a folder changes its page URL. Renaming a heading changes its anchor. Update links accordingly; redirects are not generated. Prefer simple heading text when it will be linked externally.

## Images and downloads

Images alternate left/right in source order, with text wrapping alongside them. The first side is random on load and stays stable while revisiting sections. To center an image horizontally in its own block, with no text to either side, add the Markdown title flag:

```md
![Useful alternative text](Assets/screenshot.png "atlas:center")
```

Centered images do not consume a turn in the left/right sequence. Put the image in its own paragraph. The flag works on any page in local builds and the WordPress plugin.

## Draft sections and the WordPress editor

In **Portfolio Content**, select a page, edit **Page Markdown**, and choose **Save Markdown**. **Add child page** creates a page beneath the selected page. Save or revert edits before choosing another page. The optional brief is the text shown beside references to that page. Folder import remains available for adding assets or replacing a complete content snapshot.

Keep status in the section heading: `## Section title {draft}` hides that section from public visitors while keeping its text in the editor and authenticated preview. Remove `{draft}` to publish it. Plain headings are published. Status is not stored in a separate visibility control. Updating from the previous plugin carries its draft choices into the Markdown once.

Home's Map Guide is authored directly in `website/content/content.md`. Responsive blocks use `<!-- atlas:desktop -->` or `<!-- atlas:mobile -->`, ending with `<!-- atlas:end -->`. Each contains a centered, numbered screenshot, matching numbered instructions, and ordinary images of Skip and the link symbols. The pictures have no interactive controls. Capture tooling lives in `website/publishing/capture-homepage-guide.mjs`; numbered labels are added only during capture and are not part of the website UI.

The local PHP preview reads `website/content/` on refresh. WordPress serves its saved content snapshot; editing a local file does not change a hosted installation. Use the plugin editor or import the updated content folder there.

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

Refresh restores the destination. Back/Forward animate travel to visited destinations, respecting Camera Motion and reduced-motion preferences. Whole Atlas also has a URL (`view=atlas`) retaining its return destination. Invalid destinations show a notice and Home. Modified clicks on authored page links can open a new tab.

## Snapshot ownership and complete imports

The local PHP default view reads repository files; local editor saves change the uploaded snapshot, visible at `/?atlas_content=uploaded` (use `&atlas_preview=1` for an authenticated Draft snapshot preview). Hosted editor saves change only that host. Neither kind of editor save updates repository Markdown. Before an import, retrieve/reconcile hosted Markdown and assets into the complete local content folder. Import replaces the entire snapshot, including files/pages absent from the selected folder; a partial folder can remove unrelated content. Plugin replacement preserves an existing uploaded snapshot. Keep backups and review the intended changes before replacing it.

## Lasting writing and evidence rules

See [Andy's writing style](writing-style.md) for conversational prose, narrative techniques, tone, and the collaborative drafting process across portfolio copy, emails, and cover letters. ADSR is one optional technique, not a mandatory structure for all writing. The rules below retain their website-specific scope.

Use **educator**, **AI-Forward**, economical concrete prose, and no visitor-facing em dashes. Limit newly authored nautical language to the greeting. Explain actual features; avoid filler such as “all in one place,” absent-feature instructions, unsupported statistics or invented accomplishments. Credit AI coding agents for implementing the site under Andy’s direction and code for rendering the procedural landscape; keep **How I Built This Website** initially `{draft}`. Do not imply Andy wrote the code himself or that AI was absent from the artwork’s creation.

Feature illustrations must be real screenshots of the relevant implementation, captured after UI changes and stored as ordinary canonical content assets with descriptive alt text. Generated concept artwork is not project evidence. Home currently has three images per responsive guide (one centered numbered screenshot, one Skip image and one symbol image), six referenced assets total. These are static pictures. The numbered-guide decision supersedes the earlier six/five item crops and interactive examples. Keep guide copy concise and specific to the visible controls, without exercises or generic browser/form instructions.

## Build, diagnostics, and checks

```powershell
node website/prototypes/build-atlas-procedural.mjs
node website/prototypes/preview-atlas-procedural.mjs
```

The preview watches content, rebuilds, and reloads browsers while retaining their URL. The build report is `website/prototypes/atlas-procedural-build-report.json`. Missing pages, headings, child references, assets, and unsupported links produce warnings with source filenames and line numbers; they do not silently become working destinations. Preview warnings also print in the terminal. Fix warnings before publishing. Each document load generates a new world using a fresh browser-generated random seed. Geography stays fixed while navigating within that document, including Back/Forward. Reloading reshuffles geography while preserving the linked page/heading destination. The same seed and content remain reproducible internally. No placement cache is used.

Use [the publishing workflow](../publishing/README.md) to choose checks, working directories and evidence locations. Some publishing assertions are stale; suites can replace harness snapshots or overwrite reports/screenshots. Preserve evidence and isolate state before running them. [manual review and pending checks](homepage-manual-validation.md) separates recorded results from fresh verification. No runtime suite was run during this documentation cleanup.
