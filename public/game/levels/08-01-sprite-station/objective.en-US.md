## Mission

Redirect the teleport to **Music**, repair the crossing, collect the gem, and reach the portal.

The runner moves automatically. Press Play to try the starter.

---

## Teleport rules

These stations have no `data-color` tokens. A start pairs with exactly one end with the same non-transparent computed `background-color`. The end must be ground with a solid top.

The icons and text label the stations; neither the sprite frame nor the text sets the teleport color.

---

## Starter route

The starter takes the runner to Art, whose route ends in a gap.

<iframe src="/gem-runner/en-US/images-and-effects/08-01-sprite-station/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner reaches Art and falls" width="520" height="250" loading="lazy"></iframe>

---

## Rules and budget

HTML is read-only. CSS permits only `.block.teleport.launch`, `.crossing`, `background-color`, and `border-top`.

The CSS budget is **6**: each selector costs 2, each declaration costs 1. Going over reduces the score.

---

## Two repairs

- Music's supplied code is `#008080`. Match the launch color to it. {.fragment .fade-up data-fragment-index="0"}
- After landing, the crossing needs a nonzero solid top border. {.fragment .fade-up data-fragment-index="1"}
- Collect the gem and reach the portal; a portal win alone does not establish gem collection. {.fragment .fade-up data-fragment-index="2"}

---

## What the result checks

The run checks the color route and the crossing's support. It does **not** check whether a sprite frame was selected.

The icons are decorative: station names remain available as text.
