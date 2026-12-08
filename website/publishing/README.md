# Build, preview and verification workflow

Run the commands below from **C:\Users\me\source\repos\PersonalPortfolio**, the repository root. Several checks resolve website/... against the working directory and fail or inspect the wrong files from website/publishing. See [architecture and source map](../docs/technical-spec.md) and [manual review and pending checks](../docs/homepage-manual-validation.md).

## Current builders

~~~powershell
node website/prototypes/build-atlas-procedural.mjs
node website/publishing/build-plugin.mjs
~~~

Use Node.js 20+ and available marked/jszip dependencies. Builders support ATLAS_NODE_MODULES pointing to an existing node_modules directory; the publishing package/lockfile records dependencies. If installation is separately authorized, npm ci runs from website/publishing. No dependency installation is part of this cleanup.

The standalone builder overwrites atlas-procedural.html and atlas-procedural-build-report.json. The plugin builder derives frontend assets from canonical procedural sources, replaces bundled initial-content with the complete repository content (Markdown becomes guarded .md.php), copies licenses, and overwrites the plugin ZIP/manifest. PHP/editor source lives in the plugin directory. Inspect and preserve that footprint before rebuilding. Content-only host updates use editor saves or complete folder imports, without Node or a new plugin ZIP.

The current retained package is [winding-atlas-content-plugin.zip](../release/winding-atlas-content-plugin.zip), identified as 3.1.3 by [its manifest](../release/plugin-manifest.json). The packaged readme's Stable tag 2.1.0 and separate visibility-control text are stale. Correcting source metadata and regenerating the package are deferred work unit B; migration markers 2.1.0/3.0.0 are distinct from release versions.

## Local previews

~~~powershell
node website/prototypes/preview-atlas-procedural.mjs
.\website\publishing\start-local.ps1
.\website\publishing\stop-local.ps1
~~~

The standalone watcher initially builds, serves [port 4175](http://127.0.0.1:4175/atlas-procedural.html), watches content recursively and reloads browsers. It writes generated HTML; rebuild/reload source-code changes explicitly.

The PHP helper launches/reuses loopback port 4186, creates ignored .test-runtime files/logs/PID as needed, and **enables the local portfolio homepage** through the harness. It needs the supplied PHP runtime (or -PhpPath), DOM/XML and mbstring. It does not install WordPress. The stop helper stops only the recorded PID; reusing an independently started harness may require its original owner to stop it.

| View | Meaning |
| --- | --- |
| [Default PHP homepage](http://127.0.0.1:4186/) | Repository website/content read on refresh |
| [Uploaded snapshot](http://127.0.0.1:4186/?atlas_content=uploaded) | Saved local content snapshot, matching production ownership |
| [Local administrator](http://127.0.0.1:4186/test-login) | Development login simulator; editor saves change the local snapshot |
| [Authenticated uploaded preview](http://127.0.0.1:4186/?atlas_content=uploaded&atlas_preview=1) | Snapshot including Draft sections after local login |
| [Mail capture](http://127.0.0.1:4186/test-mail) | Local captured mail, no real delivery |

?checks also selects uploaded content in the router. Source mode, simulator routes and mail/failure tooling are not shipped. Hosted WordPress serves its own saved content; merge hosted edits before a complete import. None of these URLs assert a running server.

## Check selection and state/evidence mutations

Commands use the root prefix, for example node website/publishing/check-editor-guide.mjs. **No executable suite was run during the documentation pass.** “Compatible” below means source/assertion scope appears aligned, not a fresh pass. Review state restoration, browser paths and hard-coded fixture counts before any future run.

| Script | Scope and current disposition | Mutation/output |
| --- | --- | --- |
| [check-editor-guide.mjs](check-editor-guide.mjs) | Current numbered guide/Markdown editor candidate: administrator/nonce, child/save/reload/draft, breadcrumbs, responsive guide; historical results available | Imports full content, creates/edits snapshot fixtures, restores recorded state; writes editor-guide-checks/results.json and six screenshots. It hardcodes a versioned Edge path and page counts; needs ATLAS_NODE_MODULES. Preserve evidence and isolate harness first. |
| [check-plugin-package.mjs](check-plugin-package.mjs) | Current package identity/guarded-content candidate; still requires eleven legacy guide PNGs as well as six current map-guide assets | Reads ZIP, manifest and static output; overwrites plugin-package-validation.json. Counts/hashes do not prove runtime or host behavior. |
| [check-homepage-revision.mjs](check-homepage-revision.mjs) | Stale six/five-image guide expectations; repair in A while retaining motion, panel, Settings, links and responsive coverage | Imports content; writes homepage-revision-checks/report.json/screenshots; do not assume snapshot restoration. |
| [check-local-authoring.mjs](check-local-authoring.mjs) | Stale prose/guide-anchor insertion expectations; repair in A with controlled fixtures and guaranteed restoration | Temporarily edits repository Home and fixture files; no durable result report of its own. |
| [check-homepage.mjs](check-homepage.mjs) | Calls removed visibility operation; repair in A for Markdown status | Resets harness, enables homepage, changes settings/mail/rate state; writes homepage-checks/report.json/screenshots. |
| [check-visibility.mjs](check-visibility.mjs) | Legacy migration coverage mixed with obsolete visibility settings; separate migration/current behavior in A | Resets harness, writes revisions/test-state, exercises migration; overwrites visibility-validation.json. |
| [check-plugin.mjs](check-plugin.mjs) | Broader historical import/rollback/contact baseline; not sufficient for current editor acceptance | Resets shared harness and creates test snapshots; writes plugin-validation.json. |
| [check-release.mjs](check-release.mjs) | Historical packed static/theme browser suite | Starts a temporary server, writes validation.json and release captures; does not install WordPress or validate PHP-rendered integration. |

Prototype fixture/layout/navigation suites are developer tools alongside their sources; preserved results live under prototypes/checks. Some fixtures build/watch generated outputs. Browser scripts use available Playwright plus their configured browser path; BROWSER_EXECUTABLE is supported by many scripts but **not** check-editor-guide.mjs. Do not assume a saved path is still installed.

[capture-homepage-guide.mjs](capture-homepage-guide.mjs) is asset-authoring tooling: it writes canonical guide PNGs and guide-capture-labels.json. [diagnose-live.mjs](diagnose-live.mjs) overwrites saved hosted HTML; [check-live.mjs](check-live.mjs) can save a diagnostic screenshot. They contact the host and are outside this documentation pass.

Future runs need a distinct directory, capture time, command, script/source/package hashes, harness/browser configuration, result and limits. Existing scripts often hardcode outputs and shared state: preserve old evidence, then repair/isolate output/state handling before executing them. Do not blindly run resetting suites against an existing review harness.

## Optional packed export tooling

The current installation uses [PLUGIN-INSTALL.md](../release/PLUGIN-INSTALL.md). Old theme/static ZIPs and their generated theme folder were removed. build-release.mjs remains available if a packed export is requested; regenerate its outputs before running check-release.mjs. The existing static/index.html is retained because check-plugin-package.mjs reads it. Stale executable-check repair and packaged metadata/regeneration remain separate work.
