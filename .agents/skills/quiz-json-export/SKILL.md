---
name: quiz-json-export
description: Generate import-ready quizzes as strict JSON with Markdown-formatted questions and answer choices, explicit correctness markers, and fenced multiline code support. Use when creating or revising machine-importable lesson assessments; do not use for prose-only quizzes.
---

# Quiz JSON Export

Create assessments that show whether learners can transfer and use knowledge, not merely repeat it.

## Follow the import contract

Before generating a quiz, read [references/quiz.schema.json](references/quiz.schema.json). Use [references/example-quiz.json](references/example-quiz.json) as the serialization reference.

Return exactly one valid JSON object matching the schema. Do not use Markdown fences or add prose outside the JSON unless the user explicitly requests files or commentary.

Represent every question prompt in `prompt`. Store its selectable choices in `options`, with each option's Markdown content in `answer`. These Markdown strings can combine prose, lists, inline code, and multiline fenced code without a separate code schema. Use an explicit language after each opening code fence and preserve line breaks with JSON `\n` escapes.

Every option must include `is_correct`, even when false, so correctness is unambiguous to the importer. This field is answer-key data and should be hidden by the consuming learner interface until submission. Give each option targeted feedback explaining why it is correct or incorrect.

## Use multiple-choice semantics accurately

Every question has at least two options, at least one correct option, and at least one incorrect option.

- Set `selection_mode` to `single` only when exactly one option is correct.
- Set `selection_mode` to `multiple` when two or more options are correct.
- Write the prompt so learners know when they must select every valid answer.
- Avoid overlapping choices, accidental clues, “all of the above,” and distractors that are implausible for the intended audience.

When more than one approach could reasonably satisfy the stated constraints, either mark every defensible answer as correct or sharpen the constraints. Do not make taste or unstated assumptions part of the answer key.

## Assess higher-order thinking

Use recall only where a foundational fact must be available fluently. At least three quarters of the questions must use `apply`, `analyze`, `evaluate`, or `create` as their `cognitive_level`.

Across a substantial quiz, include a useful mix of:

- Predicting browser output from unfamiliar code.
- Diagnosing a defect or misconception.
- Selecting changes that satisfy multiple constraints.
- Comparing tradeoffs between valid approaches.
- Transferring a concept to a new component or viewport.
- Evaluating or completing a design under accessibility and maintainability constraints.

For `create`, ask learners to identify the ingredients, sequence, or best implementation of a novel solution. A fixed-choice question cannot observe the learner composing freely, so do not label ordinary recall or syntax completion as `create`.

Prefer small, authentic scenarios from the course project. Make code necessary to the reasoning rather than decorative context.

## Align and explain

Map every question to one lesson objective through `objective_id`. Sample all important objectives, and avoid assessing material the lesson did not teach or require learners to infer.

Write a question-level `explanation` that states the governing principle after submission. Keep `feedback` choice-specific instead of repeating the same explanation for every option. All four fields—`prompt`, `answer`, `feedback`, and `explanation`—contain Markdown despite having format-neutral names.

## Validate before returning

Parse the JSON and validate it against the schema. Also check the semantic rules the schema cannot fully enforce:

- IDs are unique within their scope.
- `selection_mode` agrees with the number of correct options.
- Every question contains both a correct and incorrect option.
- At least 75% of questions are higher-order.
- Multiline code remains syntactically intact after JSON decoding.
- The answer key and explanations agree with the lesson and with each other.
