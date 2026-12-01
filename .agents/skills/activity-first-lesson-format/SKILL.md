---
name: activity-first-lesson-format
description: Structure or revise course lessons around short explanations, interactive examples, frequent knowledge checks, an end-of-lesson quiz, and a project milestone. Use when creating lesson content or evaluating its instructional format; do not use for standalone reference documentation.
---

# Activity-First Lesson Format

Optimize for doing, observing, predicting, and correcting. Learners should spend more of a lesson interacting with CSS and extending their project than reading exposition.

## Use a learn-do-check rhythm

Intertwine text, examples, and questions instead of placing all theory before practice. Build each lesson from short learning cycles:

1. State a specific outcome or pose a concrete problem.
2. Explain only the concept needed for the next action, usually in one or two short paragraphs.
3. Present a self-contained interactive example that lets the learner change a relevant value or state and immediately observe the result.
4. Ask the learner to predict, modify, debug, or explain something before revealing feedback.
5. Give a concise explanation of the observed behavior and connect it to the evolving course project.

Repeat the cycle as needed, increasing difficulty without making the reading blocks longer. Never leave a long uninterrupted theory section when the same material can be learned through a focused interaction.

Use [references/lesson-outline.md](references/lesson-outline.md) when creating a new lesson or substantially restructuring one. Adapt its number of cycles to the material; preserve its ordering and required ending.

## Design useful interactions and checks

Each interactive example must isolate the current concept, be runnable independently, and make cause and effect visible. Tell learners what to try, but ask them to predict the outcome before explaining it.

Embed each interactive example in the lesson at the exact point where learners use it. The implementation may remain in its own external folder, but lesson prose must treat the rendered example as present directly below or beside the instructions. Introduce it with phrasing such as “In the example below…” or “Use the playground below…”, followed by a relative source reference that the course renderer can embed. Do not tell learners to “open the example,” navigate to its folder, or leave the lesson flow.

Use this Markdown reference shape unless the project establishes another embed syntax:

```markdown
In the example below, predict which elements will change, then test your answer.

[Interactive example: Selector Playground](examples/selector-playground/index.html)
```

Treat the link as both the embed source and an accessible fallback. Place instructions before the reference when learners should predict first; place follow-up questions immediately after it.

Place brief knowledge checks between examples. Favor questions that reveal misconceptions:

- Predict the rendered result after a CSS change.
- Choose which rule wins and explain why.
- Identify and fix a small defect.
- Modify one constraint to reach a visible target.

Provide immediate feedback or a nearby answer that explains the reasoning. Do not use trivia, ambiguous wording, or questions answerable only by remembering incidental syntax.

## End every lesson with both required activities

Every lesson must finish with these sections, in this order:

### Lesson quiz

Include a short quiz that samples every lesson objective and mixes recall with application. Supply an answer key with concise explanations, but keep it collapsed, linked, or otherwise separated so learners attempt the quiz first. State a clear completion criterion; a learner who misses an objective should know which example to revisit.

### Project milestone

Follow the quiz with hands-on work on the course's ongoing project. The milestone must apply the lesson's skills to a meaningful, visible improvement rather than reproduce an earlier example. Include:

- The project state learners should start from.
- A concrete brief describing the desired outcome.
- Acceptance criteria that can be verified in the browser.
- One or more optional stretch goals that deepen the same concepts without being required for progression.
- A reference result or solution according to the course's established solution policy.

Keep the milestone achievable using concepts introduced so far. Make each lesson's result more capable, cohesive, or visually polished while preserving continuity with prior milestones.

## Keep prose economical

Use headings, short paragraphs, and instructions that begin with an action. Explain why a browser behaves a certain way at the moment the learner encounters that behavior. Remove historical background, exhaustive property catalogs, and repeated summaries unless they directly help the current task.

Do not trade away necessary conceptual explanations merely to reduce word count. The standard is no unnecessary reading, not no reading.

## Review the finished lesson

Confirm that:

- Every stated objective is practiced in an example, assessed in the final quiz, and applied or intentionally reinforced in the project milestone.
- No reading block delays an action without a pedagogical reason.
- Interactive examples and knowledge checks alternate throughout the lesson rather than appearing in isolated batches.
- Every example is referenced where it is embedded and described as part of the current page, never as a separate destination learners must open.
- Quiz answers are accurate and not exposed before an attempt.
- The project acceptance criteria are observable and match the supplied starter and reference result.
