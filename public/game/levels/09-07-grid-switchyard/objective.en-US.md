## The mission

Make the three bridge tiles touch, collect the gem, and reach the portal.

The runner moves automatically. Solid top borders support the runner.

---

## Watch the starter

The middle track is too wide. Watch the runner reach the gap.

<iframe src="/gem-runner/en-US/modern-layouts/09-07-grid-switchyard/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Grid Switchyard starter preview" width="520" height="250" loading="lazy"></iframe>

---

## The starter route

Horizontal positions are measured from the world's left edge:

- Start: 0–110px; tiles 1 and 2: 110–180px and 180–250px.
- Tile 3: 360–430px; gem landing: 430–480px; portal: 480–590px.

The start, all three tiles, landing, and portal have solid tops at y=280px. The gem is on the landing.

All six surfaces are purple; none triggers a red-ground stop or brown-block jump.

---

## Spacing in this grid

Each tile is 70px wide and starts at its track's left edge. There is no grid gap or horizontal tile margin.

The middle track is 180px wide, leaving 110px unsupported after tile 2.

The grid parent's width follows its tracks. The landing and portal follow the parent; they move with it and remain adjacent to tile 3 and each other.

---

## Try independently

Use the route measurements to predict what happens when the middle track changes.

Inspect the grid parent and its three children. Try a change, then press Play.

---

## Code rules

HTML is read-only. Only the selector `.route` is allowed.

CSS budget: **3** — two points for the selector and one for the declaration.

Only these exact track lists are accepted:

- `grid-template-columns: 70px 180px 70px`
- `grid-template-columns: 70px 70px 70px`

Use exactly one space between track values.

Other selectors, properties, values, at-rules and CSS escapes are rejected.

---

## Keep the route intact

Keep item order and the first and third tracks unchanged.

A narrower alternative might let the runner cross without closing the gap; it does not satisfy this mission and is not an accepted value.

---

## Hints

- **Where:** Find the `.route` rule. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** Compare the middle track with its 70px tile. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Adjust only the middle track; leave the others unchanged. {.fragment .fade-up data-fragment-index="2"}
- **Verify:** Run again. Check all three tiles touch, the gem is collected, and the portal is reached. {.fragment .fade-up data-fragment-index="3"}
