---
name: css-course-authoring
description: Create or revise lessons, examples, exercises, and starter code for this CSS course. Use when work changes instructional CSS content or its runnable HTML/CSS demos; do not use for unrelated repository maintenance.
---

# CSS Course Authoring

Produce material that teaches one clear idea at a time through a coherent course project and works as presented.

## Begin with the repository

Inspect nearby lessons and project configuration before editing. Preserve the established audience level, terminology, file layout, naming, navigation, and build commands. If the repository does not establish a convention, choose the smallest structure that makes the lesson runnable; do not introduce a framework solely for an example.

Infer the learner's prerequisite knowledge from preceding material. Introduce a concept only after its prerequisites, or briefly supply the missing context.

## Build one evolving project

Organize the course around a single project that students develop from lesson to lesson. Each course item must add, refine, or meaningfully apply part of that project so the learner can see their work become more capable, visually polished, and cohesive over time.

Sequence milestones so complexity grows deliberately: establish sound HTML and foundational styles first, then introduce richer layout, responsive behavior, components, interaction states, and visual refinement as their prerequisites become available. Every milestone should produce a satisfying visible improvement; avoid throwaway exercises that do not contribute to the project unless a concept genuinely needs isolated practice before integration.

Keep the project recognizable across the course, but provide each item as a runnable snapshot. A learner must be able to start that item without reconstructing files from earlier lessons or depending on an instructor's machine state.

## Shape the lesson

For new instructional material, include the following ideas in the format already used by the course:

- A concrete learning outcome: what the learner will be able to build, predict, or explain.
- A self-contained, interactive example that isolates the target CSS behavior and connects it to the course project.
- A short explanation of why it behaves that way, including the relevant cascade, inheritance, box-model, layout, or browser rule.
- A meaningful exercise that requires applying the concept rather than copying the example.
- A way to check the result, such as acceptance criteria, expected behavior, or a reference solution when the course keeps solutions.

Prefer a progression from visible result to underlying rule to independent practice. Keep incidental markup and styling quiet so they do not compete with the concept being taught.

“Self-contained” means the example includes all HTML, CSS, local assets, and minimal JavaScript needed to run it, with no undeclared setup or hidden dependency on another lesson. “Interactive” means learners can change code or operate meaningful controls and immediately observe the CSS behavior; decorative motion alone does not satisfy this requirement. Prefer native HTML/CSS interaction, and add JavaScript only when the teaching objective requires it.

## Write robust examples

- Use semantic HTML and associate labels, headings, and controls correctly.
- Preserve keyboard access, readable contrast, visible focus, zoom/reflow, and reduced-motion preferences when relevant.
- Prefer resilient layout techniques over coordinates or dimensions tuned to one viewport.
- Show current, interoperable CSS. When teaching an experimental or compatibility-sensitive feature, label that fact and provide a fallback when it helps the lesson.
- Avoid unexplained magic values. Use custom properties when a repeated value represents a named design decision, not merely to demonstrate syntax.
- Do not hide the mechanism being taught behind utility classes, generated code, or a dependency.

Use comments to direct attention to a non-obvious teaching point. Do not narrate every declaration.

## Preserve teaching intent while editing

Fix inaccurate explanations together with the code they describe. When improving an exercise, keep its intended difficulty and do not leak the complete solution into starter code or hints. Do not broaden a focused request into a redesign of neighboring lessons.

## Verify the result

Run the repository's existing checks. Also inspect the example at narrow and wide viewport sizes when rendering tools are available, and exercise hover, focus, active, overflow, and reduced-motion states that the lesson uses. Confirm that prose, starter code, expected result, and solution agree.

If browser rendering cannot be checked, say exactly what was verified and leave a concise manual check for the unverified behavior.
