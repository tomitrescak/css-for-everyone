## Mission

Change the launch pad's color to reach the **gem destination**, collect its gem, and reach the portal. The runner moves automatically.

---

## Teleport rules

The game pairs a start with **exactly one** end whose non-transparent computed `background-color` matches, **including alpha**.

These pads have no `data-color` tokens. The destination needs ground with a solid top border.

---

## Watch the starter

The opaque destination leads to lethal raised spikes. Watch the starter, then inspect the destination colors in the read-only HTML.

<iframe src="/gem-runner/en-US/images-and-effects/08-05-rgba-teleport-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter teleport route" width="520" height="250" loading="lazy"></iframe>

---

## Rules and check

Edit only `.block.teleport.launch` and its `background-color`. The Rules panel lists the permitted values. Equivalent CSS spellings outside that list are not accepted here.

CSS budget: **3 points**. A win alone is not enough: collect the gem and reach the portal.
