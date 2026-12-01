## Give a box a size

A CSS `width` sets horizontal size; `height` sets vertical size.

`px` means CSS pixels: `180px` is a fixed length, not a percentage.

---

## A festival sign

```html
<div class="sign">Art Day</div>
```

```css [1|2|3|4|1-5]
.sign {
  width: 180px;
  height: 72px;
  background: lavender;
}
```

The sign is 180 CSS pixels wide and 72 high.
{.fragment .fade-up data-fragment-index="0"}

---

## What does the size include?

```css
.sign {
  box-sizing: border-box;
  width: 180px;
  height: 72px;
  padding: 8px;
  border: 2px solid purple;
}
```

With `border-box`, the padding and border fit **inside** these dimensions.

---

## Predict the outer size

A sign uses `border-box`, width `180px`, height `72px`, padding `8px` and a `2px` border on every side.

<div class="qa question">What are its outer border-box width and height?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">180px by 72px. The padding and border are included.</div>

---

## Compare sizing modes

Keep the same dimensions, padding and border, but change:

```css
.sign {
  box-sizing: content-box;
}
```

The content is 180px by 72px. Padding and borders add 20px to each dimension, so the outer box is **200px by 92px**.

---

## See both signs

Both signs declare 180px by 72px, with 8px padding and a 2px border. The second is larger outside.

<div class="sign-demo">
  <style>
    .sign-demo .sample { width: 180px; height: 72px; padding: 8px; border: 2px solid purple; background: lavender; color: #221033; margin: 8px; }
    .sign-demo .border { box-sizing: border-box; }
    .sign-demo .content { box-sizing: content-box; }
  </style>
  <div class="sample border">border-box</div>
  <div class="sample content">content-box</div>
</div>

---

## Be careful with fixed sizes

A fixed height does not grow to fit longer text: content can overflow. A fixed width can also be too wide for a small screen.

The browser normally uses `content-box` for a `div`; a stylesheet can change it.
