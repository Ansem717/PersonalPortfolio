# Current responsive behavior and historical records

Source inspection on October 10, 2026. Fresh phone/browser verification was not performed in this documentation pass. [manual review and pending checks](homepage-manual-validation.md) separates pending review from dated measurements.

## Current behavior

- Narrow viewports up to 900 CSS pixels, and short touch viewports up to 1100px wide/600px tall, place the map above naturally scrolling content. Desktop retains simultaneous map/reading banks with internal article scrolling.
- The header identity includes one page-path h1. Ancestors navigate; the current page returns from a section to arrival. Long mobile paths scroll horizontally. Parent toolbar controls and separate menu breadcrumbs are removed. Menu exposes Back, About Me, Contact Me, View Whole Atlas, Fast Travel and Settings.
- Map height uses stable viewport sizing with room for measured labels. Targets have usable minimum sizes; collision placement and row fallback retain local destinations with leaders. Terrain is confined to the separate map region on mobile.
- The initial reading fade clears over scrolling. Scroll to read and Back to map connect map and writing; reduced motion disables smooth scrolling. H2 stops and outgoing page destinations remain accessible directly, without an arrival-only detour.
- Mobile Full Atlas exposes branches and their immediate children. All branches restores the root view; Return to area preserves the prior destination. Branch travel uses camera motion, speed and Skip.
- Page/section travel returns to the map; history restores reading position and lower-heading links target their containing stop. Guide variants share the same section address through resize/rotation.
- Navigation text uses registered travel timing while Menu, dropdown, hover, Settings and Skip retain independent short clocks. The Camera Controls popup is removed. Settings includes outside click/Escape and a two-second mouse departure timer with re-entry cancellation.

## Sources and previews

See [the architecture source map](technical-spec.md) and [publishing commands](../publishing/README.md). The standalone watcher compiles content for port 4175; the PHP default view reads repository content on refresh at port 4186, while editor saves require its uploaded-snapshot URL. Addresses are launch targets, not assertions of running services.

Physical iOS/Android, browser chrome, safe areas, real text enlargement and other-resolution review remain pending. CSS support and emulated measurements do not establish device acceptance.
