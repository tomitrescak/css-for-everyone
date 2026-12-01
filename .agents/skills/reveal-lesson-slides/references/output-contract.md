# Output contract

The response is one JSON object conforming to `deck.schema.json`.

## Top-level fields

- `format`: Always `reveal-lesson-deck`.
- `version`: Always `1.0` for this contract.
- `lesson`: Identifies the source lesson and carries its title and objectives.
- `speakers`: Defines the two voices. Keep the IDs `HOST` and `EXPERT`; names may be adapted to the course.
- `reveal`: Reveal.js initialization settings required by the markup. List `highlight` in `plugins` whenever the deck contains code.
- `slides`: Ordered slide records.

## Slide record

```json
{
  "id": "unique-kebab-case-id",
  "html": "<section data-slide-id=\"unique-kebab-case-id\">...</section>",
  "intro_narration": [
    { "speaker": "HOST", "text": "Spoken introduction grounded in this slide." }
  ],
  "animations": [
    {
      "index": 0,
      "effect": "fade-up",
      "target": "#unique-target",
      "narration": [
        { "speaker": "EXPERT", "text": "What this reveal shows and why it matters." }
      ]
    }
  ]
}
```

`html` contains the complete Reveal.js `<section>`, not the full deck shell. A renderer can concatenate all `html` values inside `.reveal > .slides` and use the `reveal` object to initialize Reveal.js.

For ordinary fragments, `effect` is the Reveal fragment class after `fragment`, such as `fade-up`, `fade-in-then-semi-out`, or `highlight-red`. Use `fade-in` when no specialized effect adds meaning.

For stepped code highlighting, set `effect` to `code-highlight`. A `data-line-numbers="2|3-4"` code block produces two animation records in that order, with targets `code:lines:2` and `code:lines:3-4`.

## Timing semantics

Playback for each slide is deterministic:

1. Display the slide before any fragments.
2. Speak every turn in `intro_narration` in array order.
3. Advance to animation index `0`, then speak its narration.
4. Repeat for the remaining animation indices.
5. Advance to the next slide only after the last narration turn finishes.

Narration arrays may contain one speaker or alternate between both speakers. Speaker IDs must match the two top-level personas.

Each narration array supports one or any number of turns. It may be a single contribution from `HOST` or `EXPERT`, a two-turn exchange, or several alternating exchanges between them. This applies independently to `intro_narration` and to every animation's `narration`; neither location requires both speakers, and neither is limited to one exchange.

`intro_narration` may be moderately longer than an animation's narration. It should motivate the slide through a focused discussion of the visible problem, practical value, or learner outcome. The opening slide should also preview the lesson objectives briefly; subsequent slides mention objectives only when useful. Animation narration stays tighter because it is synchronized to one visual change.
