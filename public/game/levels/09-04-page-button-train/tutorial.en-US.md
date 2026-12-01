## Pagination

Pagination lets visitors move between pages of content, such as event listings.

- Each page number is a link. {.fragment .fade-up data-fragment-index="0"}
- The current page can be marked with `aria-current="page"`. {.fragment .fade-up data-fragment-index="1"}

---

## Semantic links

```html
<nav aria-label="Event pages">
  <ul class="pages">
    <li><a href="/events?page=1">1</a></li>
    <li><a href="/events?page=2" aria-current="page">2</a></li>
    <li><a href="/events?page=3">3</a></li>
  </ul>
</nav>
```

The example URLs represent pages supplied by a website.

---

## Space the row

```css [1|2|3|1-4]
.pages {
  display: flex;
  gap: 12px;
}
```

The list is the flex parent; its list items are children. The parent's `gap` adds space **between** adjacent items.

---

## See the links

<div class="rendered-result">
<style>
nav ul.pages.pages { display: flex; gap: 12px; list-style: none; padding: 0; }
.pages a { display: block; padding: 8px 14px; border: 1px solid; }
</style>
<nav aria-label="Example event pages">
  <ul class="pages">
    <li><a href="/events?page=1">1</a></li>
    <li><a href="/events?page=2" aria-current="page">2</a></li>
    <li><a href="/events?page=3">3</a></li>
  </ul>
</nav>
</div>

The rendered preview shows two 12px spaces. Its destinations are illustrative.

---

## Predict

<div class="qa question">Three items sit in one row with a 12px gap. How much space do the gaps occupy altogether?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Two gaps occupy 24px altogether.</div>

A single `gap` value sets both row and column gaps. Margins or distributed alignment can add further visible space.
