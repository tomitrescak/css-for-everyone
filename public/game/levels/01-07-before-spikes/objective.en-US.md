# Before the Spikes

Use a class selector with `::before` to remove the generated spikes while keeping their ground block walkable. Run the level and reach the portal.

Edit CSS; the HTML is read-only. The runner moves automatically.

The CSS `order` property changes the visual order of items in a flex or grid layout. Here, it could move a block along the route.

---

## Selector rules

- Use a class to identify which element's pseudo-element to target. Bare `::before` and `:before` are forbidden.
- Element selectors such as `div` and the universal selector `*` are not allowed.
- Do not use `:nth-child()`, `:not()`, or `:has()` in a selector.

---

## Property and budget rules

- Keep the ground size unchanged: `height` and `--block-width` are restricted.
- `display`, `position`, `transform`, and `width` are also restricted.
- Do not use `order` to rearrange the route.
- The CSS budget is 3 points: one selector (2 points) and one declaration (1 point).

Success means the spikes are gone, the solid ground remains walkable, and the runner reaches the portal.

---

## The danger

In Gem Runner, touching raised spikes ends the run. The game derives this hazard from the block's generated `::before` content.

This collision behavior is a game rule, not a browser CSS rule.

---

## Try it yourself

Run the starter and inspect the CSS. Change the selector, then run again.

Aim for one class-based selector and the existing declaration. The configured HTML budget is 38, but HTML is marked read-only and is not part of this task.

The HTML editor is read-only, and keyboard edits are blocked. Do not edit the HTML; if it changes accidentally, reload the level to restore the starter.

---

## Hints

Try independently first. Reveal hints one at a time.

<p class="fragment" data-fragment-index="0">1. Look at the <code>.spikes</code> rule.</p>
<p class="fragment" data-fragment-index="1">2. It selects the ground element; its spikes are generated separately.</p>
<p class="fragment" data-fragment-index="2">3. Target the pseudo-element instead, retaining the declaration.</p>
<p class="fragment" data-fragment-index="3">4. Verify the spikes disappear, the ground remains, and the runner reaches the portal.</p>
<p class="fragment" data-fragment-index="4">5. Simplify to one selector and the existing declaration.</p>
