## A color with alpha

```html
<div class="shade">Festival notice</div>
```

```css [1|2|1-3]
.shade {
  background-color: rgba(80, 40, 180, 0.25);
}
```

The first three numbers give red, green, and blue. The fourth is **alpha**.

---

## What alpha changes

- `1` is fully opaque. {.fragment .fade-up data-fragment-index="0"}
- `0` is fully transparent. {.fragment .fade-up data-fragment-index="1"}
- Between them, the background color blends with what is behind it. {.fragment .fade-up data-fragment-index="2"}

---

## See the blend

The same purple is painted over white. Alpha changes the **background color**, not the whole element.

<div style="background:white;color:#111;padding:12px">
  <div style="background-color:rgba(80,40,180,1);color:white;padding:10px">Alpha 1</div>
  <div style="background-color:rgba(80,40,180,0.25);color:#111;padding:10px">Alpha 0.25</div>
</div>

The lower strip blends with the white behind it.

---

## Predict

```css
.shade { background-color: rgba(80, 40, 180, 0.25); }
```

<div class="qa question">Over white, does this color completely cover the white?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Alpha 0.25 lets the white show through, producing a blend.</div>

---

## Apply it

To change only the color's transparency, keep the first three values and change the fourth.

Try choosing an alpha for a festival notice over a light background.
