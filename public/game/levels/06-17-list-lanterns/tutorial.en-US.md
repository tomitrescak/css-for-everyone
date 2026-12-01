## An unordered list

```html
<ul>
  <li>Lantern walk</li>
  <li>Music tent</li>
</ul>
```

Use `ul` when item order is not essential. Each `li` is an item. Browsers normally draw bullets, but HTML provides the list structure.

---

## A list within an item

```html
<ul>
  <li>Music</li>
  <li>Food
    <ul><li>Tea</li></ul>
  </li>
</ul>
```

The inner list belongs inside the Food item. Music and Food are direct children of the outer list; Tea is deeper.

A parent directly contains a child: the outer `ul` is the parent of the Music and Food `li` elements.

---

## Recall the child selector

```html
<div class="card">
  <div class="note">Opening time</div>
  <div><div class="note">Extra detail</div></div>
</div>
```

```css [1|2|1-3]
.card > .note {
  color: teal;
}
```

`>` matches a direct child. A space also matches descendants deeper inside.

---

## Predict

```html
<ul class="events">
  <li class="event">Music</li>
  <li>Food
    <ul><li class="event">Tea</li></ul>
  </li>
</ul>
```

<div class="qa question">Which items match <code>.events &gt; .event</code>? Which match <code>.events .event</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The child selector matches Music only. The descendant selector matches Music and Tea.</div>

---

## Check the web example

The descendant rule colors both Music and Tea. The child rule colors only Music.

<div class="rendered-result">
<style>
.demo .event { color: #eef5ff; }
.demo.descendant .events .event, .demo.child .events > .event { color: #53d6c6; }
.demo ul { margin: 0; }
</style>
<div class="demo descendant"><strong>Descendant:</strong><ul class="events"><li class="event">Music</li><li>Food<ul><li class="event">Tea</li></ul></li></ul></div>
<div class="demo child"><strong>Child:</strong><ul class="events"><li class="event">Music</li><li>Food<ul><li class="event">Tea</li></ul></li></ul></div>
</div>

---

## Try a list selector

```html
<ul class="menu">
  <li class="choice">Tea</li>
  <li>Food
    <ul><li class="choice">Cake</li></ul>
  </li>
</ul>
```

<div class="qa question">Write a selector for the direct <code>.choice</code> child of <code>.menu</code>, without selecting Cake.</div>
<div class="qa answer fragment fade-down" data-fragment-index="0"><code>.menu &gt; .choice</code> selects Tea only.</div>
