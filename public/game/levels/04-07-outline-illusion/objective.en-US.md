## Mission

Press **Play**. The runner moves by itself. Repair the outlined bridge, collect the gem, and reach the portal.

---

## Route rules

Solid borders support the runner. The bright outline is decoration, not a game collider.

After the bridge, the runner automatically climbs a solid step up to 20px high.

---

## Watch the starter

The outlined bridge looks ready, but watch the runner fall through it.

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-07-outline-illusion/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner falls through the outlined bridge" width="520" height="250" loading="lazy"></iframe>

---

## Code rules

HTML is read-only. Edit the bridge's CSS; its bright outline is fixed.

Allowed selectors: `.bridge` and `#bridge`.

---

## Allowed declarations

- `border-top: 0 solid #251d4b`
- `border-top: 3px solid #251d4b`
- `border: 3px solid #251d4b`

Other values and `!important` are not allowed.

---

## CSS budget

The CSS budget is **6 points**: 2 per selector and 1 per declaration. Use ordinary rules: no at-rules, nested rules, or escapes.

Restrictions reject a completed run; exceeding the budget lowers the score.

---

## Try it

Run the starter, then compare the outlined bridge with the outlined, solid platform before it. Try a repair before opening the hints.

---

## Hint 1: look

The outline surrounds the bridge, but it does not give the runner a surface.

---

## Hint 2: compare

Look at the bridge's `border-top`: its width is zero.

---

## Hint 3: repair

Give that top border a non-zero solid width. Keep its dark color.

---

## Check

Run again. The bridge should support the runner; the runner should climb to the gem and enter the portal.

Use **Highlight solid borders** in Options to inspect the supporting edges.
