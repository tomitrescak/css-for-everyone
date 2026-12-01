# Choose the right audience

A selector chooses which elements a CSS rule can style. You have already met type, class, and ID selectors; now use them together in a builder.

The **HTML** is read-only. Edit **CSS**, compare **Live preview** with **Reference**, and inspect the source as well as the image.

---

## Three ways to match

- `p` matches paragraphs by tag.
- `.book` matches each element with that class.
- `#arrival` matches the element with that ID; IDs should be unique in a document.

An element can have several space-separated classes and an ID.

---

## Predict the library result

```html
<div class="book">Atlas</div>
<div class="book new" id="arrival">Guide</div>
<div>Desk notice</div>
<style>
.book { background: lavender; }
#arrival { border: 2px solid purple; }
</style>
```

<div class="qa question">Which boxes get a lavender background? Does the desk notice?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">Both books do; the desk notice has no book class. Only Guide gets the border.</div>

<style>
.library-result.library-result.library-result { color: #151515; background: white; padding: 6px; }
.library-result .book { background-color: lavender; }
.library-result #arrival { border: 2px solid purple; }
</style>

<div class="library-result fragment" data-fragment-index="0">
  <div class="book">Atlas</div>
  <div class="book new" id="arrival">Guide</div>
  <div>Desk notice</div>
</div>

---

## Apply it to the board

Inspect the HTML: find both paragraphs, the shared card class, and the featured event's ID. Both cards also have the `featured` class.

The festival guide and visitor note are unclassed `div` elements, not event cards. Check them, the first card, and the heading manually; a visual score alone cannot verify selector choice or unchanged pixels outside the scored mask.
