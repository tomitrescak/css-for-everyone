## One element, two classes

```html
<div class="notice">Doors open at six.</div>
<div class="notice urgent">Schedule changed.</div>
<div class="urgent">Check the map.</div>
```

`.notice` matches the first **and** second div. Another class does not remove `notice`.

---

## Compound means the same element

```css [1|2|1-3]
.notice.urgent {
  color: purple;
}
```

The two class selectors touch: the **same element** must have both classes.

- `.notice.urgent` matches “Schedule changed.” {.fragment .fade-up data-fragment-index="0"}
- `.notice .urgent` looks for an `.urgent` element **inside** a `.notice`. {.fragment .fade-up data-fragment-index="1"}

---

## Exclude one class

```css [1|2|1-3]
.notice:not(.urgent) {
  color: purple;
}
```

Read this as: “has `notice` **and does not have** `urgent`.” The dot inside the parentheses is part of the class selector.

---

## Preview the result

“Doors open at six” is purple. The urgent notice and map reminder keep their usual color.

<div class="rendered-result">
<style>
.example-not { background: white; color: #24213b; padding: 8px; }
.example-not .notice:not(.urgent) { color: purple; }
</style>
<div class="example-not">
  <div class="notice">Doors open at six.</div>
  <div class="notice urgent">Schedule changed.</div>
  <div class="urgent">Check the map.</div>
</div>
</div>

---

## Predict

```html
<div class="card">A</div>
<div class="card featured">B</div>
<div class="featured">C</div>
```

<div class="qa question">Which div matches <code>.card:not(.featured)</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Only A. B has the excluded class; C does not have <code>card</code>.</div>

---

## Keep the group boundary

`.card:not(.featured)` starts with cards, then excludes featured ones.

`:not(.featured)` alone can also match elements that are not cards.
