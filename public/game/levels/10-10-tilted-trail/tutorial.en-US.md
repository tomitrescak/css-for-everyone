## Turn a box

The `transform` property can change how a box is rendered. The `rotate()` function turns it in two dimensions.

```html
<div class="card">Turn</div>
```

---

## Give the turn an angle

```css [1|2-4|5|1-6]
.card {
  width: 150px;
  height: 40px;
  background: #6652a5;
  transform: rotate(12deg);
}
```

`deg` means degrees: `12deg` is a 12-degree turn.

---

## See the web example

This is the HTML and CSS from the previous slides rendered by the browser. The dashed outline marks the original, unrotated box.

<div class="rendered-result">
<style>
.slot { width: 150px; height: 40px; margin: 45px auto; outline: 2px dashed white; }
.card { width: 150px; height: 40px; background: #6652a5; transform: rotate(12deg); }
</style>
<div class="slot"><div class="card">Turn</div></div>
</div>

---

## The sign changes the turn

In a left-to-right context, a positive angle turns clockwise; a negative angle turns counterclockwise.

For a horizontal box, its right end moves down with `12deg` and up with `-12deg`.

---

## Predict the direction

```css
.card {
  transform: rotate(-24deg);
}
```

<div class="qa question">In a left-to-right context, does the right end move up or down?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Up. A negative angle turns the box counterclockwise.</div>

---

## The center stays put

By default, the box turns around its center. In the example, the center stays in place while the corners move.

The box still takes up its original space in normal flow. {.fragment .fade-up data-fragment-index="0"}

---

## Apply the idea

Read an angle, predict which way the box will turn, then adjust the angle and check the rendered result.

The visual turn does not itself rearrange neighboring boxes. {.fragment .fade-up data-fragment-index="0"}
