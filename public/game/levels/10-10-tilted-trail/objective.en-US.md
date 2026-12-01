## The mission

Adjust the bridge's rotation, collect the gem, and reach the portal.

The runner moves automatically. Solid borders support the runner.

---

## Watch the starter

The raised landing is too high above the bridge's right end. Watch where the runner stops.

<iframe src="/gem-runner/en-US/responsive-functions/10-10-tilted-trail/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Tilted Trail starter route" width="520" height="250" loading="lazy"></iframe>

---

## A different pivot

This bridge pivots around its **upper-left corner**, fixed by the level. Its left end stays at the start while its right end moves.

The gem landing is 40px above the start. The runner can step up at most 20px.

---

## Compare the heights

The bridge is 220px long. Its right end rises approximately:

- **11.5px** at `-3deg`
- **30.6px** at `-8deg`
- **38.2px** at `-10deg`

Compare each rise with the landing's 40px height and the 20px step limit.

---

## Try independently

Predict how to raise the bridge's right end closer to the landing.

Edit its angle, then press Play. Check that the runner follows the sloping edge, collects the gem, and reaches the portal.

---

## Code rules

HTML is read-only. Only `.bridge` and the `transform` property are allowed.

Choose an exact value: `rotate(-3deg)`, `rotate(-8deg)`, or `rotate(-10deg)`. Other values, selectors, properties, at-rules, and CSS escapes are rejected.

CSS budget: **3** — two points for the selector and one for the declaration.

---

## Hints

- Find the angle in `.bridge`. {.fragment .fade-up data-fragment-index="0"}
- In this left-to-right level, a more negative angle raises the right end. {.fragment .fade-up data-fragment-index="1"}
- Compare the two remaining permitted angles with the landing. {.fragment .fade-up data-fragment-index="2"}
- Run again; check the gem and portal. {.fragment .fade-up data-fragment-index="3"}
