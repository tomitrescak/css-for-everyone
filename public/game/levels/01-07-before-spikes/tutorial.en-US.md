# A generated beginning

You know class selectors. A pseudo-element lets CSS target a generated part of a matched element instead of the element itself.

---

## A festival label

```html
<span class="festival-label">Open studio</span>
```

```css
.festival-label::before {
  content: "★ ";
}
```

`.festival-label` matches the span; `::before` targets its generated beginning.

---

## Predict the label

<div class="qa question">

What appears before the text? Does it add an HTML node?

</div>

<div class="fragment rendered-result" data-fragment-index="0">
<style>
.festival-label::before { content: "★ "; }
</style>
<span class="festival-label">Open studio</span>
</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">

A star appears before “Open studio”. No HTML node is added: CSS generates a box.

</div>

---

## Element or pseudo-element?

`::before` generates a box as the first child of the originating element for rendering. The original HTML stays the same.

`content: none` prevents that pseudo-element from being rendered. A declaration on the element itself does not select its `::before`.

---

## Use decoration carefully

Generated content is useful for decoration. Screen readers do not reliably announce it, so put essential information in HTML.

Use the modern double colon `::before`; browsers also accept the older `:before`.

---

## Keep the route focused

The CSS `order` property changes the visual order of items in a flex or grid layout. In this level it could move a block along the route. Do not use `order` to rearrange the route.

Select the generated `::before` instead of changing the ground's size. This level also restricts `display`, `position`, `transform`, `width`, and `height`.

The base CSS uses `--block-width` to size blocks. A custom property (CSS variable) starts with `--`; do not change this one.

---

## Identify the target

Use a class to identify which element's pseudo-element to target. Bare `::before` and `:before` are forbidden: they target generated beginnings broadly.

Element selectors such as `div`, the universal selector `*`, and the pseudo-classes `:nth-child()`, `:not()`, and `:has()` are also restricted.

Class-based alternatives such as `.block::before` or `.l::before` are allowed. The CSS budget is 3 points: one selector plus one declaration.

---

## Keep the HTML unchanged

The HTML editor is read-only, and keyboard edits are blocked. Do not edit the HTML; reload the level if it changes accidentally.

---

## Watch the starter

The spikes sit above a solid ground block. Watch where the autonomous runner stops.

<iframe src="/gem-runner/en-US/advanced-selectors/01-07-before-spikes/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: runner encounters raised spikes" width="520" height="250" loading="lazy"></iframe>

---

## Apply the idea

In the Objective, inspect the existing rule. Decide whether it targets the ground element or the generated part.

Change the selector, keep the declaration, and run. Check both the ground and the portal.
