# Creating a project page with ChatGPT / Codex

Drop the project folder or repository into the chat and paste the prompt below. Files can reveal implementation and visible behavior, but your contribution, intent, tradeoffs, and results need your account. A short interview fills that gap.

## Reusable prompt

Help turn this project into a page for my Winding Atlas portfolio. Read website/docs/markdown-authoring.md and inspect one existing project page for style and asset conventions. Inspect the supplied project and identify what you can substantiate. Ask me one concise batch of questions about missing context: what I owned, collaborators and attribution, the problem and audience, two consequential decisions, constraints or setbacks, and outcomes. Prefer specific questions based on the project to a generic questionnaire. Continue independent inspection while I answer.

Propose a set of independent project topics for the intended reader, grounded in files and my answers. Landmasses have no required reading order: every H2 stop must make sense when visited first, last, or alone. Give each stop enough local context to identify the project, my role where relevant, and the specific issue it addresses. Keep that context concise; repeat essential facts when needed rather than depending on another stop. Do not use transitions such as "we then," "as discussed above," or "finally" to imply an order between landmasses. Chronology within a single stop is fine. Cross-links may offer optional related detail, but must not supply context required to understand the current stop. Distinguish observed behavior from my reported contributions; do not infer authorship from the presence of code or invent metrics. Keep uncertain claims out of the draft and record outstanding questions separately.

If the project runs, use its documented setup and capture purposeful screenshots showing the work: an overview, a key interaction, and a useful detail only when each supports its landmass's topic. Ask for missing access or setup information when necessary. For projects that cannot run here, use supplied images or list exact shots I should capture. Do not substitute generated images for project evidence. Keep personal data and secrets out of screenshots.

Create content.md, brief.md, and an Assets folder in the appropriate website/content branch. Use one H1. Use H2 only for distinct atlas stops and H3 for supporting detail. Use the arrival introduction as a project overview. Distribute my role, decisions and reasoning, evidence, and outcomes or lessons across meaningful independent topics where supported. Each landmass should deliver a complete point, not one installment of a sequential case study. Do not rely on readers having read the arrival introduction. Prefer a few meaningful sections over a fixed exhaustive template. Add descriptive alt text, relative asset paths, and relevant project links. Update the parent child-brief list if appropriate. Preserve existing content and URLs unless a change is necessary.

Give me the finished local page to review, list the claims that need my confirmation, and run the content build to check links and assets. Read each stop in isolation and visit the stops in a shuffled order; remove unresolved references, missing context, and transitions that depend on another stop. Capture the page at desktop and mobile widths and inspect readability and layout. Package the complete content folder for upload if requested. Keep publishing as a separate action unless I explicitly authorize it.

## Useful context to supply

- Intended reader and what you want this project to demonstrate.
- Your role, dates, team size, collaborators, and boundaries of your contribution.
- The original problem, hardest constraint, and one or two decisions you are proud of.
- Evidence of outcomes: playtest notes, measured results, release links, or honest lessons.
- Any private material, credit requirements, or details to omit.

A few rough bullets or a voice transcript are enough. The first draft is an interview aid: correct its emphasis and attribution before polishing.

## Delivery and review

Review each landmass for truth, voice, credit, and whether it stands alone; review screenshots for whether they prove the point. The deliverable follows the existing content-folder format, so WordPress content updates do not require a plugin code rebuild. Upload the complete content folder through the plugin's existing workflow; a partial folder upload replaces the content snapshot and can remove other pages.
