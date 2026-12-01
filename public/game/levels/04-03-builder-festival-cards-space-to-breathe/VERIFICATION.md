# Fixed-scaffolding revision

The page, heading, card background, and child text styles now live in the
`<head>` of the read-only, complete `index.html` snapshot. The builder renderer
does not apply `level.systemCss`, so a separate system stylesheet would not
affect this builder preview. Editable CSS now contains only card spacing and
border rules; its allowlist contains only `.card` and `.card + .card`.
Padding, border, and margin properties remain editable.

The browser's budget counter measures 43 fixed HTML body points and 8 CSS
points for both starter and solution. The CSS budget is 8. The fixed styles
are not included in the editable CSS score. Captures reproduced byte-for-byte;
the 360 × 500 and 640 × 500 masks contain 45,954 and 79,554 changed pixels.

| Case | Check design result | Evidence |
|---|---:|---|
| Starter | 93% | 88.7% / 90.1% visual; local geometry test fails |
| Intended solution | 100% | 100% visual at both sizes; local geometry test passes |
| Both cards' bottom margins | 100% rounded | Renderer: 99.99% visual at both sizes; geometry passes |
| Original child-margin mimic | Rejected | Child selectors and fixed-presentation properties not allowed |
| Original child-padding mimic | Rejected | Child selectors and fixed-presentation properties not allowed |
| Previous 26-point compact mimic | Rejected | Child selectors and fixed-presentation selectors not allowed |
| New child-margin / child-padding rules with `!important` | Rejected | `.card h2` and `.card p` not allowed |
| Zero padding, 18px cream border | 98% | 97.4% / 97.5% visual; actual Check design |

The equivalent `calc()`/`rgb()`/uppercase/`!important` solution scores 100%
at 8 points in the browser renderer. One-sided padding, wrong border color,
and an over-budget rule score below 100%. The alternative, equivalent and
diagnostic matrix were checked using the same builder renderer, masks and
scoring formula; the starter, solution, five child attacks, and cream-border
attack were also submitted through the actual campaign Check design UI.
The geometry tests are local author tests, **not** campaign checks.

The solution's cards measure 328 × 84px at 360px and 608 × 84px at 640px;
their content widths are 292px and 572px. Both have 16px padding, 2px solid
borders, and a 24px border-edge gap. Both texts and the heading remain
present; the page has no horizontal overflow in either reference viewport.

The HTML tab was labelled read-only. An attempted replacement did not disturb
the 93% starter, though the test could not directly inspect Monaco's model.
The revised Objective and Tutorial rendered and their answers revealed. A
real drag measured the reference gap as `0 × 24 px`; the Box model overlay
toggled on and off. Editor and Objective were present at 390 × 844 and
768 × 1024. No browser exceptions or console errors were observed.

## Remaining limitations

- The builder records even a 93% starter as campaign completion. The
  sizing question is a self-check, not an automatically assessed answer.
  The visual/budget score is not a computed-style acceptance check.
- Existing saved solutions for this same level can contain the **old** HTML
  without the fixed styles. The current builder loads saved HTML even when
  the tab is read-only. In a disposable browser profile, an old save loaded
  the old HTML and Check design rejected its old CSS. Such a save must be
  reinitialized or migrated before this revised snapshot works; no shared
  data was changed and no migration was added.

Level and index schemas, metadata, source aliases, reference paths, budget
consistency and campaign ordering were checked. The public locale schema is
absent, so metadata was checked against its `out/` copy. The existing
builder-rendering, selector-rules, and level-loader suites passed 36 tests.

To reproduce, start `PORT=31407 node public/game/levels/04-03-builder-festival-cards-space-to-breathe/isolated-server.mjs`
and run `GEM_RUNNER_APP_URL=http://localhost:31407 node public/game/levels/04-03-builder-festival-cards-space-to-breathe/capture-reference.mjs --ui`.
Stop only the isolated server when finished.
