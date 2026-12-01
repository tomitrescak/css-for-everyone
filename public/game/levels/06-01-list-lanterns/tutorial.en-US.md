## A list of events

```html
<ul>
  <li>Lantern walk</li>
  <li>Music tent</li>
</ul>
```

`ul` groups items when their order is not essential. Each `li` is one item. Browsers normally show bullets; the list structure is in the HTML.

---

## A nested list

```html
<ul class="events">
  <li>Music</li>
  <li>Food
    <ul><li>Tea</li></ul>
  </li>
</ul>
```

The inner `ul` belongs **inside** the Food `li`. Music and Food are direct children of `.events`; Tea is nested deeper.

---

## Select by relationship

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

`>` requires `.note` to be a **direct child** of `.card`. A space also matches the nested note.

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

<div class="qa question">Which items match <code>.events &gt; .event</code>, and which match <code>.events .event</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The child selector matches Music only. The descendant selector matches Music and Tea.</div>

---

## Compare the result

The same nested list is shown twice. Teal indicates a matching item.

<div class="rendered-result">
<style>
.list-demo .event { color: #eef5ff; }
.list-demo.descendant .events .event,
.list-demo.child .events > .event { color: #53d6c6; }
.list-demo ul { margin: 0; }
</style>
<div class="list-demo descendant"><strong>Descendant:</strong><ul class="events"><li class="event">Music</li><li>Food<ul><li class="event">Tea</li></ul></li></ul></div>
<div class="list-demo child"><strong>Child:</strong><ul class="events"><li class="event">Music</li><li>Food<ul><li class="event">Tea</li></ul></li></ul></div>
</div>

Both Music and Tea match the descendant selector; only Music matches the child selector.
