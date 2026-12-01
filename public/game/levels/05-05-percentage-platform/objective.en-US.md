## Mission

Extend the bridge to the marked far edge of its **240px parent**. Collect the gem and reach the portal.

---

## How the route works

Press **Play**: the runner moves automatically. Solid borders support it; a long unsupported gap causes a fall.

The gem landing is one **20px step** higher. The runner climbs a supported step automatically.

---

## Code rules

HTML is read-only. In CSS, use `.bridge` or `#bridge`, and only these declarations:

- `width: 50%`
- `width: 75%`
- `width: 100%`
- `width: 100.0%`

At-rules, escapes, nested rules and `!important` are not allowed. The CSS budget is **3 points**.

---

## Try first

Run the starter. Compare the bridge's right edge with the parent’s far-edge marker before using the hints.

---

## Hint 1

The parent remains **240px** wide. The bridge starts at its left edge; the parent and landing do not move.

---

## Hint 2

The starter is `50%`: half of 240px is 120px. The remaining half is unsupported.

---

## Hint 3

To make the bridge as wide as its parent, use a percentage representing the whole parent.

---

## Apply and check

Compare the parent’s left and right boundaries with the child platform. Choose a percentage that makes the child fill the parent.

The bridge's right edge should meet the far-edge marker. Run again and check for the gem and portal.

---

## Watch the solution

Observe the bridge reaching the parent marker, then the runner climbing onto the gem landing.

<iframe src="/gem-runner/en-US/sizing-and-controls/05-05-percentage-platform/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Percentage Platform solution route" width="520" height="250" loading="lazy"></iframe>
