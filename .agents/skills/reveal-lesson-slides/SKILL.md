---
name: reveal-lesson-slides
description: Convert completed lesson content into Reveal.js slide markup and synchronized, podcast-style narration for two speakers, returned through a strict JSON contract. Use when producing or revising lesson decks; do not use to author the underlying lesson curriculum.
---

# Reveal Lesson Slides

Transform the supplied lesson faithfully. Preserve its objectives, terminology, examples, quiz, and project milestone while changing the delivery medium from lesson prose to a visual, spoken presentation.

## Read the output contract

Before generating a deck, read [references/output-contract.md](references/output-contract.md) and [references/deck.schema.json](references/deck.schema.json). Consult [references/example-deck.json](references/example-deck.json) when you need a concrete serialization example.

Return exactly one valid JSON object matching the schema. Do not wrap it in Markdown fences or add commentary outside the JSON unless the user explicitly asks for separate files or an explanation.

## Build slides from lesson content

Give each slide one teaching job. Prefer a visual, a compact statement, a question, or a focused code excerpt over paragraphs. Preserve the lesson's learn-do-check order and include its final quiz and project milestone; do not compress away activities learners need to complete.

The `html` value for each slide must be a Reveal.js `<section>` with a unique `data-slide-id`. Use semantic HTML and Reveal-compatible markup. Escape the HTML correctly as a JSON string.

Use Reveal.js fragments for incremental reveals and emphasis. Ordinary animated elements use `class="fragment"` and an explicit `data-fragment-index`. Code examples use fenced `<pre><code>` markup with a language class and `data-line-numbers`; use pipe-separated ranges such as `data-line-numbers="1|2-3|4"` for step-by-step highlighting. Escape HTML code displayed inside `<code>`.

Every slide must have at least one meaningful animation step. An animation should reveal a conclusion, expose the next part of a diagram, focus attention, pose or answer a question, or walk through code. Avoid animating decorative elements solely to satisfy the requirement.

## Synchronize narration

Write a conversational exchange between exactly two stable speaker personas: `HOST` guides the learner and asks natural questions; `EXPERT` explains, demonstrates, and corrects misconceptions. Vary which speaker starts and allow either one or both speakers in a cue, but do not add a third voice.

Treat every narration value as an ordered list of dialogue turns, not as a single mandatory monologue. Both `intro_narration` and every `animations[].narration` may contain:

- One turn from either speaker when a concise explanation is enough.
- Two turns forming a question-and-response or observation-and-clarification.
- Multiple back-and-forth exchanges, such as `HOST → EXPERT → HOST → EXPERT`, when discussion makes the concept clearer.

Decide independently for each intro and animation. A slide introduction may be a two-speaker discussion while its animation cues use one speaker, or an intro may use one speaker while any animation develops into multiple exchanges. Do not force both speakers into every narration array, and do not restrict an array to one turn when a natural dialogue would teach better.

Each slide has:

- `intro_narration`, spoken before its first animation. It must introduce the slide using claims, vocabulary, and examples visible on that slide—not generic transitions or information deferred from elsewhere.
- One `animations` entry for every fragment or code-highlight step, in navigation order. Each entry must contain narration timed to that specific visual change.

Allow `intro_narration` to be moderately longer than an individual animation cue. Use that room for a motivating discussion: surface a recognizable problem, show why the slide's idea is useful, invite curiosity, or connect the idea to what learners are building. Motivation must arise from the actual slide and lesson rather than generic encouragement.

On the opening slide, briefly discuss the lesson objectives in learner-facing language and connect them to the visible outcome. On later slides, mention the relevant objective only when it clarifies why the next activity or concept matters; do not mechanically recite objectives on every slide.

A strong introduction often uses two or more turns so `HOST` can voice a learner's question and `EXPERT` can develop the reason to care. It may include several exchanges when the discussion remains focused. A single-speaker introduction is still valid when it provides sufficient context and motivation naturally.

Narration should sound like an informed educational podcast: warm, concise, natural when spoken, and comfortable with brief back-and-forth. Do not read code character by character or merely recite bullets. Explain what changed, why it matters, and what the learner should notice. Avoid stage directions inside spoken text.

Keep animation cues short enough to finish before the presenter advances. Introductions may breathe a little longer, but should still lead efficiently into the slide rather than becoming a lecture before the first reveal. If any exchange becomes unwieldy, divide both the visual and narration into additional meaningful steps.

## Keep animation mappings exact

Number `animations[].index` from zero on every slide with no gaps. The array order, indices, and actual Reveal navigation steps must agree:

- For a DOM fragment, identify the target with a stable CSS selector and use the same zero-based `data-fragment-index` in the slide HTML.
- For step-through code, create one animation entry per pipe-delimited highlight range and identify the target as `code:lines:<range>`.
- If multiple elements intentionally animate together, give them the same fragment index and represent them with one animation entry.

Do not include fragment markup that lacks narration, or narration for a step that does not exist in the slide.

## Verify before returning

Validate the result against the JSON schema. Parse every slide's HTML, confirm unique slide IDs, and count the actual Reveal steps against `animations`. Check that every slide has introductory narration and at least one animated, narrated step. Confirm that all code is valid for its declared language and that examples remain consistent with the source lesson.
