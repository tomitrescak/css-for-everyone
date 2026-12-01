# Grouped Selector Route

The runner moves automatically. Give both bridges a solid border, collect the gem, and reach the portal.

Use one comma-separated rule for both bridge classes. Do not give the striped decoy a border.

---

## Watch the starter

The first bridge has a border; the second does not. Watch where the runner falls.

<iframe src="/gem-runner/en-US/selectors/01-21-grouped-selector-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: the runner falls after the first bridge" width="520" height="250" loading="lazy"></iframe>

---

## How the route works

In this game, solid borders support the runner. The striped decoy is normally passable, but a solid border turns its tall side into a wall.

These are game rules, not ordinary browser behavior.

---

## What you can edit

HTML is read-only. Edit CSS only.

Allowed selectors: `.west`, `.east`, and `*`. Each selector in a group must be one of these.

The only allowed declaration is:

```css
border: 3px solid #ffe27a;
```

Keep its value exactly as shown. Do not use at-rules, nested rules, or escaped characters.

---

## Count the CSS budget

The CSS budget is **5 points**:

- Two selectors × 2 points = 4.
- One shared declaration × 1 point = 1.
- Total: **5 points**.

Two separate rules repeat the declaration: 4 + 2 = 6 points. They can finish, but score below 100%.

---

## Check your work

Collect the gem, reach the portal within 10 seconds, and inspect your CSS: both selectors should share one declaration.

`*` also matches the decoy. If it gains a border, the runner meets a wall.

---

## Hints

Try first, then reveal a hint at a time.

<p class="fragment" data-fragment-index="0">1. The bridges have different class names.</p>
<p class="fragment" data-fragment-index="1">2. A comma lets two selectors share the same declaration.</p>
<p class="fragment" data-fragment-index="2">3. The universal selector also matches the striped decoy.</p>
