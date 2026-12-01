## A bounded width

```html
<div class="container">
  <div class="sample">Notice</div>
</div>
```

```css [1|2-4|1-4]
.container { width: 200px; }
.sample {
  width: clamp(60px, 50%, 160px);
}
```

`clamp(minimum, preferred, maximum)` uses the preferred value when it lies between the bounds. Otherwise it uses the appropriate bound.

---

## Predict a width

```css
.container { width: 200px; }
.sample { width: clamp(60px, 50%, 160px); }
```

The sample is a `div` inside the container; its `50%` refers to the container's width.

<div class="qa question">How wide is the sample?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">100px: 50% of 200px is 100px, between the 60px and 160px bounds.</div>

---

## See the bounds

Each bar uses `width: clamp(60px, 50%, 160px)`. Its purple container is 100px, 200px, or 400px wide.

<div class="rendered-result">
<style>
.example-container { background: #e6d9ff; margin: 8px 0; }
.example-bar { width: clamp(60px, 50%, 160px); background: #624b98; height: 18px; }
</style>
<div class="example-container" style="width:100px"><div class="example-bar"></div></div>
<div class="example-container" style="width:200px"><div class="example-bar"></div></div>
<div class="example-container" style="width:400px"><div class="example-bar"></div></div>
</div>

The bars are 60px, 100px, and 160px: the first and last hit a bound.

---

## Viewport and root units

`1vw` is 1% of the viewport's width, not the container's width. `1rem` follows the root element's font size.

```css
.example-heading {
  font-size: clamp(1.25rem, 1rem + 1vw, 2.5rem);
}
```

The three values are compatible lengths. Put spaces on both sides of `+`.

---

## Predict a heading

A heading uses `clamp(1.25rem, 1rem + 1vw, 2.5rem)`. Its viewport is 800px wide and its root font size is 16px.

The preferred value is `16px + 8px = 24px`; the bounds are 20px and 40px.

<div class="qa question">Which size is used: 20px, 24px, or 40px?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">24px, because the preferred value lies between the two bounds.</div>

---

## Text and zoom

Relative `rem` bounds and a `rem` term in the preferred value help text respond to reader settings and zoom.

> A fluid formula alone does not guarantee accessible resizing. Test enlarged text and check that content remains readable and usable.
{.warning}
