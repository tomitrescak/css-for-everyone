## A maximum is a limit

```html
<div class="card">Festival news</div>
```

```css [1|2|3|1-4]
.card {
  width: 320px;
  max-width: 100%;
}
```

The card requests 320px. Its maximum is its containing block's width.

---

## Predict two widths

```html
<div class="card">Festival news</div>
```

```css
.card { width: 320px; max-width: 100%; }
```

Assume no padding, borders, margins, or minimum width.

<div class="qa question">How wide is the card in a 180px parent? In a 400px parent?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">180px in the narrow parent; 320px in the wide parent. The requested width still limits it in the wider parent.</div>

---

## Compare the web example

With the same CSS:

- Parent **180px** → maximum 180px → card **180px**.
- Parent **400px** → maximum 400px → card **320px**.

A maximum can shrink a requested width. It does not force a smaller width to grow.

---

## See the two widths

The colored cards use `width: 320px; max-width: 100%`. Their outlined parents are 180px and 400px wide.

<div class="rendered-result">
  <div style="width: 180px; outline: 2px solid white; margin-bottom: 12px;"><div style="box-sizing: border-box; width: 320px; max-width: 100%; background: #6652a5;">180px card</div></div>
  <div style="width: 400px; max-width: 100%; outline: 2px solid white;"><div style="box-sizing: border-box; width: 320px; max-width: 100%; background: #6652a5;">320px card</div></div>
</div>

The wide parent has space left over. The narrow card fills its parent.

---

## Side-by-side flow

```html
<div class="panel">News</div><div class="next">Next</div>
```

```css
.panel, .next { display: inline-block; }
.panel { width: 120px; }
.next { width: 60px; }
```

The inline-block boxes sit side by side when there is room. Without this arrangement, plain `div` elements normally appear on separate lines.

---

## Move the following box

```html
<div class="panel">News</div><div class="next">Next</div>
```

```css
.panel, .next { display: inline-block; }
.panel { width: 120px; }
.next { width: 60px; }
```

There is no whitespace between the two elements.

<div class="qa question">If the panel becomes 80px wide, where does the next box move?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Its left edge moves 40px left, as long as both boxes remain on the same line.</div>

---

## Check real layouts

These are two ordinary web layout cases, not two game-frame sizes. Test real pages at different widths and zoom levels; a maximum alone does not guarantee that all content fits.
