## Mission

Make the event label less cramped so its solid carrier rises. Collect the gem and reach the portal.

Press **Play**: the runner moves automatically. You edit the environment, not the runner.

---

## The route

The runner can step up at most **20px** onto a solid top. It can also drop onto a lower surface.

The event label sits inside a solid, auto-height carrier. Its two lines make the carrier taller or shorter.

---

## Watch the starting route

<div class="qa question">The carrier is low and the next ledge is high. What could increasing the label's line height change?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The two line boxes can grow, making the auto-height carrier and its solid top taller.</div>

Watch the runner stop at the ledge.

<iframe src="/gem-runner/en-US/content-and-typography/06-08-line-height-lift/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starting route preview" width="520" height="250" loading="lazy"></iframe>

---

## Your task

Change the label's line height. The carrier needs to be reachable from the start **and** close enough in height to the gem ledge.

The cyan mark indicates the ledge height. It is decoration, not a collider.

---

## Rules and budget

HTML is read-only. In CSS, edit only `.label` and its `line-height`.

Allowed values: `0.6`, `1`, `1.2`, `1.5`, `1.6`, `1.8`. Other selectors, properties, values, at-rules, escapes, and `!important` are rejected.

CSS budget: **3** points. You have **2 lives**; there are no hazards.

---

## Apply and check

The fixed `20px` label font size and `<br>` supply two lines. Try a permitted unitless `line-height`, then play and compare the carrier with the ledge.

A successful run climbs onto the carrier, reaches the gem ledge, collects the gem, and reaches the portal.

---

## If the route is blocked

If the carrier is too low, the ledge is too high to step onto. If it is too high, the runner cannot step onto the carrier.

The runner collides with the carrier's **solid border**, not the text itself.
