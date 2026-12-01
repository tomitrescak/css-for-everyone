## Which width? {style="font-size:30px"}

A box has content, padding, and a border. `box-sizing` decides which of those a declared `width` measures.
{style="font-size:30px"}

<div class="qa question" style="font-size:30px !important">Does a box's margin belong to its declared width?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0" style="font-size:30px !important">No. Margin is outside the border box in either sizing model.</div>

---

## Two notices {style="font-size:30px"}

```html {style="font-size:26px"}
<div class="notice content">A</div>
<div class="notice border">B</div>
```

Both notices have the same declared width, padding, and border.
{style="font-size:30px"}

---

## Same dimensions {style="font-size:30px"}

```css [1-5|2-4|6|7] {style="font-size:26px"}
.notice {
  width: 120px;
  padding: 6px 10px;
  border: 2px solid #6c4da0;
}
.content { box-sizing: content-box; }
.border { box-sizing: border-box; }
```

Width measures the **content** in A and the **border box** in B.
{style="font-size:30px"}

---

## Predict {style="font-size:30px"}

Each notice declares 120px width, 10px padding per side, and a 2px border per side.
{style="font-size:30px"}

<div class="qa question" style="font-size:30px !important">What are their outer border-box widths?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0" style="font-size:30px !important">A: 144px (120 + 20 + 4). B: 120px; its content is 96px wide.</div>

---

## Observe {style="font-size:30px"}

<div class="rendered-result">
<style>
.notice-demo {
  width: 120px;
  padding: 6px 10px;
  border: 2px solid #6c4da0;
  background: #fff3c4;
  color: #24213d;
}
.demo-content { box-sizing: content-box; }
.demo-border { box-sizing: border-box; }
</style>
<div class="notice-demo demo-content">A</div>
<div class="notice-demo demo-border">B</div>
</div>

Look at the right borders: A extends 24px farther than B.
{style="font-size:30px"}

---

## A qualification {style="font-size:30px"}

For these explicitly sized boxes, `border-box` fits padding and border inside the width; `content-box` adds them outside it. The choice also affects declared height.
{style="font-size:30px"}

The initial value is `content-box`, but a stylesheet can set `border-box`. Content cannot shrink below zero if padding and border exceed the declared width.
{style="font-size:30px"}

---

## Apply the idea {style="font-size:30px"}

Imagine changing B to `content-box`, leaving its dimensions alone.
{style="font-size:30px"}

<div class="qa question" style="font-size:30px !important">What changes: the declared width, or the outer width?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0" style="font-size:30px !important">The declared width stays 120px; the outer width becomes 144px.</div>
