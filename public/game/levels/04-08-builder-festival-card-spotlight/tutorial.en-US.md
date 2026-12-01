## Shadows around a box

A box shadow paints around an element; it does not add space to its box.

```css [1|2|1-3]
.notice {
  box-shadow: 3px 5px 8px #00000055;
}
```

The lengths are horizontal offset, vertical offset, and blur. Positive offsets move right and down. This color includes transparency.

---

## Predict and observe

<div class="qa question">Where does the shadow in the previous example fall?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Mostly right and below the box. A larger blur spreads and softens its edge.</div>

<div class="rendered-result">
<style>
.notice-demo { margin: 12px; padding: 12px; color: #24213d; background: #fff3c4; box-shadow: 3px 5px 8px #00000055; }
</style>
<div class="notice-demo">Doors open at six.</div>
</div>

Compare the lower and right edges.

---

## Other box-shadow options

```css
.notice { box-shadow: 0 2px 6px 1px #00000055; }
.notice-inset { box-shadow: inset 0 2px 6px #00000055; }
```

The optional fourth length is **spread**. `inset` paints an inner shadow instead of the usual outer shadow.

Shadows can overlap neighbors or be clipped; leave space.

---

## Shadows on text

```html
<h2 class="poster-title">Music tonight</h2>
```

```css
.poster-title {
  text-shadow: 1px 2px 3px #a45b7066;
}
```

This shadows the letters, not the heading's box. Offsets and blur work similarly; `text-shadow` has no spread length. Keep text readable.

---

## Box or letters?

<div class="rendered-result">
<style>
.poster-demo { margin: 12px; padding: 12px; color: #24213d; background: #fff3c4; box-shadow: 3px 5px 8px #00000055; }
.poster-demo h2 { margin: 0; text-shadow: 1px 2px 3px #a45b7066; }
</style>
<div class="poster-demo"><h2>Music tonight</h2></div>
</div>

<div class="qa question">Which property shadows the letters, and which shadows the notice edge?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">`text-shadow` shadows the letters; `box-shadow` shadows the notice box.</div>

---

## Outlines and space

```css
.action:focus-visible {
  outline: 2px solid #163b72;
  outline-offset: 4px;
}
```

An outline is painted around the element and does not occupy layout space. The positive offset leaves a gap. Unlike an outline, a border participates in the box model.

---

## Keyboard focus

`:focus-visible` matches a focused element when the browser decides a visible indicator is appropriate. Keyboard Tab normally shows it; pointer behavior depends on the browser.

<div class="rendered-result">
<style>
.action-demo { margin: 10px; padding: 8px 12px; background: #fff3c4; color: #24213d; border: 1px solid #624b98; }
.action-demo:focus-visible { outline: 2px solid #163b72; outline-offset: 4px; }
</style>
<button class="action-demo" type="button">Tab to this button</button>
</div>

<div class="qa question">Does that ring push the next element away?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The outline is painted without changing layout, so it can overlap or be clipped.</div>

---

## Apply and check

Use a shared selector for both cards and another for both links. Match the requested shadows, then Tab through the links.

> Never remove the default focus indicator unless an equally visible replacement is supplied.
{.warning}

Check the ring against the color behind it and confirm that it is not clipped.
