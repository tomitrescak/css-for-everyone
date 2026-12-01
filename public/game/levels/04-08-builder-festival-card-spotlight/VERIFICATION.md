# Verification

The skipped 04-07 quiz is not registered or required. This builder follows
04-06 in the active en-US index. Both links use unique local fragment targets.
The builder's live-preview inspector prevents link navigation; the standalone
snapshot contains normal fragment links.

The Draft 2020-12 level and index schemas validate. The public locale schema
is missing, so metadata was validated against the `out/` locale schema.
Source aliases, paths, IDs and ordering were checked. The existing
builder-rendering, selector-rules and level-loader suites passed 36 tests.

In an isolated Chrome profile and isolated Next server:

- The actual campaign check gave the starter **97%** (96.1% and 96.2%
  visual) and the solution **100%** at both 360 × 500 and 640 × 500.
- The hosted-style source tests pass on the solution; the shadow test fails
  on the starter. Equivalent `rgba()` shadow syntax scores 100%; a child
  selector and unrelated color property are rejected.
- Both links were reached individually using real Tab key events in the
  actual live preview at both sizes. All four focused screenshots were
  visually inspected: the dark outlines are visible, separated from the links,
  and unclipped. Computed outline is 3px solid `#24213d`, with 3px offset;
  that color contrasts approximately 13.9:1 against the card background.
  Relevant element rectangles were unchanged by focus, and there was no
  horizontal overflow.
- The tutorial's eight slides and three answer fragments and the four
  objective slides rendered and navigated. Both decks were checked at
  390 × 844 and 768 × 1024 without detected slide overflow.
- HTML measures 60 points; starter CSS measures 9 and solution CSS 10.
  Both sources satisfy restrictions. No browser exceptions or console
  errors were observed in the successful localhost run.

## Limitations

The default-state image mask cannot assess the focus style: removing the
solution's focus rule still scores **100%**. The learner must manually check
both links. The current builder also records progress for an incomplete
97% starter; the score is not a completion or accessibility guarantee.
Computed-shadow source tests supplement visual scoring but are not campaign
enforcement.

To reproduce, start an isolated development server and run
`GEM_RUNNER_APP_URL=http://localhost:PORT node public/game/levels/04-08-builder-festival-card-spotlight/capture-reference.mjs --ui`.
The script creates a task-specific Chrome profile and rewrites this level's
reference PNGs. Focus screenshots are saved in the OS temporary directory.
