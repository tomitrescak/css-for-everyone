## A festival card grid

```html
<div class="events">
  <div>Music</div>
  <div>Art</div>
  <div>Film</div>
</div>
```

The parent is a grid. Its direct children fill its column tracks in order.

---

## Space between tracks

```css [1|2-3|4|1-5]
.events {
  display: grid;
  grid-template-columns: 90px 90px 90px;
  column-gap: 12px;
}
```

`column-gap` adds a 12px gutter **between** neighboring columns. It does not change the stated 90px track widths.

---

## Predict the width

The three tracks are each 90px wide, with a 12px column gap.

<div class="qa question">How many column gaps are there, and how wide are the tracks plus gaps altogether?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Two gaps. The total is 90 + 12 + 90 + 12 + 90 = 294px.</div>

---

## See the web example

The colored event cards fill three 90px tracks. Compare the two gutters with the track widths.

<div class="rendered-result">
<style>
.events-example { display: grid; grid-template-columns: 90px 90px 90px; column-gap: 12px; width: max-content; }
.events-example div { background: #6652a5; color: white; padding: 8px; }
</style>
<div class="events-example"><div>Music</div><div>Art</div><div>Film</div></div>
</div>

There is no gap before the first track or after the last.

---

## A shorthand you know

```css
.events {
  gap: 12px;
}
```

A single `gap` value sets both row and column gaps. `column-gap` changes just the column gap.

> A gap is not a margin around every card. Other layout settings can also add visible space.
{.info}

---

## Adjust a festival layout

A designer wants more breathing room **between columns**, while keeping the same track widths.

```css
.events {
  grid-template-columns: 90px 90px 90px;
  column-gap: 20px;
}
```

Change `column-gap` on the grid parent; inspect the cards and their spacing in the browser.
