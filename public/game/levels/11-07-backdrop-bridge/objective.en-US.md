## Backdrop Bridge

Align the bridge, collect the gem, and reach the portal. The runner moves automatically; solid top borders support it.

The dialog and backdrop are a **static diagram**. No modal opens, and this level does not test dialog behavior or focus management.

---

## Watch the starter

The runner stops at the right edge of the start ledge, against the raised bridge's left side. The gem and portal remain out of reach.

<iframe src="/gem-runner/en-US/depth-interaction-and-motion/11-07-backdrop-bridge/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Backdrop Bridge starter route" width="520" height="250" loading="lazy"></iframe>

---

## Your mission

The outlined frame is 120px high. Its 20px-high solid bridge is positioned from the frame's bottom edge.

Align its top with both ledges. Collect the gem and reach the portal.

---

## Try independently

Inspect `.bridge`, predict which way to move it, and try a change before opening the hints. Press Play to check your idea.

---

## Code rules

HTML is read-only. Only the `.bridge` selector and these exact declarations are allowed:

- `bottom: 60px`
- `bottom: 0px`
- `bottom: 0`

CSS budget: **3** — two points for the selector and one for the declaration. Other selectors, properties, values, at-rules, and CSS escapes are rejected.

---

## Hints

- **Direction:** A larger positive `bottom` offset raises this absolute bridge. {.fragment .fade-up data-fragment-index="0"}
- **Compare:** The neighboring ledges rest at the frame's bottom. {.fragment .fade-up data-fragment-index="1"}
- **Try:** Leave no space between the bridge's bottom and the frame's bottom. {.fragment .fade-up data-fragment-index="2"}
- **Check:** Run again; the bridge tops align, the gem is collected, and the portal is reached. {.fragment .fade-up data-fragment-index="3"}
