## A static dialog picture

A backdrop can visually separate a dialog from the page behind it.

<div role="img" aria-label="Static illustration of a light dialog over a darkened page" style="width:300px;height:110px;background:#37445a;padding:20px;box-sizing:border-box">
  <div style="background:#edf4ff;color:#17213d;padding:12px">Dialog illustration</div>
</div>

This is a picture, not an opened modal. No focus behavior is tested.

---

## Given: a positioned frame

```html
<div class="frame">
  <div class="badge">Notice</div>
</div>
```

The following fixed CSS establishes a containing block for the badge. The absolute badge is removed from normal flow.

---

## Frame scaffolding

```css
.frame {
  position: relative;
  width: 240px; height: 120px;
  border: 2px solid #85bbdf;
  box-sizing: border-box;
  background: #30304a;
}
```

---

## Badge scaffolding

```css
.badge {
  position: absolute;
  left: 12px; margin: 0; padding: 5px;
  background: #edf4ff; color: #17213d;
}
```

The nearest positioned ancestor here is `.frame`.

---

## Add a bottom offset

```css [1|2|1-3]
.badge {
  bottom: 24px;
}
```

For this absolute badge, `bottom` measures from its bottom margin edge to the containing block's bottom padding edge.

Here there is no margin or frame padding, so the visible gap is 24px.

---

## Predict

<div class="qa question">If the offset grows from 24px to 40px, does the badge move up or down?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Up: its bottom edge is farther above the frame's bottom.</div>

- A positive offset creates space below the badge. {.fragment .fade-up data-fragment-index="1"}

---

## Check the web example

The same frame and badge CSS plus `bottom: 24px` produce this result. Look below the badge.

<div role="img" aria-label="A notice badge sits 24 pixels above the inner bottom edge of its outlined frame" style="position:relative;width:240px;height:120px;border:2px solid #85bbdf;box-sizing:border-box;background:#30304a">
  <div style="position:absolute;left:12px;bottom:24px;margin:0;background:#edf4ff;color:#17213d;padding:5px">Notice</div>
</div>

---

## Apply the idea

Find the containing frame first. Compare the desired bottom edge with the child's bottom edge, then choose the offset.

`bottom` is not `margin-bottom`: it positions this absolute child from its containing block.
