## Pin the Badge

Raise the badge platform inside its outlined frame until its top lines up with the start and gem landing. Collect the gem and reach the portal.

---

## How the route works

Press **Play**: the runner moves automatically. Solid borders support it.

The badge starts 40px below the landing. The runner drops onto it but cannot climb the 40px wall.

A supported step up of 20px or less is climbed automatically. The portal is one 20px step above the gem.

---

## Your edit

Fixed CSS gives `.slot` `position: relative` and the badge `position: absolute`, so `.slot` is the badge's containing block.

The frame is 120px high and the badge is 20px high. Its safe bottom edge is 40px above the frame's bottom padding edge.

Change the badge's `bottom` offset, then run. Look for an aligned route, one gem, and the portal.

---

## Code rules

HTML is read-only. Use `.badge` or `#badge` and only these declarations:

- `bottom: 0` or `bottom: 0px`
- `bottom: 40px` or `bottom: 40.0px`

Other selectors, properties, values, at-rules, nested rules, CSS escapes, and `!important` are not allowed. The CSS budget is **3 points**.

---

## Hints

- A larger positive `bottom` raises this absolute badge. {.fragment .fade-up data-fragment-index="0"}
- Measure from the frame's bottom padding edge to the badge's **bottom**, not its top. {.fragment .fade-up data-fragment-index="1"}
- Replace the existing value instead of adding another rule. {.fragment .fade-up data-fragment-index="2"}
- Check that the badge top meets both ledges, then run for the gem and portal. {.fragment .fade-up data-fragment-index="3"}
