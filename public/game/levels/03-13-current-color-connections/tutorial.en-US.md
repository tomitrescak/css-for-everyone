## A reusable color

`color` sets text color. A child normally inherits it unless a rule gives that child another `color`.

`currentColor` lets another color-accepting property use the **same element's computed `color`**.

---

## Two notices

```html
<div class="ocean"><div class="badge">Ocean notice</div></div>
<div class="berry"><div class="badge">Berry notice</div></div>
```

```css [1|2|3]
.ocean { color: navy; }
.berry { color: purple; }
.badge { border: 3px solid currentColor; }
```

Each badge inherits its parent's text color; its border uses that same color.

---

## Preview the notices

<div class="rendered-result">
<style>
.ocean { color: navy; }
.berry { color: purple; }
.badge { border: 3px solid currentColor; }
</style>
<div class="ocean"><div class="badge">Ocean notice</div></div>
<div class="berry"><div class="badge">Berry notice</div></div>
</div>

One border is navy and the other purple, even though both badges use the same border declaration.

---

## Predict an override

Suppose a badge also has `color: teal`.

<div class="qa question">Which color does its currentColor border use?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Teal: currentColor uses the badge's own computed color. A direct color declaration can replace an inherited color.</div>

---

## Beyond borders

`currentColor` can also be used as a value for `background-color`.

A background matching its text can make text unreadable. On a real page, use that combination only where text remains readable—for example, on a decorative, text-free shape.
