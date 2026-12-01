# Add something after

`::before` creates a generated inline box at the start of the selected element's contents; `::after` creates one at the end. Use `content` with a quoted string to make it appear.

```css
.label::after {
  content: " ✦";
}
```

Like `::before`, it does not add an HTML element. It is for decoration: essential information belongs in HTML because generated text may not be read reliably by assistive technology.

---

## Predict the label

```html
<span class="label">Music</span>
```

```css
.label::before { content: "♪ "; }
.label::after  { content: " ✦"; }
```

<div class="qa question">Where will each decoration appear?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">The note appears before Music; the sparkle appears after it.</div>

<style>
.label-demo.label-demo.label-demo { background: white; color: #24213b; padding: 8px; }
.label-demo .label::before { content: "♪ "; }
.label-demo .label::after { content: " ✦"; }
</style>

<div class="label-demo fragment" data-fragment-index="0"><span class="label">Music</span></div>

---

## Rows count within their parent

`nth-child(odd)` and `nth-child(even)` count sibling elements from 1. Scope the rule to `tbody` so a header row in `thead` is not selected.

```css
tbody > tr:nth-child(odd) {
  background-color: lavender;
}
```

Rows 1 and 3 of a four-row body match; 2 and 4 do not.

---

## Style the header separately

The supplied `thead` rule colors the header, not the body. Change its `background-color` to the objective's header color.

```css
thead { background-color: lightblue; }
```

Keep the body stripes scoped to `tbody`. A row background can cover its parent header background; unscoped stripes may color the header row too.

---

## Predict the exact match

```html
<div data-audience="family">Workshop</div>
<div data-audience="family evening">Show</div>
```

```css
div[data-audience="family"] { color: purple; }
```

<div class="qa question">Which text turns purple?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">Only Workshop: <code>=</code> compares the entire attribute value.</div>

<style>
.audience-demo.audience-demo.audience-demo { background: white; color: #24213b; padding: 8px; }
.audience-demo div[data-audience="family"] { color: purple; }
</style>

<div class="audience-demo fragment" data-fragment-index="0"><div data-audience="family">Workshop</div><div data-audience="family evening">Show</div></div>

---

## Apply and inspect

Find the body rows and their audience values in the read-only HTML. Update the header color, then add scoped odd/even fills, exact-family emphasis, and heading decorations in CSS.

Compare the live design with the reference. Also inspect the CSS and both decoys: the visual score cannot establish which selector produced a match or guarantee unchanged pixels outside its mask.
