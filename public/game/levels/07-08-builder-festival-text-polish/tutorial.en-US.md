## Shadow the letters

`text-shadow` paints a shadow behind text and its decorations. It does not change the words or shadow the surrounding box.

```html
<h2 class="notice-title">Evening music</h2>
```

```css
.notice-title {
  color: #24213d;
  text-shadow: 1px 2px 3px #8b4960;
}
```

---

## Read the value

```css [1|2|3|1-4]
.notice-title {
  color: #24213d;
  text-shadow: 1px 2px 3px #8b4960;
}
```

`1px` moves the shadow right; `2px` moves it down. `3px` blurs it. The last value gives its color.

A negative offset moves in the opposite direction. Blur cannot be negative.

---

## Predict

<div class="qa question">If the second offset changes from 2px to -2px, where does the shadow move?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Up instead of down; the first offset still moves it right.</div>

---

## Compare the web example

The upper heading has no shadow. The lower heading uses the example's shadow; look behind the letters.

<div class="shadow-demo">
  <style>
    :scope { background: #fff8e8; padding: 8px; }
    h2.plain-title.plain-title.plain-title,
    h2.notice-title.notice-title.notice-title {
      color: #24213d;
      margin: 4px;
      font: bold 24px Arial, sans-serif;
    }
    h2.notice-title.notice-title.notice-title { text-shadow: 1px 2px 3px #8b4960; }
  </style>
  <h2 class="plain-title">Evening music</h2>
  <h2 class="notice-title">Evening music</h2>
</div>

---

## Keep the words readable

Use a readable text color against its background **without relying on the shadow**. A strong or blurry shadow can make letters harder to read.

<div class="qa question">Does a matching screenshot prove everyone can read the heading?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Visually check the text against its background, including with the effect removed. A visual check alone does not establish compliance with a contrast standard.</div>

---

## Apply it

Apply a subtle shadow to a heading. Compare the text with and without the effect at narrow and wide sizes; make sure the words remain readable.
