## The mission

Close both gaps between the three grid platforms. Collect the gem and reach the portal.

The runner moves automatically. Solid borders support it; there are no jump tiles or hazards.

---

## Watch the starter

The first and second platforms are separated by a gutter. Watch where the runner falls.

<iframe src="/gem-runner/en-US/modern-layouts/09-11-grid-track-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Grid Gap Route starter preview" width="520" height="250" loading="lazy"></iframe>

---

## The route

Each platform and each column track is **70px wide**. The starter has a **110px column gap** between neighboring tracks. The grid has one row, no item margins, and follows the start platform.

The gem landing and portal follow the grid. They move with it and remain adjacent to its final platform.

---

## Code rules

HTML is read-only. Edit only `.route`.

CSS budget: **3** points: 2 for the selector and 1 for the declaration.

Accepted declarations:

- `column-gap: 110px`
- `column-gap: 140px`
- `column-gap: 0px`
- `gap: 0px`

Other selectors, properties, values, at-rules and CSS escapes are rejected. The fixed track widths must remain unchanged.

---

## Apply and check

Change the grid gap, then run and compare the platform edges.

The edges must touch. Collect the gem and reach the portal within **30 seconds** at normal speed while staying within budget.

---

## Hints

- **Where:** Find the `.route` rule. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** The tracks already match their platforms; inspect the space *between* tracks. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Set the column gap to the size needed for touching edges. {.fragment .fade-up data-fragment-index="2"}
- **Verify:** Run again and check the edges, gem, portal and budget. {.fragment .fade-up data-fragment-index="3"}
