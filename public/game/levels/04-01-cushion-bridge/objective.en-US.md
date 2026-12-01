# Mission

Press **Play** on the starter. The runner moves on its own.

Edit CSS to widen the narrow bridge with padding and reduce the portal's outside left margin. Collect the gem and reach the portal.

---

## Route and guards

- The worked slot is 116px wide; the bridge slot is 126px. Both stay in place.
- The bridge starts 36px wide: 30px of content plus two 3px borders.
- A fixed 24px landing margin adds to the portal's left margin.

---

## Route hazards

- Each platform contains a fixed `div.spike.padding-guard`: a red-striped hazard you cannot target.
- At 60px platform width the guard has no width; it grows when the platform gets wider. Touching an active guard is lethal.
- Solid borders support the runner; gaps can cause a fall.
- Red ground stops the runner. A raised platform can block it too; press Reset if it gets stuck.

---

## Your tools

HTML is read-only. Edit CSS only: compare `.worked` and `.bridge`, then reduce `#portal`'s 80px left margin.

The HTML budget is **94 points** (read-only); CSS budget is **16 points**. Each CSS selector costs 2 and each declaration costs 1. The starter uses 11; the intended solution uses 14.

---

## Boundaries

Only `.worked`, `.bridge`, and `#portal` selectors are allowed. Each selector in a group must be on that list.

Only `background-color`, `padding`, and `margin-left` are allowed. For `margin-left`, use exactly `0px`, `16px`, `24px`, `32px`, or `80px`, without `!important`. The other two properties may use `!important`.

The slots, landing, guards, and portal padding are fixed; the worked and bridge margins cannot move them.

---

## CSS rules

Write ordinary separate rules. No `@` rules, backslash escapes, or rules inside other rules. See **Rules** for the complete restrictions.

Over budget lowers the score; restricted CSS is rejected on completion.

---

## Diagnose the gaps

- Falling before the gem? The bridge needs more horizontal padding.
- Collecting the gem but falling later? Reduce the portal margin.
- A 60px-wide bridge is a tested safe target: it has 24px more width than the starter and no guard width.
- With the worked platform unchanged and the bridge at 60px, `0px`, `16px`, `24px`, and `32px` portal margins each completed this route with the gem. They make last gaps of 24–56px.

Deleting the portal declaration restores its starting margin; it does not close the gap.

---

## Observe the starter

The narrow bridge leaves too much space before the gem landing.

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-01-cushion-bridge/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Initial Cushion Bridge route" width="520" height="250" loading="lazy"></iframe>

---

## Check your route

The worked padding is a useful comparison. Try the bridge change and portal change separately, then together. The completed route collects 1 gem and reaches the portal.

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-01-cushion-bridge/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Solution Cushion Bridge route" width="520" height="250" loading="lazy"></iframe>
