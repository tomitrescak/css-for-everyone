## A festival notice

A notice sits inside a 360px-wide container.

```html
<div class="demo">
  <div class="notice">Festival notice</div>
</div>
```

---

## Calculate the width

```css [1|2-4|5-8]
.demo { width: 360px; }
.notice {
  box-sizing: border-box;
  width: calc(100% - 40px);
  margin: 0 20px;
  border: 4px solid white;
  padding: 8px;
}
```

The percentage uses the container's width. `border-box` includes padding and border in the notice's width.

---

## Predict

<div class="qa question">How wide is the notice, and how much space is on each side?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The notice is 320px wide; each side has 20px.</div>

---

## Rendered notice

The blue container shows the two spaces around the bordered notice.

<div role="img" aria-label="360 pixel container, with a 320 pixel notice and 20 pixels on each side" style="width:360px; height:100px; background:#32627e; padding:0; border:0;"><div style="box-sizing:border-box; width:calc(100% - 40px); margin:0 20px; border:4px solid white; padding:8px; background:#24513d; color:white;">Festival notice</div></div>

20px | 320px | 20px

---

## Spaces around subtraction

In `calc()`, put whitespace on both sides of the subtraction sign.

<div class="qa question">Which value is valid: <code>calc(100% - 40px)</code> or <code>calc(100%-40px)</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The first: subtraction needs whitespace on both sides of the minus sign.</div>

An invalid declaration is ignored.

---

## Read the result

- `100%` follows the containing block's width. {.fragment .fade-up}
- `40px` reserves a fixed total amount. {.fragment .fade-up}
- The two 20px margins place that space on either side. {.fragment .fade-up}
