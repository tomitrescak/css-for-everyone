## The blocks are ready

The HTML gives each block a class:

```html
<div class="card-sun">Sun</div>
```

The selector `.card-sun` selects that block. Edit its CSS rule to change its appearance.

---

## Paint a background

```css
.card-sun {
  background-color: coral;
}
```

The background is painted behind the block's content. It does not change the text color.

---

## Predict, try, check

<div class="qa question">

What will change if you add `background-color: coral;` inside the empty `.card-sun` rule?

</div>

<div class="qa answer fragment fade-down">

Sun's background turns coral. Try it in the CSS editor and check the live preview.

</div>

---

## Named and hex colors

```css
background-color: coral;
background-color: #ff7f50;
```

Both values describe the same color. In six-digit hex, the pairs after `#` represent red, green, and blue. Hex digits run from `0` to `9` and `a` to `f`.

---

## Try a hex color

Replace `coral` in Sun's rule with `#ff7f50`.

<div class="qa question">

Will the fill look different?

</div>

<div class="qa answer fragment fade-down">

No. Check the live preview: these two values name the same color.

</div>

---

## Background shorthand

```css
background: coral;
```

For a color-only block, this looks like `background-color: coral`.

`background` also resets omitted background settings, such as an existing image; `background-color` does not.

---

## Border parts

```css
border-width: 2px;
border-style: solid;
border-color: purple;
```

Width is thickness, style is the line pattern, and color is the line color. These declarations apply to all four sides.

---

## Predict, try, check

<div class="qa question">

What will the three border declarations on the previous slide add to Sun?

</div>

<div class="qa answer fragment fade-down">

A thin solid purple border on all four sides. Add the declarations to Sun's rule and check the preview.

</div>

---

## Border shorthand

```css
border: 2px solid purple;
```

This sets width, style, and color on all four sides in one declaration.

For just one edge:

```css
border-bottom: 5px solid purple;
```

---

## Quick check: colors

<div class="qa question">

Do `coral` and `#ff7f50` give different colors?

</div>

<div class="qa answer fragment fade-down">

No. They are named and hexadecimal forms of the same color.

</div>

---

## Quick check: backgrounds

<div class="qa question">

Can `background: coral` reset an existing background image?

</div>

<div class="qa answer fragment fade-down">

Yes. The shorthand resets omitted background settings; `background-color: coral` changes the color without resetting the image.

</div>

---

## Quick check: borders

<div class="qa question">

In `border: 2px solid purple`, which part makes the line visible?

</div>

<div class="qa answer fragment fade-down">

`solid` is the style. A border with style `none` is not visible, even if width and color are specified.

</div>

---

## Quick check: edges

<div class="qa question">

Which property sets only the bottom border's width, style, and color?

</div>

<div class="qa answer fragment fade-down">

`border-bottom`. The `border` shorthand sets all four sides instead.

</div>

---

## Project milestone

Now replace your practice values with the mission's values.

Use the **Objective**, reference, and CSS editor to recreate all three blocks. Check your design and revise any differences.
