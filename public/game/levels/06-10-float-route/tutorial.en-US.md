## A festival callout

```html
<div class="festival-story">
  <div class="callout">Free entry</div>
  <p>Visit for music, art and performances throughout the day.</p>
</div>
```

The callout comes before the paragraph in the HTML.

---

## Float the callout left

```css [1|2|3|4]
.festival-story { width: 280px; }
.callout {
  float: left;
  width: 90px;
}
```

The callout moves toward the left side of its containing block. Following text can wrap on its right.

---

## See the left float

The colors and spacing help distinguish the callout from the paragraph.

<div class="rendered-result">
<style>
.festival-story { width: 280px; min-height: 100px; padding: 8px; background: #fff; color: #17212b; font: 16px/1.35 sans-serif; }
.callout { float: left; width: 90px; padding: 4px; margin-right: 8px; background: #b7e5d7; color: #17212b; }
.festival-story p { margin: 0; }
</style>
<div class="festival-story"><div class="callout">Free entry</div><p>Visit for music, art and performances throughout the day. Bring a friend and explore the festival together.</p></div>
</div>

The first lines sit to the right of the callout; later text can continue beneath it.

With a right float, following text can wrap on the left when there is enough room.

---

## Predict the other side

```html
<div class="festival-story">
  <div class="callout">Free entry</div>
  <p>Visit for music, art and performances.</p>
</div>
```

<div class="qa question">If the callout floats right instead, where can the first lines of the following paragraph wrap?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">On the left of the callout, when there is enough room.</div>

---

## Float the callout right

```css [1|2|3|4]
.callout {
  float: right;
  width: 90px;
}
```

The callout moves toward the right side of its containing block.

---

## See the right float

The same festival text now wraps on the other side.

<div class="rendered-result">
<style>
.festival-story { width: 280px; min-height: 100px; padding: 8px; background: #fff; color: #17212b; font: 16px/1.35 sans-serif; }
.callout { float: right; width: 90px; padding: 4px; margin-left: 8px; background: #b7e5d7; color: #17212b; }
.festival-story p { margin: 0; }
</style>
<div class="festival-story"><div class="callout">Free entry</div><p>Visit for music, art and performances throughout the day. Bring a friend and explore the festival together.</p></div>
</div>

---

## What changed?

A floated box leaves normal block flow, but still affects nearby inline text. It does not disappear.

For the festival callout, `.callout { float: none; }` stops the float. The callout stays in normal block flow above the following paragraph.

<div class="qa question">Does <code>float: none</code> float the callout to either side?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The callout does not float.</div>

---

## On a website

Use floats for text wrapping around a callout or image. Modern Flexbox and Grid are generally better choices for whole-page layouts.
