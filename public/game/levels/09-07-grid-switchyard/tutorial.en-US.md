## Grid items

```html
<div class="sample">
  <div class="tile">A</div>
  <div class="tile">B</div>
  <div class="tile">C</div>
</div>
```

The parent is already set to `display: grid`. Its direct children are grid items.

---

## Column tracks

```css
.sample {
  display: grid;
  grid-template-columns: 48px 96px 48px;
}
.tile { box-sizing: border-box; width: 48px; }
```

The three values set three column-track widths, in order.

The items are fixed at 48px: a wider track does not make these items wider.

---

## Predict

The items fill the tracks in order, starting at each track's left edge.

```html
<div class="sample">
  <div class="tile">A</div>
  <div class="tile">B</div>
  <div class="tile">C</div>
</div>
```

<div class="qa question">If the middle track shrinks from 96px to 48px, what happens to C?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">C moves left by 48px. The item order stays the same.</div>

---

## Compare the web example

The upper row has a 96px middle track; the lower row has a 48px middle track. Observe where C begins.

<div class="rendered-result">
<style>
.sample { display: grid; grid-template-columns: 48px 96px 48px; }
.compact { grid-template-columns: 48px 48px 48px; }
.tile { box-sizing: border-box; width: 48px; background: #6652a5; border: 2px solid white; }
</style>
<p>Wide middle track</p>
<div class="sample">
  <div class="tile">A</div><div class="tile">B</div><div class="tile">C</div>
</div>
<p>Compact middle track</p>
<div class="sample compact">
  <div class="tile">A</div><div class="tile">B</div><div class="tile">C</div>
</div>
</div>

---

## Apply the idea

A web grid has three 30px-wide items:

```css
.cards {
  display: grid;
  grid-template-columns: 30px 60px 30px;
}
```

<div class="qa question">What middle track width removes the extra space after the second item?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">30px. Keep the first and third values at 30px.</div>
