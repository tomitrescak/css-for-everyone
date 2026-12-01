## Two kinds of line

A **border** is part of an element's box. An **outline** is drawn outside the border.

- An outline normally reserves no layout space. {.fragment .fade-up data-fragment-index="0"}
- It can overlap nearby content. {.fragment .fade-up data-fragment-index="1"}

---

## Festival notices

```html
<div class="notice">Doors open at 6</div>
<div class="notice outlined">Music starts at 7</div>
```

Both notices have the same box styles. The second gets an extra outline.

---

## Border first

```css [1|2-4|5-6|1-8]
.notice {
  box-sizing: border-box;
  width: 160px;
  padding: 8px;
  border: 2px solid #50357a;
  background: white;
  color: #241a30;
}
```

The 160px width includes the padding and border.

---

## Add the outline

```css [1|2|1-3]
.outlined {
  outline: 4px solid #b05a00;
}
```

The shorthand supplies **width**, **style**, and **color**. The orange line is outside the border.

---

## Predict

```html
<div class="notice">Doors open at 6</div>
<div class="notice outlined">Music starts at 7</div>
```

Both notices have `box-sizing: border-box` and `width: 160px`. The second has `outline: 4px solid #b05a00`.

<div class="qa question">Does the outlined notice have a wider border box?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Both border boxes are 160px wide; the outline is painted outside.</div>

---

## Observe

Both border boxes are 160px wide. The second has an orange outer line; it extends visually beyond the box without making its layout width wider.

<div style="box-sizing:border-box;width:160px;padding:8px;border:2px solid #50357a;background:white;color:#241a30;margin-bottom:12px">Doors open at 6</div>
<div style="box-sizing:border-box;width:160px;padding:8px;border:2px solid #50357a;outline:4px solid #b05a00;background:white;color:#241a30">Music starts at 7</div>

---

## Apply

```html
<div class="notice outlined">Music starts at 7</div>
<div class="notice">Food at 8</div>
```

The first notice has `outline: 4px solid #b05a00`.

<div class="qa question">If the outline becomes thicker, does it push the next notice away?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The outline can overlap nearby content instead.</div>

---

## A useful outline

> Outlines are useful focus indicators. Do not remove a focus indicator without providing another visible one.
{.info}
