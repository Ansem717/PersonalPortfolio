=== Winding Atlas Content ===
Requires at least: 6.5
Requires PHP: 7.4
Stable tag: 2.1.0
License: GPL-3.0-or-later

Upload the local content folder through Portfolio Content in the WordPress dashboard.
Text, images and downloads are read from that uploaded folder at page load. No Node,
rebuild or replacement plugin/theme ZIP is needed for content updates.

Install and activate the plugin. Preview the included portfolio, then use Show portfolio
on homepage when ready. Existing theme pages remain outside the front page. Restore
theme homepage disables the front-page override; deactivating this plugin also restores
the theme. Uploading a full folder replaces the content snapshot, including removals.
The previous snapshot can be restored through Portfolio Content.

Uploads require an administrator and are validated with nonce/capability checks.
Supported files: UTF-8 Markdown, PNG/JPEG/WebP/GIF, PDFs and passive SVG illustrations.
SVG uploads need PHP DOM/XML and disallow scripts, HTML, entities, processing instructions,
external references, inline styles and event handlers. Existing source illustrations pass.
Hidden files are skipped. Limit: 2,000 files / 100 MB per folder; 20 MB per asset,
2 MB per Markdown file, plus any lower upload limits imposed by the host.

Content snapshots live in the WordPress uploads folder, separately from plugin/theme
files. Markdown sources are PHP guarded; draft H2 sections are filtered by the server.
Snapshots are retained for rollback. Plugin updates do not replace uploaded content.
Public content is retrieved with a fresh REST request; visitors see updates on reload.
If the host caches the HTML homepage, clear it after toggling homepage mode.

Use a current desktop Chrome or Edge browser for folder selection. Native folder-picker
behavior and site-specific WordPress/plugin compatibility must be checked on the actual
site. Tested with a real PHP HTTP server and WordPress API stand-ins, not a complete
WordPress installation. Browser tests supplied a recursive FileList because the old
test browser's automation directory picker only returned top-level files.

The plugin includes the existing portfolio content as a starting snapshot. Section
Published/Draft controls retain settings across uploads. The initial website-building
article starts as Draft. Administrator preview includes drafts with authenticated REST
requests. Contact messages use wp_mail, bounded validation, spam protection and duplicate
prevention. Configure the recipient in Portfolio Content and verify actual inbox receipt.
PHP mbstring is required for Unicode section anchors. Markdown authoring semantics match the existing loader.
The standalone packed theme built earlier is unnecessary for this plugin workflow.
