## Mission

Resize the bridge to **240px wide** and the step to **40px high**. Collect the gem and reach the portal.

---

## How the route works

Press **Play**: the runner moves on its own. Solid borders support it; an unsupported gap causes a fall.

It automatically climbs a supported step up to **20px** above its feet. A taller solid side blocks it.

When the runner overlaps the gem, it is collected and the gem count increases.

---

## The measured route

The bridge starts at the left of a fixed **240px slot**. Its far-edge marker is beside the step.

The bridge and step share the same bottom edge. The bridge is **22px high**; a **40px** step rises **40 − 22 = 18px** above it.

Both use border-box sizing, so these heights include their borders.

---

## Code rules

HTML is read-only. Use `.bridge` or `#bridge`, and `.step` or `#step`.

The CSS budget is **6 points**: 2 per selector and 1 per declaration.

---

## Allowed values

- `width: 120px`, `width: 240px`, `width: 240.0px`
- `height: 80px`, `height: 40px`, `height: 40.0px`

Other values, `!important`, at-rules, escapes and nested rules are rejected.

---

## Watch the starter

Observe the short bridge and tall step before making changes.

<iframe src="/gem-runner/en-US/sizing-and-controls/05-01-resize-the-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Initial Resize the Route preview" width="520" height="250" loading="lazy"></iframe>

---

## Try and check

Run the starter. First change the bridge width and run again; then change the step height.

Check that the bridge reaches the marker, the step is **18px above the bridge**, the gem is collected and the portal is reached.
