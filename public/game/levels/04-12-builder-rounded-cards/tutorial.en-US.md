## A notice on a webpage

A class lets one rule style a notice:

```html
<div class="notice">Doors open at six.</div>
```

The notice has a background, so its painted edge is easy to see.

---

## Round all four corners

```css [1|2|1-3]
.notice {
  border-radius: 18px;
}
```

One pixel value sets the same radius at every corner. The background follows the curved edge, even without a visible border.

---

## Paint and layout

Rounding changes the painted corners, but it does not shrink the element's rectangular layout box or the space it occupies.

---

## Predict, then observe

<div class="qa question">Does rounding the notice make its layout box narrower?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The painted corners change; the rectangular layout box still occupies the same space.</div>

<div class="rendered-result">
<style>
.notice-demo { padding: 12px; background: #d7edff; color: #17314d; border-radius: 18px; }
</style>
<div class="notice-demo">Doors open at six.</div>
</div>

Observe the four curved corners of the blue notice.

---

## Apply to a webpage

Use the same class on several notices to give them matching rounded corners. Choose a pixel radius that suits their size.

> Rounding does not reserve extra space for a focus indicator.
{.info}
