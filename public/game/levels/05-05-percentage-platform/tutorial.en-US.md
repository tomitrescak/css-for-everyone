## A percentage of what?

For `width`, a percentage is based on the width of the element's **containing block**. In the next examples, that is the parent’s content area.

A containing block is not always the immediate parent; positioning can change it.

---

## Two parent boxes

```html
<div class="frame narrow">
  <div class="piece">A</div>
</div>
<div class="frame wide">
  <div class="piece">B</div>
</div>
```

Each `.piece` is inside its own `.frame`.

---

## One child rule

```css [1|2-3|4-5]
.frame { box-sizing: content-box; padding: 0; border: 2px solid; }
.narrow { width: 200px; }
.wide { width: 320px; }
.piece { width: 25%; box-sizing: border-box;
  background: #ffe28a; color: #24213d; }
```

Both children use the same percentage.

---

## Predict

```html
<div class="frame narrow">
  <div class="piece">A</div>
</div>
<div class="frame wide">
  <div class="piece">B</div>
</div>
```

The parents' content widths are 200px and 320px. Each child has `width: 25%` and `box-sizing: border-box`, with no padding or border.

<div class="qa question">How wide are A and B?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">A is 50px; B is 80px. Each is one quarter of its own parent’s content width.</div>

---

## Observe

Both colored children occupy one quarter of their outlined parent. B is wider because its parent is wider.

<div class="rendered-result" role="img" aria-label="A is 50 pixels wide inside a 200 pixel content area. B is 80 pixels wide inside a 320 pixel content area.">
<style>
.frame { box-sizing: content-box; padding: 0; border: 2px solid #6c4da0; margin-bottom: 8px; }
.narrow { width: 200px; }
.wide { width: 320px; }
.piece { box-sizing: border-box; width: 25%; background: #ffe28a; color: #24213d; }
</style>
<div class="frame narrow"><div class="piece">A</div></div>
<div class="frame wide"><div class="piece">B</div></div>
</div>

---

## Width and boxes

With `box-sizing: border-box`, the child's declared width includes its padding and border.

With `content-box`, padding and border are added outside its declared content width.
