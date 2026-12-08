# Current atlas implementation

The current site is the procedural Canvas atlas. Canonical frontend sources are atlas-procedural.template.html, atlas-procedural.css, atlas-procedural.js, atlas-procedural-layout.mjs and atlas-content-loader.mjs. atlas-procedural.html is generated.

From the repository root:

~~~powershell
node website/prototypes/build-atlas-procedural.mjs
node website/prototypes/preview-atlas-procedural.mjs
~~~

The standalone watcher serves port 4175 and rebuilds after content changes. The PHP plugin harness on port 4186 has separate repository-source and uploaded-snapshot views; see [publishing](../publishing/README.md).

Read [architecture](../docs/technical-spec.md), [authoring](../docs/markdown-authoring.md), [procedural notes](atlas-procedural-notes.md), [manual review](../docs/homepage-manual-validation.md) and [the four development requests](../docs/TODO.md).

Abandoned camera/content/water/region/art/WebGL/traversal prototypes, their experiment tooling and screenshot directories, and generated concept stills have been removed. Current runtime checks and their remaining evidence stay beside the procedural sources. The contrast-samples page remains because the current preview serves it.
