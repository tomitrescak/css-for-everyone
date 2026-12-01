## An image

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

The class lets CSS select this image.

---

## Soften its appearance

```css [1|2|1-3]
.photo {
  filter: blur(4px);
}
```

`filter` changes how the element is rendered. `blur(4px)` softens its pixels.

---

## Compare

<div style="display:flex;gap:24px">
  <div>Original<br><img src="/tiles/bg-3.png" alt="Original landscape" style="width:220px;height:120px;object-fit:cover;max-width:none"></div>
  <div>Blurred<br><img src="/tiles/bg-3.png" alt="The same landscape blurred" style="width:220px;height:120px;object-fit:cover;max-width:none;filter:blur(4px)"></div>
</div>

The second image looks softer; the source image file is unchanged. {.fragment .fade-up data-fragment-index="0"}

---

## Choose a radius

A larger non-negative length produces more blur; `blur(0)` produces none.

```css
.photo { filter: blur(8px); }
```

Percentages and negative blur lengths are invalid.

---

## Predict

<div class="qa question">What happens if blur(4px) becomes blur(0)?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The blur has no visible effect. The original image file remains unchanged.</div>

---

## Apply

A filter changes rendered appearance, not the element's layout size.

When a picture looks different, inspect the element and its styles before assuming its underlying box changed.
