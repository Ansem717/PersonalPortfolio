# Winding Atlas — continuous camera study

**Status: preferred baseline for continuation.** After rejecting the subsequent full-content iteration, the user requested a return to this archipelago and its Full Atlas view, with content placed in nearby water. See [SESSION-HANDOFF.md](../docs/SESSION-HANDOFF.md) for authoritative corrections and remaining work.

This revision explores the user's preferred direction: geographically varied pages connected by real camera travel, instead of replacing labels on a repeated layout.

## Open and explore

Open `atlas-camera.html` locally. The editable source is `atlas-camera.fragment.html`; the in-conversation version is in this task's visualization directory.

- Select a named formation or its matching destination button to travel along the connecting path.
- Try each of the five pages from Video Games. Each has a distinct terrain composition.
- WHITESPACE → Design Notes demonstrates a deeper page with another unique landscape.
- Sample content stops move the camera closer to a local formation. Back returns to the area's full spread, then to its parent.
- Whole atlas reveals the connected world. Selecting a region follows the route through the hierarchy.
- Arrive now skips an active trip. Camera motion can be disabled; reduced-motion preferences are honored.

## Geographic compositions

| Area | Composition |
| --- | --- |
| Video Games | Scattered archipelago with five outgoing routes |
| WHITESPACE | Crescent shelves surrounding a basin |
| Strike Arena: Wasteland | Two ridges separated by a canyon |
| The Maddening Mercy | Spiral terraces with an offset summit |
| Shellturr | Diagonal stepping stones of varied scale |
| PCGDungeon | Angular fractured tableland |
| Design Notes | Quarry cuts surrounding an isolated ledge |

These are prototype geography choices, not claims about the works themselves. Sample section names and Design Notes are demonstration content.

## How the study works

All regions occupy stable coordinates in one continuous world. Their broad arrangements are deliberately composed; seeded variation produces repeatable polygon outlines, small outcrops, and terrain along connecting corridors. Revisiting an area preserves its geography.

The camera follows distance-sampled curved paths, easing at departure and arrival. It pulls back slightly during travel and settles into the destination. Returning follows the same route in reverse. The landscape is drawn as simple layered shapes without external artistic assets or dependencies.

This remains a navigation prototype. It does not parse Markdown, implement production routes or browser history, or render finished page content. Local stops demonstrate spatial reading positions, not a finalized reading experience.

## Verification

`atlas-check.cjs` passed using the installed versioned Edge executable and bundled Playwright. Checks cover changing start/mid-travel/arrival frames, nested navigation, local stops and return, overview routing, skipping, and reduced motion. The five game areas were checked at widths of 1024, 600, 390, and 320 pixels with no overlapping marker controls or horizontal overflow. No browser JavaScript errors were reported. Screenshots and the check report are under `checks/atlas/`.

The previous study's failed browser launch used the unversioned Edge launcher; the installed versioned executable works for these checks.
