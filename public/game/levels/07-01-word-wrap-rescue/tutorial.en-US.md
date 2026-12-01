## A narrow row

```html
<div class="demo-row">
  <div class="demo-card">FestivalSuperLongName</div>
  <div class="demo-next">Next</div>
</div>
```

The row has limited width. The card and “Next” sit in normal inline flow.

---

## Supplied layout

```css
.demo-row {
  width: 110px;
  white-space: nowrap;
  font-size: 0;
}
.demo-card, .demo-next {
  display: inline-block;
  vertical-align: top;
  white-space: normal;
  font: 14px/16px monospace;
}
```

The row keeps its children together; text inside the card may wrap.

---

## How the card fits

This inline-block has an automatic width. It tries to fit the row, but an unbroken word gives it a minimum content width: without a break point, the word cannot become narrower by wrapping.

The following inline-block starts where the card ends, even if that is beyond the row.

---

## Predict

```html
<div class="demo-row">
  <div class="demo-card">FestivalSuperLongName</div>
  <div class="demo-next">Next</div>
</div>
```

<div class="qa question">Why can “Next” appear beyond the row when the name has no break point?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The unbroken name keeps the card wide; “Next” follows the card’s right edge.</div>

---

## Permit a break

```css [1|2|1-3]
.demo-card.wrap {
  overflow-wrap: anywhere;
}
```

When an otherwise unbreakable word cannot fit, the browser may break it across lines. No hyphen is inserted.

---

## Compare

The second card has the `wrap` class. Watch “Next” move left.

<div class="rendered-result">
  <style>
    .demo-row { width: 110px; white-space: nowrap; font-size: 0; }
    .demo-card, .demo-next {
      display: inline-block;
      vertical-align: top;
      white-space: normal;
      font: 14px/16px monospace;
    }
    .demo-card { background: #fff3c4; color: #24213d; }
    .demo-next { background: #ccecff; color: #24213d; }
    .demo-card.wrap { overflow-wrap: anywhere; }
  </style>
  <div class="demo-row"><div class="demo-card">FestivalSuperLongName</div><div class="demo-next">Next</div></div>
  <div class="demo-row"><div class="demo-card wrap">FestivalSuperLongName</div><div class="demo-next">Next</div></div>
</div>

---

## Clipping text

```html
<div class="notice">FestivalSuperLongName</div>
```

```css
.notice {
  width: 110px;
  white-space: nowrap;
  overflow: hidden;
}
```

The long name extends beyond the box. `overflow: hidden` clips the part outside it; the text still exists, but that part is not visible. It does not create line breaks.

---

## Wrapping versus hiding

<div class="qa question">Does hiding overflow make the full name wrap?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Hiding clips the overflow. Wrapping can show the full text on additional lines when there is room for them.</div>

---

## Why the card shrinks

`anywhere` adds break opportunities to the minimum-content size.

In this example, the inline-block can therefore shrink to the available row width. Its following neighbor moves left.
