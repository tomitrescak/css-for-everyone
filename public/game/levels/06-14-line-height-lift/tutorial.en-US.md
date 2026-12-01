## Give lines room

`font-size` sets the size used for text. `line-height` sets the preferred height of each line box in horizontal text.

More line height generally gives successive lines more breathing room. {.fragment}

---

## A festival notice

```html
<div class="notice compact">Lantern walk<br>Meet at dusk</div>
<div class="notice roomy">Lantern walk<br>Meet at dusk</div>
```

`<br>` starts a new line. Each notice has two lines.

---

## Choose line heights

```css [1|2|3|1-3]
.notice { font-size: 16px; }
.compact { line-height: 1.25; }
.roomy { line-height: 1.75; }
```

A unitless number multiplies the element's font size. The compact notice uses **20px per line**: 16 × 1.25.

---

## Predict

<div class="qa question">At 16px font size, what line height does 1.75 produce?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">28px per line: 16 × 1.75.</div>

---

## Compare the notices

The compact notice uses `1.25`; the roomy notice uses `1.75`.

<div class="rendered-result" style="display:flex;gap:40px">
  <div style="font-size:16px;line-height:1.25">Lantern walk<br>Meet at dusk</div>
  <div style="font-size:16px;line-height:1.75">Lantern walk<br>Meet at dusk</div>
</div>

The second notice has more space between its lines. {.fragment}

---

## Content can size a box

An auto-height box can grow as its line boxes grow. A fixed-height box may not: its text can overflow or be clipped instead. {.fragment}

For ordinary paragraph content, a unitless line height of at least `1.5` is a useful readability starting point.

---

## Apply on the web

```html
<div class="event-copy">Music at noon<br>Meet by the stage</div>
```

```css
.event-copy {
  font-size: 16px;
  line-height: 1.1;
}
```

Try `1.4` to give the two lines more room. At 16px, that gives each line a 22.4px line height.
