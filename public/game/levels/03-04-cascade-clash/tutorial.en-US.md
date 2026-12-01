## When rules compete

Specificity helps the browser choose between declarations for the same property on the same element.

Here we compare ordinary, unlayered author rules of equal importance.

---

## Two matching rules

```html
<div class="notice">Library hours</div>
```

```css
.notice { color: gold; }
div { color: white; }
```

<div class="qa question">Which color will the notice be?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Gold. Both selectors match, but the class selector is more specific than the type selector.</div>

---

## See the notice

The same rules render the notice in gold:

<div class="rendered-result"><style>.notice { color: gold; } div { color: white; }</style><div class="notice">Library hours</div></div>

The `div` rule also matches the notice; matching alone does not make it win.

---

## Why gold wins

The `.notice` and `div` selectors both match the notice. In this example, the more specific class selector wins, even though the type rule appears later.

---

## Reuse a notice class

A website can use one class for notices made from different HTML elements. The type selector applies only to the `div`.

<div class="rendered-result"><style>.notice { color: gold; } div { color: white; }</style><div class="notice">Library hours</div><article class="notice">Holiday schedule</article></div>

Both notices are gold: `.notice` matches both, while `div` matches only the first.

---

## Apply the rule to a website

With equal importance in the same ordinary, unlayered author stylesheet, the class selector wins over a type selector when both set different values for the same property on one element—even when the type rule comes later.

Use a type selector for a broad tag-based style and a class selector for a specific component style. Check that both selectors match the same element before comparing their specificity.
