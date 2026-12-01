## Cascade Clash

Run the starter before opening the hints. Watch the bridge and gem.

<iframe src="/gem-runner/en-US/css-foundations/03-04-cascade-clash/embed/?version=initial&amp;speed=1&amp;delay=2500" title="Starter route preview" width="520" height="250" loading="lazy"></iframe>

---

## Your mission

Make both required bridges solid, collect the gem, and reach the portal. The first bridge is a `div`; the second is a `section`. The striped overhead barrier shares `.block` and `.xxl` with route elements, but is not a bridge: leave its dashed border passable. If a broad rule makes it solid, its sides block the runner.

The runner moves automatically. Neither bridge is ground: each needs a solid top border to support the runner. The decoy is part of the safe route and is already supported by the `div` rule. These are game collision rules, not browser semantics.

HTML is read-only. The editable CSS uses the **6-point** budget. The intended fix is to resolve the supplied `border-style` conflict; do not change the layout. For practice, keep the `.bridge` and `div` declarations separate: a grouped selector could make the route work without showing which competing declaration wins. The game checks the route and budget, not whether those separate declarations remain, so completion alone cannot prove the cascade concept.

Level styling fixes the barrier's display, position-related transforms, border width, and dashed border, and fixes the portal's transforms against common overrides. These are level-local guardrails, not a guarantee against every possible CSS override. The editor also rejects literal selectors containing `.block`, attribute selectors, or `#start`, and blocks `@import`, `@layer`, and `@scope`; selector checks may miss escaped spellings. Those restrictions do not enforce the intended source edit.

---

## Hint 1

On the gem bridge, compare the two matching border rules. The second, `section` bridge also shows why a `div`-only repair would be incomplete.

---

## Hint 2

The gem bridge is a `div`, so both selectors match it. The `.bridge` class selector is more specific, so its dotted value wins there. The second bridge is a `section`: it matches `.bridge`, but not the `div` type selector.

---

## Hint 3

Change the `.bridge` rule's `border-style` value. Keep the generic `div` rule so the decoy remains solid, and run again.

---

## Check your route

Both required bridges and the decoy should be solid, the striped barrier should remain dashed, and the runner should collect the gem and reach the portal.
