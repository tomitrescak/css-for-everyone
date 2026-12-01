## Navigation or action?

```html
<a href="#program">See program</a>
<button type="button">Save choice</button>
```

A link navigates to a destination. A button performs an action. Making them look alike does not exchange their behavior.

---

## Shared control styling

```css
.sample {
  padding: 8px;
  border: 1px solid #264653;
}
```

A class selector can give a link and buttons the same padding and border without changing their native behavior.

---

## Native disabled state

```html
<button type="button" disabled>Registration unavailable</button>
```

`disabled` is an HTML attribute: the button cannot be activated and is skipped by normal Tab navigation. Gray paint alone does neither.

---

## Match the disabled control

```css [1|2|1-3]
.sample:disabled {
  border-style: dashed;
}
```

`:disabled` matches a control that is actually disabled. The declaration changes its appearance, not its availability.

---

## Predict, then inspect

<div class="qa question">Does a gray enabled button become disabled?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Color changes presentation; the native disabled state controls availability.</div>

<div class="rendered-result">
<style>
.demo-control { padding: 8px; border: 2px solid #264653; color: #102030; background: #e6e6e6; }
.demo-control:disabled { border-style: dashed; }
</style>
<button class="demo-control" type="button">Available</button>
<button class="demo-control" type="button" disabled>Unavailable</button>
</div>

Both are gray; only the unavailable button has a dashed border and the native disabled state.

---

## Hover and press

```css
.sample:hover { background-color: #e8f5f2; }
.sample:active { background-color: #c9e8e0; }
```

`:hover` generally matches while a pointer is over the element. `:active` matches during activation, such as while Space is held on a focused button. Touch devices may not provide reliable hover.

---

## Show keyboard focus

```css
.sample:focus-visible {
  outline: 3px solid #b00020;
  outline-offset: 3px;
}
```

`:focus-visible` matches focused elements when the browser decides a focus indicator is needed, commonly during keyboard navigation. The outline supplies a visible shape, not just a color change.

---

## Signals work together

A disabled button can have a dashed border and a label saying it is unavailable, as well as a different background.

<div class="qa question">Why include a label and border instead of relying on color?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">They communicate the state even when someone cannot distinguish the colors.</div>
