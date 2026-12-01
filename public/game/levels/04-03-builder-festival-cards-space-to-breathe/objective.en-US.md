# Mission

The two cards are stacked vertically in normal flow: Lantern walk is above Music garden.

Give each card **16px padding** and a **2px solid #624b98 border**. Leave **24px between their border edges**.

Keep the heading and both cards' text intact. Compare the 360 × 500 and 640 × 500 references.

---

## Starter CSS

```css
.card {
  padding: 0;
  border: 0;
  margin: 0;
}

.card + .card {
  margin-top: 0;
}
```

`.card` affects both cards. `.card + .card` matches the lower card, which immediately follows the upper one. Change the padding, border, and lower card's top margin values.

If the shared `margin: 0` stays in place, the lower card's top margin creates the gap.

---

## Inspect and check

Open **Reference** and **Preview**. Toggle **Box model**: pink marks padding and orange marks margin.

With the grid **Off**, drag a measurement rectangle vertically from the bottom outer border edge of the upper card to the top outer border edge of the lower card. Check its height at both sizes.

Select **Check design** to compare both sizes. Pixel match counts twice and the CSS budget once. Inspect the CSS too: the **cards themselves**, not their text, need padding. A pixel score cannot prove this.

---

## Rules and budget

HTML and its fixed presentation styles are read-only. Edit the CSS tab; its whole stylesheet has a budget of **8** points. The starter uses 2 selectors and 4 declarations: `2 × 2 + 4 × 1 = 8`. The fixed HTML body measures 43 points and is not scored.

Only `.card` and `.card + .card` are allowed. The allowed properties are padding and its four physical sides, border, border-width, border-style, border-color, margin and its four physical sides. At-rules and CSS escapes are not allowed.

---

## Sizing self-check

A box has `width: 160px`, `padding: 8px`, and a `2px` border on each side.

<div class="qa question">Compare the border-box width with content-box sizing and with border-box sizing.</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">With content-box it is 180px; with border-box it is 160px. The latter has 140px of content width.</div>

This is a self-check; the visual score does not grade the comparison.

---

## Hints

- **Where:** Look at `.card` and `.card + .card`.
- **What differs:** The starter has no card padding, border, or gap.
- **Try:** Change the shared card's inside space and border; adjust outside space on one card.
- **Verify:** Inspect both cards and measure edge to edge at both sizes.
- **Simplify:** Reuse the shared card rule and change existing declarations rather than adding new rules.
