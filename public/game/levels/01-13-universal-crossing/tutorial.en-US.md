## More than one kind of element

```html
<div class="notice">Doors open at six.</div>
<p class="notice">Tickets are available.</p>
<small>Times may change.</small>
```

`.notice` matches the first two elements. `small` matches the third.

---

## The universal selector

```css [1|2|1-3]
* {
  outline: 2px solid teal;
}
```

The asterisk is the **universal selector**. It matches elements of every tag and class, not just elements sharing a class.

An outline is a visible line around an element.

---

## Predict the matches

```html
<div class="card">
  <p>Music <strong>tonight</strong></p>
  <small>Free entry</small>
</div>
```

<div class="qa question">Which of these four elements does <code>*</code> match?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">All four: the div, p, strong, and small. Nested elements and elements without a class count too.</div>

---

## See the outlines

The same four elements, with the universal outline rule applied inside this preview:

<div class="rendered-result">
<style>
* { outline: 2px solid teal; }
</style>
<div class="card">
  <p>Music <strong>tonight</strong></p>
  <small>Free entry</small>
</div>
</div>

Each nested element has its own outline; the preview keeps this rule inside its example.

---

## Try it in a web page

```html
<!doctype html>
<html lang="en">
<head>
  <title>Festival notice</title>
  <style>* { outline: 2px solid teal; }</style>
</head>
<body>
  <div>Doors open <strong>at six</strong>.</div>
  <small>Times may change.</small>
</body>
</html>
```

---

## What else matches?

<div class="rendered-result">
<style>
* { outline: 2px solid teal; }
</style>
<div>Doors open <strong>at six</strong>.</div>
<small>Times may change.</small>
</div>

The visible elements get outlines, including `strong` and `small`. On a whole page, `*` also matches elements such as `html` and `body`, even if a matched element has no visible box.

---

## Match versus appearance

A selector finds elements; another CSS rule can still win for a property. A match does **not** promise every element will look identical.

> Use `*` when you intend a broad rule. Check unrelated elements too.
{.warning}
