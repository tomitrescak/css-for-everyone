## Round a painted edge

```css [1|2|1-3]
.notice {
  border-radius: 18px;
}
```

One value rounds all four outer corners. The background follows the curved border edge, even if no border is visible.

---

## Predict and observe

<div class="qa question">Does rounding the notice make its layout box narrower?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Its painted corners change; its layout box and space in the page remain the same.</div>

<div class="rendered-result">
<style>
.notice-demo { margin: 12px; padding: 12px; border-radius: 18px; background: #d7edff; color: #17314d; }
</style>
<div class="notice-demo">Doors open at six.</div>
</div>

Observe the curved background and unchanged rectangular layout space.

---

## Choose one corner

```css [1|2|1-3]
.notice {
  border-radius: 20px 4px 4px 4px;
}
```

Four values go clockwise: **top-left, top-right, bottom-right, bottom-left**. Here only the top-left corner is larger.

---

## Check the corners

<div class="qa question">Which corner gets the third value?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The bottom-right corner.</div>

<div class="rendered-result">
<style>
.corner-demo { margin: 12px; padding: 12px; border-radius: 20px 4px 4px 4px; background: #d7edff; color: #17314d; }
</style>
<div class="corner-demo">Music tonight</div>
</div>

Compare its four corners.

---

## Circle or rounded rectangle?

```css
.badge { border-radius: 50%; }
```

On an equal-width, equal-height badge, `50%` makes a circle. On a non-square rectangle, it makes an ellipse, not a circle. A smaller pixel radius leaves a rounded rectangle.

<div class="rendered-result">
<style>
.shape-demo { display: inline-block; width: 60px; height: 60px; margin: 8px; border-radius: 50%; background: #624b98; }
.shape-wide { width: 120px; }
</style>
<div class="shape-demo" aria-label="Circle"></div><div class="shape-demo shape-wide" aria-label="Ellipse"></div>
</div>

---

## Apply and inspect

Use the shared card and button classes in the CSS editor. The Objective gives the two target radii.

Compare both sizes, then Tab to both buttons. Rounding does not reserve extra space for a focus indicator.

> Keep the native focus indicator visible and unclipped.
{.warning}
