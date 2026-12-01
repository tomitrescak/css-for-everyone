## Parent and children

```html
<div class="festival-buttons">
  <button type="button">Music</button>
  <button type="button">Art</button>
</div>
```

The parent becomes a flex container. Its direct children become flex items.

---

## A festival button row

```css [1|2-3|4|5|6]
.festival-buttons {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
```

These are styles on the **parent**, not on each button.

---

## What each property does

- `justify-content` distributes available space on the **main axis**.
- `align-items` aligns children on the **cross axis**.
- `gap` sets space between neighboring items.

> Distributed free space can make the visible separation larger than the gap.
{.info}

---

## Predict the row

In this horizontal row, the main axis is horizontal and the cross axis is vertical. The row has extra height, and both buttons are shorter than the parent.

```html
<div class="festival-buttons">
  <button type="button">Music</button>
  <button type="button">Art</button>
</div>
```

<div class="qa question">Does changing <code>align-items</code> from <code>flex-start</code> to <code>center</code> move these buttons horizontally or vertically?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Vertically: that is the cross axis of this row.</div>

---

## Compare the buttons

The first three rows use `flex-start`, `center`, and `flex-end`. The fourth switches to a column and uses `center`.

<div class="rendered-result">
<style>
.examples { display: flex; gap: 10px; }
.example { width: 128px; }
.example p { height: 3em; }
.festival-buttons {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 8px;
  width: 128px;
  height: 100px;
  border: 1px solid;
}
.festival-buttons button { width: 52px; height: 28px; }
.start { align-items: flex-start; }
.centered { align-items: center; }
.end { align-items: flex-end; }
.column { flex-direction: column; }
</style>
<div class="examples">
<div class="example"><p>Row: start</p><div class="festival-buttons start"><button type="button">Music</button><button type="button">Art</button></div></div>
<div class="example"><p>Row: center</p><div class="festival-buttons centered"><button type="button">Music</button><button type="button">Art</button></div></div>
<div class="example"><p>Row: end</p><div class="festival-buttons end"><button type="button">Music</button><button type="button">Art</button></div></div>
<div class="example"><p>Column: center</p><div class="festival-buttons centered column"><button type="button">Music</button><button type="button">Art</button></div></div>
</div>
</div>

`flex-end` places the row's children at the cross-axis end.

---

## Align at the end

```css [1|2|1-3]
.festival-buttons {
  align-items: flex-end;
}
```

In the row comparison, the buttons sit at the bottom of their parent. This changes their alignment, not their order.

---

## When direction changes

`flex-direction` sets the main axis; the cross axis runs across it.

In the column above, `justify-content` distributes vertically and `align-items: center` centers horizontally. Writing direction can also change the physical directions of the axes.

<div class="qa question">In that column, which property distributes extra vertical space?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0"><code>justify-content</code>, because vertical is the main axis here. <code>gap</code> adds spacing between items.</div>

---

## Wrap a button row

```html
<div class="wrap-row">
  <button type="button">Music</button>
  <button type="button">Art</button>
  <button type="button">Film</button>
</div>
```

```css [1|2-3|4|5-6|8]
.wrap-row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  width: 160px;
}
.wrap-row button { flex: none; width: 70px; }
```

The supplied button sizing keeps each button from shrinking.

---

## See wrapping

<div class="rendered-result">
<style>
.wrap-row { display: flex; flex-direction: row; flex-wrap: wrap; gap: 8px; width: 160px; border: 1px solid; }
.wrap-row button { flex: none; width: 70px; }
</style>
<div class="wrap-row"><button type="button">Music</button><button type="button">Art</button><button type="button">Film</button></div>
</div>

Two buttons fit on the first line. `flex-wrap: wrap` moves the third onto a new line rather than squeezing these fixed-size buttons.
