# Festival Style Notes: author verification

Run from the repository root with Node 26 and Chrome:

```sh
node public/game/levels/03-03-builder-festival-style-notes/capture-reference.mjs
```

Set `CHROME_PATH` if needed. The script regenerates the 360×400 reference and mask, runs `index.test.ts` against the starter and solution in isolated browser frames, checks source budgets, contrast and deterministic rendering, rejects a starter raw pixel match above 90%, and reports comparison attacks.

For registered-app verification, start the app separately, then run:

```sh
FESTIVAL_APP_URL=http://localhost:3000 node public/game/levels/03-03-builder-festival-style-notes/capture-reference.mjs --ui
```

## Latest verification

- Both image assets are 360×400. SHA-256: reference `3e2e014ec60cf0628a19bb41a03e8982453791f7fca5e74fb8fbee1f5a804db0`; mask `8797edad09138e338b17351fe02c36e6585ee1713a85fe77ce93eb4ede91fe94`.
- Browser-measured whole-source budgets: HTML 89/89 (read-only), CSS 39/42 starter and 42/42 solution.
- Isolated raw pixel match: starter 88.364%; solution 100%. The starter fails the exact-fill test as expected, while its required text visibility/style test passes. Both solution tests pass.
- The capture script enforces a starter raw-score ceiling of 90%; a near-perfect starter fails the isolated check. The solution capture is reproducible.
- Contrast was measured for every rendered text node against its effective background. Starter minimum is 6.04:1 against page/card baseline `#92bfd8`; solution minimum is 6.90:1 against that page baseline and `#fff1d2` card fills. Both exceed WCAG AA's 4.5:1 threshold for normal text.
- Registered-app checks passed: objective and seven-slide tutorial render and navigate, the tutorial answer reveals as a fragment, the reference loads, starter and solution previews render, phone/tablet/desktop widths have no horizontal overflow, and there are no browser console errors.
- Live builder result: starter 92% final score with title “Design score” (not mastered); solution 100% with “Blueprint mastered!”. Starter card fills are transparent over `#92bfd8`; both solution cards compute to `rgb(255, 241, 210)`.
- Tester-reported limitations remain intentional: the wrong one-channel fill `#fff1d3` rounds to 100%; deleting the useful comment still gets 100%; and replacing the footer font size with transparent text can hide it while scoring 100%. Visual scoring and isolated checks do not prove source quality or readability.

## Acceptance limitations

- The objective tells learners to manually verify the exact `#fff1d2` fill, all named text and its visibility/readability, and the closed useful CSS comment/source. The builder score does not enforce these exact requirements.
- `index.test.ts` checks the exact card fill; exact required text; its original computed color and size; and text visibility, opacity, viewport placement, and clipping. It does not calculate contrast and is not run by live builder scoring.
- Inspect the CSS source separately for a closed, meaningful comment explaining the shared notice style. The visual score and `index.test.ts` cannot validate a comment or prove source quality.
- The mask and rounded visual score may miss small changes. For example, a one-channel fill change fails the exact-fill test but can still round to a 100% live score. Manual inspection of the CSS source and rendered text remains necessary.
