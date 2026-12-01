## A maximum is a limit

```html
<div class="card">Festival news</div>
```

```css [1|2|3|1-4]
.card {
  width: 280px;
  max-width: 100%;
}
```

The card requests `280px`. Its maximum is `100%` of its containing block's width.

---

## A limit can shrink a box

Assume a card has no padding, border, margin or conflicting minimum width.

- In a **180px** parent, the maximum is 180px.
- The requested 280px is capped, so the card is **180px** wide. {.fragment .fade-up data-fragment-index="0"}

---

## A limit does not force growth

The same card is now in a **360px** parent.

<div class="qa question">Does the card become 360px wide?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. Its requested width is 280px, which is already below the 360px maximum.</div>

---

## See both results

The colored cards use the same `width: 280px; max-width: 100%`. Compare each card with its outlined parent.

<div class="rendered-result">
  <style>
    .frame { box-sizing: content-box; padding: 0; border: 2px solid white; margin-bottom: 12px; }
    .narrow { width: 180px; }
    .wide { width: 360px; }
    .card { box-sizing: border-box; width: 280px; max-width: 100%; background: #6652a5; color: white; }
  </style>
  <div class="frame narrow"><div class="card">180px card</div></div>
  <div class="frame wide"><div class="card">280px card</div></div>
</div>

The narrow card fills its parent; the wider parent has space left over.

---

## Pixels or percentages

```css
.card { max-width: 180px; }
```

A pixel maximum is a fixed limit. `max-width: 100%` instead uses the containing block's width as its limit.

---

## Apply the idea

Read the requested width and the containing block's width. Choose a maximum that prevents the box exceeding the intended boundary.

> A maximum alone does not guarantee that text fits at every zoom level. Check the actual content too.
{.info}
