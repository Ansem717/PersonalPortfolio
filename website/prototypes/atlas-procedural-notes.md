# Current procedural implementation notes

Source review: October 10, 2026. [Architecture](../docs/technical-spec.md) is the current source map, [design](../docs/artistic-spec.md) the constraints and [manual review and pending checks](../docs/homepage-manual-validation.md) the evidence scope.

The Canvas procedural implementation is canonical. Template/CSS/runtime/layout/loader feed the standalone builder and plugin builder. Repository Markdown supplies prose, briefs, guides and ordinary images; template markup supplies navigation controls and interface structure. Home's numbered guide has three static images per viewport variant, with generic centered-image support. It is not generated from a named page/heading rule.

The header path replaces the separate title/breadcrumb row; Parent toolbar controls and Camera Controls/Got it are removed. Ancestors navigate; the current page returns from a section. Back, About Me, Contact Me, View Whole Atlas/Return to area, Fast Travel, Settings and standalone Skip remain. Settings handles outside click, Escape and mouse-departure dismissal. The latest guide/editor/same-page-link decisions supersede corresponding older notes below.

Local framing measures actual terrain with the typical-page zoom cap. Connected mainland/islets and varied coastlines persist within a loaded world, with fresh geography on reload. Route labels use measured stable widths and a quiet-water reading gutter. Desktop reading/backing anchors remain continuous; adjacent-route geometry is preserved while distant tracking is bounded. Mobile has a map above normal document reading and branch overview. Functional evidence does not settle design acceptance or subjective motion comfort.

For commands, dependencies, mutation footprints and evidence outputs, use [publishing](../publishing/README.md). Port 4175 compiles standalone content and watches it; port 4186 has distinct repository-source and uploaded-snapshot views. Hosted content is a separate saved snapshot. No server was launched or build run by the documentation cleanup.
