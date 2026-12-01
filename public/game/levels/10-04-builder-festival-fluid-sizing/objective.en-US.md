## Mission

The festival heading starts too small. Make it grow with the viewport, while keeping the panel and its text visible.

Use `clamp()` for the heading: minimum `1.5rem`, preferred `1rem + 2vw`, maximum `3rem`.

---

## Compare the blueprints

With a 16px root size:

- At 360 × 320, the heading should be **24px**.
- At 800 × 320, it should be **32px**.
- The panel fits the narrow viewport and is at most 600px wide.

Compare both sizes, then press **Check design**.

---

## Check more than pixels

The score compares changed pixels and the CSS budget. It does **not** prove which CSS function you used or that the page is accessible.

Inspect your declaration: does it use `clamp()` with the requested three values? Check that all text remains visible without horizontal scrolling when enlarged. Also try an intermediate viewport if available.

---

## Code rules

HTML is read-only. The CSS budget is **3**. Only `.title` and these exact declarations are allowed:

- `font-size: 16px`
- `font-size: clamp(1.5rem, 1rem + 2vw, 3rem)`
- `font-size: clamp(1.5rem, 2vw + 1rem, 3rem)`

Other selectors, properties, values, at-rules, and CSS escapes are rejected. The last two values are equivalent; other valid CSS approaches are outside this exercise's rules.

---

## Progressive hints

- Find the heading's `font-size`. {.fragment .fade-up data-fragment-index="0"}
- Put the minimum, preferred value, and maximum in that order. {.fragment .fade-up data-fragment-index="1"}
- Keep spaces on both sides of `+`. {.fragment .fade-up data-fragment-index="2"}
- Compare both blueprints and inspect the declaration. {.fragment .fade-up data-fragment-index="3"}
