## A label inside a frame

```html
<div class="frame">
  <div class="label">Art Day</div>
</div>
```

We want to place the label near the bottom of its frame.

---

## Position the parent

```css [1|2|3-4|1-5]
.frame {
  position: relative;
  width: 200px;
  height: 120px;
}
```

With no offsets, the frame stays in its normal position. It provides a containing block for the absolute label.

---

## Position the child

```css [1|2|3|4|1-5]
.label {
  position: absolute;
  left: 10px;
  bottom: 20px;
}
```

The label is taken out of normal flow. Here, its nearest positioned ancestor is `.frame`.

---

## Measure the bottom gap

In this example the frame has no border or padding and the label has no margin.

`bottom: 20px` places the label's bottom edge 20px above the frame's bottom edge.

---

## Predict the change

```html
<div class="frame"><div class="label">Art Day</div></div>
```

```css
.frame { position: relative; width: 200px; height: 120px; }
.label { position: absolute; left: 10px; bottom: 20px; }
```

The frame has no border or padding; the label has no margin.

<div class="qa question">If bottom becomes 35px, which way does the label move?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Up: its bottom edge is farther above the frame's bottom.</div>

---

## See the web example

This is the same frame and label with `bottom: 20px`. Look at the gap below the label.

<div class="rendered-result">
  <div role="img" aria-label="Art Day label positioned 20 pixels above the bottom of a rectangular frame" style="position:relative;width:200px;height:120px;background:#30304a">
    <div style="position:absolute;left:10px;bottom:20px;margin:0;padding:4px;background:#edf4ff;color:#17213d">Art Day</div>
  </div>
</div>

---

## Find the reference

For an absolute child, the nearest positioned ancestor normally supplies the containing block. Without one, the initial containing block is used.

> Some other properties, including transforms, can also establish a containing block.
{.info}

---

## Edges matter

The offset is measured from the containing block's padding edge to the positioned box's margin edge. With no border, padding, or margin in our example, the visible bottom gap is 20px.
