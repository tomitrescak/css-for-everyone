## Mission

Wrap the long label, collect the gem, and reach the portal.

Press **Play**: the runner moves automatically. Solid borders support the runner; an unsupported gap causes a fall.

---

## Code rules

HTML is read-only. In CSS, the only allowed selector is `.label`.

The only allowed declarations are `overflow-wrap: normal` and `overflow-wrap: anywhere`.

---

## Budget

The CSS budget is **3**: 2 points for the selector and 1 for the declaration.

Other selectors or values, at-rules, escapes, nested rules, and `!important` are flagged and not accepted on completion. You can still run to experiment.

---

## The route

The label sits in a carrier with a solid bridge. The cyan line marks where the gem landing should begin.

Keep the full label visible; do not hide it.

---

## Inside the carrier

The fixed route is **50px wide**. Inside it, the carrier is an inline-block in normal flow. Its label sits above the **50px-wide** bridge; the gem landing follows the carrier.

The route keeps its children on one line, but the label permits wrapping.

---

## Align the landing

The carrier's width is automatic. The unbroken label makes it wider than the bridge, leaving a gap before the landing.

When the carrier is **50px wide**, its right edge and the landing meet the bridge at the cyan line.

---

## Hint 1

The bridge is solid, but the unbroken label makes its carrier wider than the bridge. The landing follows the carrier.

---

## Hint 2

Give the long label break opportunities. Watch the carrier shrink and the landing move toward the cyan line.

---

## Check the result

The landing should meet the bridge at the cyan line. Run again and check for the gem and portal.

This preview shows the completed route:

<iframe src="/gem-runner/en-US/text-images-and-backgrounds/07-01-word-wrap-rescue/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Word-Wrap Rescue completed route" width="520" height="250" loading="lazy"></iframe>
