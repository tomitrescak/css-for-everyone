## The mission

Make the numbered platforms touch, collect the gem, and reach the portal.

The runner moves automatically. Solid borders support the runner.

`.train` is a flex parent; its page platforms are its direct children.

The numbers are decorations, not working page links.

---

## Code rules and budget

HTML is **read-only**. The CSS budget is **3**: a selector costs 2 and a declaration costs 1.

Only the selector `.train` and these declarations are allowed:

- `gap: 80px`
- `gap: 0`
- `gap: 0px`

Use one declaration to stay within budget. Other selectors, properties and values are rejected.

At-rules (such as `@media`) and CSS escapes (backslash spellings) are not available.

---

## Watch the starter

Watch the runner leave the first numbered platform and fall into the wide gap.

<iframe src="/gem-runner/en-US/modern-layouts/09-04-page-button-train/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Unfinished Page-Button Train" width="520" height="250" loading="lazy"></iframe>

---

## Your first attempt

Run the starter with **Play**. Inspect the row and try a change yourself before looking at the hints.

---

## Hints

- **Where:** Find `.train` in the CSS editor. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** The solid items have spaces between them. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Choose an allowed value that removes those spaces. {.fragment .fade-up data-fragment-index="2"}
- **Verify:** Run again; check the gem, portal and 3/3 budget. {.fragment .fade-up data-fragment-index="3"}
