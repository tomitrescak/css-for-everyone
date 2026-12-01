# Attribute Suffix Route

The runner moves automatically. Pair the orange teleport start with its destination, collect the gem, and reach the portal.

Keep the purple decoy a different color.

---

## How teleports work

The game pairs a start with exactly **one** end of the same non-transparent background color. The destination must have a solid ground top.

The destination, gem platform, and portal have solid, walkable tops. The decoy is above the chasm, off the route.

Two matching ends mean no destination. The chasm is too wide to cross on foot.

---

## Watch the starter

The start is orange, but its destination is transparent. Watch the runner fall.

<iframe src="/gem-runner/en-US/advanced-selectors/01-17-attribute-suffix-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: unpaired teleport and fall" width="520" height="250" loading="lazy"></iframe>

---

## Your edit

Inspect the read-only HTML. In CSS, change the selector to match both intended endpoints, but not the decoy.

Keep this supplied declaration:

```css
--route-color: #f08a24;
```

The level uses this supplied color variable to paint each selected teleport orange. You do not need to change it.

---

## Allowed selectors

Choose from these exact selectors:

```css
[data-route]
[data-route="start-link"]
[data-route="decoy-loop"]
[data-route$="-link"]
[data-route$="link"]
```

---

## Code limits

Only the supplied `--route-color: #f08a24` declaration is allowed. HTML is read-only.

Do not use other selectors, properties or values, at-rules such as `@media`, CSS escapes, or nested rules. You can group allowed selectors with a comma.

---

## Watch the paired route

Both intended endpoints are orange; the decoy stays purple. Watch the runner collect the gem.

<iframe src="/gem-runner/en-US/advanced-selectors/01-17-attribute-suffix-route/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Paired orange teleport, purple decoy, and gem" width="520" height="250" loading="lazy"></iframe>

---

## Budget and check

The CSS budget is **3**: one selector costs 2, one declaration costs 1. Two grouped selectors cost 5.

Check both endpoints and the decoy, then run. A portal win alone does not tell you which selector was used.

---

## Hints

Try first, then reveal a hint.

<p class="fragment" data-fragment-index="0">Compare the ends of <code>start-link</code> and <code>arrival-link</code>.</p>
<p class="fragment" data-fragment-index="1">The decoy also has <code>data-route</code>, so presence is too broad.</p>
<p class="fragment" data-fragment-index="2">An exact-value selector matches only one intended value.</p>
<p class="fragment" data-fragment-index="3"><code>$=</code> tests the end of a value.</p>
