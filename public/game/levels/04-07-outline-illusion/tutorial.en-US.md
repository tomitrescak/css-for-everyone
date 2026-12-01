## An outside line

An **outline** is drawn outside an element's border. It does not reserve extra space in the layout.

<div class="qa question">Does a thicker outline push neighboring elements away?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. It can overlap nearby content instead.</div>

---

## Two notices

```html
<div class="notice">A</div>
<div class="notice outlined">B</div>
```

Both are ordinary web page boxes. B has one extra class.

---

## Add an outline

```css [1-6|7-9|1-9]
.notice {
  box-sizing: border-box;
  width: 160px;
  padding: 8px;
  border: 2px solid #50357a;
}
.outlined {
  outline: 4px solid #b05a00;
}
```

The shorthand gives the outline a **width**, **style**, and **color**.

---

## Predict the widths

```html
<div class="notice">A</div>
<div class="notice outlined">B</div>
```

```css
.notice { box-sizing: border-box; width: 160px;
  padding: 8px; border: 2px solid #50357a; }
.outlined { outline: 4px solid #b05a00; }
```

<div class="qa question">Does B's outline make its border box wider than A's?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Both border boxes are 160px wide; B's outline is drawn outside its border.</div>

---

## See the result

Both notices have the same border-box width. B has an orange line outside its border.

<div class="rendered-result">
<div style="box-sizing:border-box;width:160px;padding:8px;border:2px solid #50357a;background:#fff;color:#241a30">A</div>
<div style="box-sizing:border-box;width:160px;padding:8px;border:2px solid #50357a;outline:4px solid #b05a00;background:#fff;color:#241a30">B</div>
</div>

---

## Border and outline

A border is part of the box; an outline is drawn outside it.

With `box-sizing: border-box`, the declared width includes the border. The outline still sits outside that width.

---

## Focus indicators

Outlines can also indicate keyboard focus.

> Do not remove a focus outline without providing another visible focus indicator.
{.info}
