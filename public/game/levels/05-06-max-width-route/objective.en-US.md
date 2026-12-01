## Mission

Make the panel fit its **90px route slot**. Collect the gem and reach the portal.

---

## How the route works

Press **Play**. The runner moves automatically; solid borders support it. The blue panel is not ground.

The panel requests **200px**. Its solid bridge is **90px** wide. The gem landing follows the panel, so the starter leaves a gap.

---

## Code rules

HTML is read-only. Edit `.panel` or `#panel` using one of:

- `max-width: none`
- `max-width: 200px`
- `max-width: 100%`

Other selectors, properties and values are rejected, as are at-rules, escapes, nested rules and `!important`.

The CSS budget is **3 points**: 2 for the selector and 1 for the declaration.

---

## Try and check

Run the starter. Then limit the panel so its right edge meets the bridge's right edge. Run again and check that the runner collects the gem and reaches the portal.

The slot stays **90px** wide; this run does not test different screen sizes.

---

## Watch the starter

Observe the unsupported space between the bridge and gem landing.

<iframe src="/gem-runner/en-US/sizing-and-controls/05-06-max-width-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Max-Width Route starter preview" width="520" height="250" loading="lazy"></iframe>
