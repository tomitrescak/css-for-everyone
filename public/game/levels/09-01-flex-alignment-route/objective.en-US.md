## The mission

Align both bridge platforms with the reference and the gem landing.

Collect the gem and reach the portal. The runner moves on its own; solid borders provide support.

---

## Code rules

HTML is **read-only**. The CSS budget is **3**: 2 per selector and 1 per declaration.

Only the selector `.route` is allowed.

---

## Allowed values

The only allowed declarations are:

- `align-items: flex-start`
- `align-items: center`
- `align-items: flex-end`
- `align-items: stretch`

Other selectors, properties, values, at-rules and CSS escapes are rejected.

---

## Fixed route layout

`.route` is a 200 × 120px row flex parent, with a vertical cross axis. Its two bridge children are each 100 × 20px, side by side with no gap.

Measured down from the top of the 300px world, the parent runs from y=180px to y=300px. The reference and gem landing tops are at y=280px.

The starter bridge tops are at y=180px. Align both tops with the reference and landing.

---

## Watch the starter

The bridge is raised above the reference and the landing. Watch the runner fall.

<iframe src="/gem-runner/en-US/modern-layouts/09-01-flex-alignment-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Unfinished Flex Alignment Route" width="520" height="250" loading="lazy"></iframe>

---

## Your first attempt

Run the starter with **Play**. Inspect the route and try a change yourself before looking at the hints.

---

## Watch a successful run

Compare the bridge tops with the reference and landing. Watch the runner collect the gem.

<iframe src="/gem-runner/en-US/modern-layouts/09-01-flex-alignment-route/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Successful Flex Alignment Route" width="520" height="250" loading="lazy"></iframe>

---

## Hints

- **Where:** Find the `.route` parent in the CSS editor. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** Its children sit above the reference platform. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Place the children at the cross-axis end. {.fragment .fade-up data-fragment-index="2"}
- **Verify:** Run again; check the bridge tops, gem count, portal, and budget. {.fragment .fade-up data-fragment-index="3"}
