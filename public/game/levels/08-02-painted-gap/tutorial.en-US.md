## Change an image's appearance

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

```css [1|2|1-3]
.photo {
  filter: grayscale(100%);
}
```

`filter` applies a graphical effect to the rendered element.

---

## Compare

<div style="display:flex;gap:24px;align-items:flex-start">
  <div>Original<br><img src="/tiles/bg-3.png" alt="Original landscape in color" style="width:220px;height:120px;object-fit:cover;max-width:none"></div>
  <div>Grayscale<br><img src="/tiles/bg-3.png" alt="The same landscape in grayscale" style="width:220px;height:120px;object-fit:cover;max-width:none;filter:grayscale(100%)"></div>
</div>

`grayscale(0%)` leaves the original colors unchanged; `grayscale(100%)` makes the picture grayscale.

The original image file is unchanged. {.fragment .fade-up}

---

## Predict a change

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

<div class="qa question">A color picture uses grayscale(0%). What changes if its rule becomes grayscale(100%)?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The displayed picture becomes grayscale. The source file stays unchanged.</div>

---

## Predict

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

<div class="qa question">What will grayscale(0%) do to the picture?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">It leaves the picture's colors unchanged. At 100%, the picture is fully grayscale.</div>

---

## Apply the idea

A filter changes how an element is rendered; it does not edit the source image file.

Try predicting the appearance before inspecting the result.
