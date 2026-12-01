## Mission

Press **Play**. The runner moves automatically. Repair the bright bridge, collect both gems, and reach the portal.

---

## Route rules

A solid border supports the runner. An outline is decoration, **not a collider**.

The bridge's underside is fixed as non-solid, even when using the `border` shorthand.

---

## Step and jump

The runner automatically climbs the 18px solid step. The brown block then launches it across the gap toward the next bordered platform.

---

## Watch the starter

Watch the runner cross the comparison platform, then fall through the outlined bridge.

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-10-outline-illusion/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner falls through the outlined bridge" width="520" height="250" loading="lazy"></iframe>

---

## Code rules

HTML is read-only. Edit CSS using either `.bridge` or `#bridge`.

The bridge's visible outline is fixed scaffolding unless you choose one of the permitted outline declarations.

---

## Exact allowed declarations

Use only these exact property/value spellings:

```css
border-top: 0 solid #251d4b;
border-top: 3px solid #251d4b;
border: 3px solid #251d4b;
outline: 4px solid #ffdc61;
outline: 8px solid #ffdc61;
```

Other values, `!important`, at-rules, nested rules, and CSS escapes are not allowed.

---

## Budget

The CSS budget is **4 points**. Each selector costs 2 points and each declaration costs 1. One selector with one declaration costs 3.

HTML is read-only and does not contribute to the player's budget score. Exceeding the CSS budget reduces the budget score.

---

## Hint: compare

The outlined platform before the bridge has a solid supporting border. The bridge has an outline, but its top border has zero width.

---

## Hint: repair

Give the bridge a permitted nonzero solid top border. Making the outline thicker by itself will not support the runner.

---

## Check

Run again: collect both gems and reach the portal. In Options, use **Highlight solid borders** to inspect the supporting edges.
