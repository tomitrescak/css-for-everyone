## Intrinsic dimensions

An image can have its own natural, or **intrinsic**, dimensions. This postcard is 300 × 150px: twice as wide as it is tall.

<img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="A wide postcard with a circle near each end" style="display:block;align-self:flex-start;width:auto;height:auto;max-width:none;max-height:none;margin:0">

---

## Resize proportionally

```css
.proportional {
  width: 150px;
  height: auto;
}
.stretched {
  width: 150px;
  height: 150px;
}
```

`height: auto` keeps this image's ratio: 150 × 75px. Fixing both dimensions to 150px makes it square.

---

## See the difference

<div style="display:flex;gap:24px;align-items:flex-start">
  <div>150 × 75: proportional
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Proportional postcard" style="display:block;width:150px;height:auto;max-width:none;max-height:none;margin:0">
  </div>
  <div>150 × 150: stretched
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Postcard stretched into a square" style="display:block;width:150px;height:150px;object-fit:fill;max-width:none;max-height:none;margin:0">
  </div>
</div>

The circles become ovals in the stretched version. {.fragment}

---

## Percentages use the parent

Both pictures use `width: 80%; height: auto`. Their containing blocks are different widths.

<div style="display:flex;gap:18px;align-items:flex-start">
  <div style="width:200px;flex:none">200px parent
    <div style="width:200px;outline:2px solid #fff">
      <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Postcard 160 pixels wide" style="display:block;width:80%;height:auto;max-width:none;max-height:none;margin:0">
    </div>
  </div>
  <div style="width:300px;flex:none">300px parent
    <div style="width:300px;outline:2px solid #fff">
      <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Postcard 240 pixels wide" style="display:block;width:80%;height:auto;max-width:none;max-height:none;margin:0">
    </div>
  </div>
</div>

The pictures are 160px and 240px wide, respectively.

---

## A maximum, not a command

```css [1|2|3|1-4]
.postcard {
  max-width: 80%;
  height: auto;
}
```

`max-width` limits the used width. It does **not** make a smaller image grow to the limit.

---

## See the maximum

Both images request 120px width and use the rule above.

<div style="display:flex;gap:24px;align-items:flex-start">
  <div>200px parent; cap 160px
    <div style="width:200px;outline:2px solid #fff">
      <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" width="120" alt="Postcard remains 120 pixels wide" style="display:block;max-width:80%;height:auto;max-height:none;margin:0">
    </div>
  </div>
  <div>100px parent; cap 80px
    <div style="width:100px;outline:2px solid #fff">
      <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" width="120" alt="Postcard shrinks to 80 pixels wide" style="display:block;max-width:80%;height:auto;max-height:none;margin:0">
    </div>
  </div>
</div>

Left stays 120px; right shrinks to 80px. Both retain their proportions.

---

## A different tool: image fit

For an image with a **fixed 120 × 120px box**:

```css
.contain { width: 120px; height: 120px; object-fit: contain; }
.cover   { width: 120px; height: 120px; object-fit: cover; }
```

`contain` fits the whole picture inside. `cover` fills the box and may crop. Neither changes the box's outer dimensions.

---

## See contain and cover

<div style="display:flex;gap:28px">
  <div>contain: whole picture
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Whole postcard with space above and below" style="display:block;width:120px;height:120px;object-fit:contain;background:#fff;max-width:none;max-height:none;margin:0">
  </div>
  <div>cover: cropped edges
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Postcard fills the square with its edges cropped" style="display:block;width:120px;height:120px;object-fit:cover;background:#fff;max-width:none;max-height:none;margin:0">
  </div>
</div>

---

## Check the cap

<div class="qa question">A 120px picture has an 80% maximum in a 200px parent. How wide is it?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">120px: the 160px maximum does not enlarge it.</div>

---

## Check the ratio

<div class="qa question">A 300 × 150px picture becomes 160px wide with height auto. How tall is it?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">80px: its 2:1 width-to-height ratio stays the same.</div>
