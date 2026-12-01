# Verification

Captured with the level-local `capture-reference.mjs` in isolated headless
Chromium. It uses the app's `builderDocument`, canvas capture, mask, comparison,
budget, restriction, and focus checks. Repeated solution captures were
pixel-identical.

| Viewport | Starter pixel match | Solution pixel match | Broad-selector pixel match | Broad-selector final score |
|---|---:|---:|---:|---:|
| 360 × 420 | 79.6% | 100% | 97.5% | 98% |
| 800 × 420 | 89.0% | 100% | 98.8% | 99% |

With the same 100% budget score, the aggregate broad-selector final score is
99%. The diagnostic uses `.festival-notice * { display: block; }` in place of
the intended display rule. It still passes the semantic, heading/description,
and visible-content checks, but fails the check that both links remain inline.
This is a level-local pixel signal, not enforcement of a selector restriction.

The starter fails the heading/description computed-display test as intended;
its semantic, visibility, and link-order tests pass. All four checks pass on the
solution at both viewports. Both versions use 42 fixed HTML points and 12 CSS
points. The solution uses the full 12/12 editable CSS budget. No configured
restriction violations were found in the starter or solution.

In isolated Chromium, Tab reached the two links in source order. Both matched
`:focus-visible` and had a visible browser outline (`auto`, `1px`). The live
builder does not machine-enforce keyboard focus; this focus result verifies the
authored solution only.

## Remaining engine-only accessibility and scoring issues

Tester round 2 reported that using
`:is(.notice-title, .notice-copy) { display: block; }` together with
`nav a { outline: none; }` earned a 100% final score at 11 CSS points, even
though the focused link had no outline. This requires neither an import nor an
over-budget stylesheet: the builder's pixel-and-budget score does not verify
visible focus.

Tester round 1 also reported that a data-URL `@import` supplied the display rule
outside the visible CSS budget and received 100%; adding an imported
`a:focus-visible { outline: none; }` still received 100% while removing the
focus outline. The builder's Check design path did not enforce the configured
restrictions, accepting direct `display: flex` and `display: grid` as well as
the import, even though the existing restriction checker can flag the import.
These are engine-only issues and are not closed by the level-local pixel change.

Reference captures: `references/360x420-reference.png` and
`references/800x420-reference.png`. Run `node
public/game/levels/03-12-builder-festival-page-flow/capture-reference.mjs` to
repeat the source, scoring, budget, broad-selector, and keyboard checks; append
`--ui` to also open and inspect the active campaign route and lesson decks.

The `--ui` attempt in this round could not load the app: the pre-existing
development server returned HTTP 500 for the root and multiple campaign routes.
The source-level Chromium captures and checks above completed independently;
the live route, lesson-deck rendering, and responsive app layout remain
unverified in this round.
