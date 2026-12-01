# Not Selector Route

The runner moves automatically. Repair all three `.patch` platforms, collect both gems, and reach the portal.

Leave the striped `.decoy` without a solid border.

---

## Watch the starter

The starter repairs every `.patch`, including the decoy. Watch the runner reach the striped wall.

<iframe src="/gem-runner/en-US/advanced-selectors/01-22-not-selector-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner meets the striped wall" width="520" height="250" loading="lazy"></iframe>

---

## How the route works

In this game, solid borders support the runner. The striped decoy overlaps the route: it is passable without a solid border, but a solid border makes its tall side a wall.

Before your rule, all four `.patch` blocks have non-solid borders. Fixed styles do not override the allowed border declaration.

<div class="qa question">If your rule excludes the decoy, will it become a wall?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. It keeps its non-solid border. Use Options → Highlight solid borders to check the platforms and decoy.</div>

The runner automatically steps up the final 18px rise.

---

## What you can edit

HTML is read-only. Edit CSS only.

Allowed selectors: `.patch` and `.patch:not(.decoy)`.

The only allowed declaration is:

```css
border: 3px solid #ffe27a;
```

Keep its value exactly as shown. At-rules, nested rules, and escapes are not allowed.

---

## Check your work

Keep the CSS within **3 points**: one selector costs 2, and one declaration costs 1.

The three platforms should have solid borders; the striped decoy should not. Collect both gems and reach the portal within 10 seconds at normal speed.

The tested solution took about **4.1 seconds** at normal speed. Check your run's time in the results; timing can vary.

---

## Hints

Try first, then reveal one hint at a time.

- All three platforms and the striped decoy share `patch`. {.fragment .fade-up data-fragment-index="0"}
- The decoy also has a second class. {.fragment .fade-up data-fragment-index="1"}
- Add a `:not()` condition to the shared class selector. {.fragment .fade-up data-fragment-index="2"}
