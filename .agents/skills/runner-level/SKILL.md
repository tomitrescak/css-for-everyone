---
name: runner-level
description: Design, review, or revise playable Gem Runner levels, web-design Tutorial decks, and gameplay Objective decks. Use for starter and solution design, progressive hints, and Reveal.js presentation style. Do not use for boss battles, standalone quizzes, or narrated JSON decks.
---

# Gem Runner Level Authoring

Use the [Introduction case study and examples](references/introduction.md) as a style reference, not a template to copy literally. Use the activity-first lesson skill for course-level sequencing; a single runner challenge is not necessarily an entire lesson.

For a builder, replace the runner-specific physics and run checks below with the builder contract in `games/gem-runner.md`: teach a small coherent increment in the tutorial, then apply it to the festival project using starter and reference designs. Prefer meaningful runners, but choose the order and number of runners and builders for the topic rather than requiring a fixed pattern; put the quiz last, after the instruction and practice it assesses. Split larger topics into manageable increments. Verify actual reference and mask generation, starter and solution scores at each viewport, and nonvisual criteria such as structure, keyboard access and reflow independently; a screenshot score alone cannot prove the CSS mechanism or accessibility.

## Design from the run backward

1. Read the active campaign index, adjacent levels, [Gem Runner documentation](../../../games/gem-runner.md), schemas, and current runner behavior. Check the actual renderer and tile definitions instead of inheriting claims from old decks or examples.
2. Introduce a small coherent CSS idea or combine previously taught ideas in a meaningful challenge. Design a short, deterministic run where visible failures make the target outcomes useful. Check that winning demonstrates each assessed outcome, including by testing shortcuts that omit one. The learner changes the world, not the runner's controls. For introductory levels, use an uncluttered route and one broken part next to a working example.
3. Before writing a new level, follow the runner authoring approval process: research the CSS topic, propose the full tutorial, objective and hint sequence, playable layout, editable code, reference solution and budgets, and ask for approval and world placement.
4. On approval, author the registered level, starter HTML/CSS, referenced solution files, and localized Tutorial and Objective. Try the less elegant fix as well as the intended one if the hints teach a trade-off. Verify budgets with the whole-source counter. Do not equate reaching the portal with a perfect score.

Every `level.yaml` includes `learningObjectives`: a non-empty list of concise, observable learner outcomes. Keep these author-facing outcomes distinct from the player-facing mission in `objective.<locale>.md`; the Tutorial should teach them and the challenge should provide observable evidence of them.

## Give the two decks different jobs

**Tutorial** teaches CSS through web design. Use realistic pages and components such as navigation, article headings, product cards, and alerts. Show the relevant HTML, the matching CSS, and the rendered result. Let learners predict which elements match before revealing the answer. Keep game names, mechanics, controls, level markup, and runs out of the Tutorial. Teach the concept without giving away the challenge solution.

**Objective** sets a mission, not a lecture. Name what to change and what success looks like. Show the failing starter in a live run or ask the learner to press **Play** and observe it. Invite an independent attempt before the first hint. Reveal hints in order: **where to look → what differs → what to try → how to verify → how to simplify**, if simplification is a meaningful lesson. Refer to the exact visible controls and to the starter's real class names and code.

Use the Objective to connect the web examples to the learner's edits. Put all level-specific rules, restrictions, routes, gameplay previews, and solution hints here.

Use direct, friendly second-person language: “Press **Play**. Where does the runner fall?” Prefer concrete contrasts (“both panels are purple; only one has a solid border”) to generic encouragement. Distinguish CSS facts from game rules: in Introduction, a class selector applies browser styles; the runner uses solid borders for collision.

## Match the visual style

- Start with the shared dark, left-aligned, monospace presentation theme. Design for the runtime's logical 640 × 640 slide, then check a narrow preview. Keep headings short, paragraphs brief, and code readable rather than shrinking an overloaded slide.
- Use rendered web components in Tutorial for appearance or hover, and a live world in Objective for gameplay. Use a screenshot for a fixed interface detail or actual result. Put each visual directly beside the instruction it supports, and explain what to notice. Reuse shared icons and callouts instead of making a bespoke palette for each slide.
- Use neutral/cyan accents for explanation, and red sparingly for a defect, warning, or callout ring. In a runner world, verify that decorative CSS does not change gameplay; when a property has mechanical meaning, keep its contrast legible.
- Write each prediction, check or question as `<div class="qa question">` followed by `<div class="qa answer fragment fade-down">` (Markdown text, blank lines around it, answer as the next fragment). The icon and "Question:" / "Answer:" label come from the `.qa` CSS in `public/game/presentation-preview.css`; never hand-build them or write inline "**Predict:**" lines.
- Reveal only what the learner should notice next. Use explicit fragment indices when a cue and its highlight must arrive together. For code Auto-Animate, pair adjacent slides with matching IDs, give both blocks line-number markup, and keep the heading, lead-in, and gutter geometry stable. If two declarations have identical text, distinguish the new line with a short comment when the old line must stay put.
- Use same-origin runner embeds with descriptive titles and explicit playback parameters. Let the existing theme do the work; use supported slide-local styles only when needed. Do not change the renderer to accommodate a lesson without approval.

## Review before handoff

- **Play:** The unedited starter fails for the taught reason; the published solution reaches the portal autonomously and satisfies the stated acceptance criteria.
- **Compare:** Objective snippets match the current starter and the intended result. If the stored solution takes a different route, explicitly reconcile it or document and verify it as an intentional alternative.
- **Teach:** The learner can try before seeing the fix. At least one prediction or diagnosis has nearby feedback. A displayed score or screenshot matches the current run.
- **Render:** Click through both decks in the live game or admin. Confirm the embed variants, Reveal steps, code ranges, two-way animation, media fit, and readability at smaller widths. No orphan steps, clipped code, or misplaced callouts.
- **Publish:** Verify registration, source aliases, localization, budgets, and asset paths against the current loader and schema. Leave existing levels and engine behavior unchanged unless approved.
