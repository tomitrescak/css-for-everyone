## Turn a decoration

A festival page can use a tilted decoration without tilting its event information.

`rotateY()` turns a box around its **vertical axis**. Unlike the earlier 2D `rotate()`, it can make the box appear to turn in depth.

---

## A parent and child

```html
<div class="scene">
  <div class="tile">Festival</div>
</div>
```

The scene contains the decorative tile. The class names connect these boxes to CSS.

---

## Give the scene depth

```css [1-3|4-8]
.scene {
  perspective: 500px;
}
.tile {
  width: 150px;
  height: 70px;
  background: #5276b5;
}
```

`perspective` sets a viewing distance for transformed children. A smaller positive distance makes the depth effect stronger.

---

## Turn the tile

```css [1-4|5]
.tile {
  width: 150px;
  height: 70px;
  background: #5276b5;
  transform: rotateY(35deg);
}
```

`35deg` is an angle in degrees. The tile turns around its vertical axis; it is still a flat box, not a solid object.

---

## See the web example

The browser renders the preceding HTML and CSS:

<div class="rendered-result">
<style>
.scene { perspective: 500px; margin: 20px auto; width: 150px; }
.tile { width: 150px; height: 70px; background: #5276b5; color: white; display: grid; place-items: center; transform: rotateY(35deg); }
</style>
<div class="scene"><div class="tile">Festival</div></div>
</div>

Notice the projected shape: its near and far sides do not appear the same size.

---

## Predict

```css
.scene { perspective: 250px; }
.tile { transform: rotateY(35deg); }
```

<div class="qa question">Compared with 500px, will 250px make the depth effect stronger or weaker?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Stronger. The smaller positive perspective distance exaggerates the projection.</div>

---

## Property and function

`perspective: 500px` belongs on the parent in this example. The child uses `transform: rotateY(...)`.

`perspective()` is a different transform function; it is not the parent property used here.

---

## Connect to the festival

Use static 3D decoration to add visual interest. Keep essential event text and controls outside it so the page remains understandable without the effect.
