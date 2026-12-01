## A timetable

```html
<table class="schedule">
  <caption>Festival times</caption>
  <thead>
    <tr><th scope="col">Time</th><th scope="col">Event</th></tr>
  </thead>
  <tbody>
    <tr><td>10:00</td><td>Music</td></tr>
  </tbody>
</table>
```

The caption names the table. `th` labels a column; `td` holds a data cell. Each `tr` is a row.

---

## Space inside cells

Apply these rules to two copies of that table, with classes `compact` and `roomy`:

```css [1|2|3]
th, td { border: 1px solid; }
.compact th, .compact td { padding: 4px; }
.roomy th, .roomy td { padding: 12px; }
```

Padding is **inside** a cell, between its content and border. Margin is outside the border.

---

## Predict and check

Both tables have the borders and padding from the previous slide.

<div class="rendered-result">
<table style="display:inline-table;border-spacing:2px;color:#fff">
<caption>Compact</caption><thead><tr><th scope="col" style="border:1px solid;padding:4px">Time</th><th scope="col" style="border:1px solid;padding:4px">Event</th></tr></thead>
<tbody><tr><td style="border:1px solid;padding:4px">10:00</td><td style="border:1px solid;padding:4px">Music</td></tr></tbody></table>
<table style="display:inline-table;border-spacing:2px;color:#fff">
<caption>Roomy</caption><thead><tr><th scope="col" style="border:1px solid;padding:12px">Time</th><th scope="col" style="border:1px solid;padding:12px">Event</th></tr></thead>
<tbody><tr><td style="border:1px solid;padding:12px">10:00</td><td style="border:1px solid;padding:12px">Music</td></tr></tbody></table>
</div>

<div class="qa question">Which table has more space between its text and borders?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Roomy: its cells have 12px padding instead of 4px.</div>

---

## Two padding values

```css [1|2|1-3]
.example-cell {
  padding: 6px 20px;
}
```

The first value sets **top and bottom**; the second sets **left and right**. A single value applies to all four sides.

<div class="qa question">How much padding is on the left?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">20px: the second value sets both horizontal sides.</div>
