## The mission

Make the panel fit its route slot. Collect the gem and reach the portal.

The runner moves automatically. Only solid-bordered platforms support it.

---

## Watch the starter

The landing follows the wide panel, beyond the bridge.

<iframe src="/gem-runner/en-US/modern-layouts/09-10-narrow-screen-crossing/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Narrow-Screen Crossing starter preview" width="520" height="250" loading="lazy"></iframe>

---

## The route

The slot is 90px wide. The panel requests 200px and contains a 90px solid bridge. The gem landing follows the panel.

The starter leaves 110px unsupported between bridge and landing. The panel's blue background is decoration, not ground.

---

## Predict the repair

The panel requests 200px; its slot and bridge are each 90px wide.

<div class="qa question">What should the panel's used width be so the landing meets the bridge?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">90px. Set an appropriate maximum on the panel, then run and check.</div>

---

## Code rules

HTML is read-only. Edit only `.panel` and its `max-width` declaration.

CSS budget: **3 points** — 2 per selector and 1 per declaration.

Accepted values: `none`, `100%`, and `90px`. Other selectors, properties, values, at-rules, and CSS escapes are rejected.

---

## Try it

Choose a maximum that makes the panel 90px wide. Run again; check that the bridge and landing meet, the gem is collected, and the portal is reached.

The game frame stays 480px wide. Changing the browser width is not a second responsive test.
