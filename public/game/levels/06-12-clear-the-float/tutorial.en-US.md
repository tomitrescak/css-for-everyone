## A festival notice

```html
<div class="notice">
  <div class="badge">Free entry</div>
  <div class="details">Doors open at noon.</div>
</div>
```

The badge comes first. The details are a following block.

---

## Float the badge

```css [1|2|3|1-4]
.badge {
  float: left;
  width: 90px;
}
```

The badge moves left. Following content can flow alongside it. The badge is still there.

---

## Notice styles

These fixed styles make the two boxes easy to see. Use them with the notice HTML and float rule above.

```css
.notice { width: 280px; height: 86px; }
.badge { height: 55px; background: #b7e5d7; }
.details { border: 2px solid #375b89; }
```

---

## Without clearance

The details text starts beside the badge. Notice that the bordered details box starts at the top.

<div class="rendered-result">
<style>
.notice { width: 280px; height: 86px; background: white; color: #17212b; font: 16px/1.3 sans-serif; }
.badge { float: left; width: 90px; height: 55px; background: #b7e5d7; }
.details { border: 2px solid #375b89; }
</style>
<div class="notice"><div class="badge">Free entry</div><div class="details">Doors open at noon.</div></div>
</div>

---

## Clear the float

```css [1|2|1-3]
.details {
  clear: left;
}
```

In this notice, the details move below the earlier left-floated badge. Both boxes are siblings inside the notice. The badge keeps floating.

---

## With clearance

Now the details box starts below the badge, rather than at its top.

<div class="rendered-result">
<style>
.notice { width: 280px; height: 86px; background: white; color: #17212b; font: 16px/1.3 sans-serif; }
.badge { float: left; width: 90px; height: 55px; background: #b7e5d7; }
.details { border: 2px solid #375b89; clear: left; }
</style>
<div class="notice"><div class="badge">Free entry</div><div class="details">Doors open at noon.</div></div>
</div>

---

## Choose the side

- `clear: left` clears earlier left floats.
- `clear: right` clears earlier right floats.
- `clear: both` clears earlier floats on either side.
- `clear: none` requests no clearance.

Clearing a side matters when a relevant earlier float is present.

---

## Predict

```html
<div class="notice">
  <div class="badge">Free entry</div>
  <div class="details">Doors open at noon.</div>
</div>
```

The badge floats **right**.

<div class="qa question">Which of left, right, and both can place the details below that right float?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Right or both. Left clears left floats, not this right float.</div>

---

## Remember

Put `clear` on the block that should move below the float. It does not remove the float.
