## An image

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

---

## Apply a mask

```css [1|2|1-3]
.photo {
  mask-image: linear-gradient(to right, black, transparent);
}
```

This gradient uses alpha: opaque areas reveal the image; transparent areas hide it.

---

## Compare

<div style="display:flex;gap:24px;align-items:flex-start">
  <div>Original<br><img src="/tiles/bg-3.png" alt="Original landscape" style="width:220px;height:120px;object-fit:cover;max-width:none"></div>
  <div>Masked<br><img src="/tiles/bg-3.png" alt="Landscape fading toward the right" style="width:220px;height:120px;object-fit:cover;max-width:none;mask-image:linear-gradient(to right,black,transparent)"></div>
</div>

The source image file is unchanged. {.fragment .fade-up}

---

## Predict

```html
<img class="photo" src="/tiles/bg-3.png" alt="Landscape">
```

<div class="qa question">Does the opaque black end hide this image?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. In this alpha mask, opaque black reveals the image; transparent hides it.</div>

---

## Appearance and layout

A mask changes rendered appearance without moving or resizing the element's layout box.

<div class="qa question">If the image fades, does its layout box become narrower?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Its box stays the same size.</div>

---

## A parent and child

```html
<div class="row">
  <div class="card">Card</div>
</div>
```

`.row` is the parent. Its child is `.card`.

---

## A bottom-aligned flex row

```css [1|2-4|5|7-10]
.row {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  height: 100px;
}
.card {
  height: 28px;
  margin-bottom: 60px;
}
```

The parent makes a flex row; `align-items: flex-end` aligns its child toward the bottom.

---

## Compare the bottom margin

<div style="display:flex;gap:24px">
  <div>60px below<div style="display:flex;flex-direction:row;align-items:flex-end;width:190px;height:100px;box-shadow:inset 0 0 0 2px #a9dceb"><div style="width:100px;height:28px;line-height:28px;text-align:center;color:white;background:#382a65;margin-bottom:60px">Card</div></div></div>
  <div>0px below<div style="display:flex;flex-direction:row;align-items:flex-end;width:190px;height:100px;box-shadow:inset 0 0 0 2px #a9dceb"><div style="width:100px;height:28px;line-height:28px;text-align:center;color:white;background:#382a65;margin-bottom:0px">Card</div></div></div>
</div>

Changing the child's bottom margin from `60px` to `0px` leaves less space below it, so its box sits lower.
