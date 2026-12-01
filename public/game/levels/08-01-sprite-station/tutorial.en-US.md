## One image, several icons

A **sprite sheet** puts several small pictures in one image file. A box can show one portion as a decorative background.

The 48 × 24px sheet below has Art on the left and Music on the right. Each icon occupies 24 × 24px.

---

## Make a window

```html
<span class="icon" aria-hidden="true"></span>
Art
```

```css [1|2-4|5-6]
.icon {
  display: inline-block;
  width: 24px;
  height: 24px;
  background-image: url("/game/levels/08-01-sprite-station/station-icons.svg");
  background-repeat: no-repeat;
}
```

The 24px box shows part of the sheet. `no-repeat` prevents tiling. The text carries the meaning if the decorative image is unavailable.

---

## Move the sheet

Using the `.icon` rule from the previous slide:

```html
<span class="icon music" aria-hidden="true"></span>
Music
```

```css [1|2|1-3]
.music {
  background-position: -24px 0;
}
```

The first value moves the image horizontally; the second moves it vertically. Shifting the sheet 24px left shows its right-hand icon.

---

## Predict a frame

Each box is 24 × 24px. The sheet is 48 × 24px, with Art on the left and Music on the right. Both boxes use that sheet as a non-repeating background.

```css
.art   { background-position: 0 0; }
.music { background-position: -24px 0; }
```

<div class="qa question">Which rule shows the right-hand icon?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The Music rule: the image moves left by 24px.</div>

---

## See the result

<div class="rendered-result">
  <div><span aria-hidden="true" style="display:inline-block;width:24px;height:24px;background-image:url('/game/levels/08-01-sprite-station/station-icons.svg');background-repeat:no-repeat;background-position:0 0;vertical-align:middle"></span> Art</div>
  <div><span aria-hidden="true" style="display:inline-block;width:24px;height:24px;background-image:url('/game/levels/08-01-sprite-station/station-icons.svg');background-repeat:no-repeat;background-position:-24px 0;vertical-align:middle"></span> Music</div>
</div>

- Both boxes use the same image file. {.fragment .fade-up data-fragment-index="0"}
- Position changes which part is visible. {.fragment .fade-up data-fragment-index="1"}
- The text remains if the image cannot load. {.fragment .fade-up data-fragment-index="2"}

---

## Review background layers

```html
<div class="notice">Doors open at six.</div>
```

```css
.notice {
  background-color: teal;
  background-image: linear-gradient(gold, gold);
}
```

The opaque image is painted above the color. It does not replace the computed `background-color`.

<div class="qa question">What is the computed background color?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Teal, even where the gold image covers it.</div>

---

## Review a border

```html
<div class="sample">Festival notice</div>
```

```css
.sample {
  border-top: 3px solid navy;
}
```

This gives the box a nonzero solid top border.
