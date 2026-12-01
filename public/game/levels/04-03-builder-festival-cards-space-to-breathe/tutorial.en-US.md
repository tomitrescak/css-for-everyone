## Inside or outside?

Each box has content, padding, border, and margin, from inside to outside.

<div class="qa question">Which layer creates room between text and its border?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Padding. Margin sits outside the border.</div>

---

## A label with breathing room

```html
<div class="label">Evening market</div>
```

```css
.label {
  padding: 6px 12px;
  border: 2px solid #624b98;
  margin: 10px;
  background: #fff3c4;
}
```

The background reaches through padding; the outside margin is not painted by the label.

---

## Observe the label

<div class="rendered-result">
<style>
.label-demo { display: inline-block; padding: 6px 12px; border: 2px solid #624b98; margin: 10px; background: #fff3c4; color: #24213d; }
</style>
<div class="label-demo">Evening market</div>
</div>

<div class="qa question">If the margin grows, does the yellow area grow?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Margin is outside the border; padding is inside and shares the background.</div>

---

## Shorthand directions

```css
.label {
  padding: 6px 12px;
  margin: 4px 8px 12px 16px;
}
```

Two values mean **top/bottom**, then **left/right**. Four values run clockwise: **top, right, bottom, left**. One value sets all four sides.

---

## Stack two notices

```html
<div class="notice">Doors open</div>
<div class="notice">Show starts</div>
```

```css
.notice { margin: 0; }
.notice + .notice { margin-top: 18px; }
```

These `div` blocks stack in normal flow. The second selector matches a notice immediately after another notice, so only the lower one gets the top margin.

---

## Check the gap

<div class="rendered-result">
<style>
.notice-demo { margin: 0; border: 1px solid #624b98; background: #fff3c4; color: #24213d; }
.notice-demo + .notice-demo { margin-top: 18px; }
</style>
<div class="notice-demo">Doors open</div>
<div class="notice-demo">Show starts</div>
</div>

The upper bottom margin is 0; the lower top margin is 18px.

<div class="qa question">Which edges are 18px apart?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The upper box's bottom border edge and the lower box's top border edge.</div>

---

## Adjacent vertical margins

In this normal-flow stack, with no clearance between the siblings, adjacent vertical margins can **collapse**: the upper bottom margin and lower top margin share space.

With **0px** and **18px**, the border-edge gap is **18px**. With **10px** and **18px**, it is still **18px**, not 28px.

This larger-value rule is for nonnegative margins; negative margins behave differently. Flex and grid items do not collapse margins this way.

---

## Sizing the same box

```css
.sample {
  width: 200px;
  padding: 10px;
  border: 2px solid;
  box-sizing: content-box;
}
```

Here the content is 200px wide. The border-box width is **200 + 20 + 4 = 224px**. Margin is outside that measurement.

---

## Change the sizing rule

Keep the same width, padding, and border; change only:

```css
box-sizing: border-box;
```

<div class="qa question">How wide are the border box and content now?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The border box is 200px; the content is 200 − 20 − 4 = 176px.</div>

---

## What the builder supplies

The builder supplies `box-sizing: border-box` for elements. Browsers normally use `content-box` unless CSS changes it.

These width calculations use an explicitly set width; auto-sized blocks follow available space instead.

---

## Apply and inspect

Use the live builder preview alongside the reference. Compare the pink padding with the orange margin and measure between the border edges.

<div class="qa question">Can two boxes look separated without changing their padding?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Yes. Outside margin can separate their borders while padding stays unchanged.</div>

For a stretch, try different individual padding sides, observe the result, then restore the target on every side.
