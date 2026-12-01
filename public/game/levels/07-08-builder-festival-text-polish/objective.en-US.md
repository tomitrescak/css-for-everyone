## Polish the heading

Give the festival heading the reference's shadow: **2px right, 3px down, 4px blur, purple `#624b98`**.

Compare both viewport blueprints and check your design.

---

## Keep the text readable

The full heading must remain readable without its shadow and wrap without clipping or horizontal overflow at the narrow size.

Visually check that the letters stand out against the background, including without the shadow. Check reflow separately. This level does not test a numeric contrast standard.

A pixel score does not prove accessibility or which CSS mechanism you used.

---

## Rules

HTML is read-only. Edit CSS using only the `.festival-title` selector and the `text-shadow` property. At-rules and CSS escapes are not allowed.

Inspect your declaration as well as the reference images.

---

## Allowed shadow values

Use exactly `text-shadow: 2px 3px 4px #624b98` for the reference. The starter value `text-shadow: none` is also allowed.

Other values, extra shadows, equivalent color formats and `!important` are not allowed in this level.

---

## CSS budget

The CSS budget is **3 points** for the whole editable CSS source. Each selector costs **2 points**; each declaration costs **1 point**.

One selector and one declaration cost 3 points.

---

## Hints

- The first length moves the shadow horizontally; the second moves it vertically.
- The third length sets blur; the color can follow it.
- Temporarily set the effect to `none`: the dark text should remain readable against the light background.
