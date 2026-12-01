## Give lines room

`font-size` sets the size used for text. `line-height` sets the preferred height of each line box.

More line height generally puts more space between lines of text. {.fragment}

---

## A web notice

```html
<div class="notice">
  Lantern walk<br>
  Meet at dusk
</div>
```

`<br>` starts a new line. The notice has two lines.

---

## Set the line height

```css [1|2|3|1-4]
.notice {
  font-size: 16px;
  line-height: 1.25;
}
```

The unitless `1.25` is multiplied by the element's font size: here, **20px per line**.

---

## Predict

<div class="qa question">At 16px font size, what line height does <code>1.75</code> produce?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">28px per line: 16 × 1.75.</div>

---

## Compare the notice

The same two lines use `1.25` on the left and `1.75` on the right.

<div style="display:flex;gap:40px;font-size:16px">
  <div style="line-height:1.25">Lantern walk<br>Meet at dusk</div>
  <div style="line-height:1.75">Lantern walk<br>Meet at dusk</div>
</div>

The second notice has more space between its lines. {.fragment}

---

## Content can size its box

An auto-height box can grow when its lines need more height. A fixed-height box may not: text can overflow or be clipped instead. {.fragment}

A unitless value scales with the element's font size. For ordinary paragraph content, a line height of at least `1.5` can improve readability.
