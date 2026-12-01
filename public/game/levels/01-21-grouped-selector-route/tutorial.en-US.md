## Two different classes

```html
<div class="notice">Doors open at six.</div>
<div class="reminder">Bring your ticket.</div>
<div class="aside">Times may change.</div>
```

Each `div` has a different class. `.notice` selects elements with the `notice` class.

---

## Share a declaration

```css [1|2|3|1-4]
.notice,
.reminder {
  color: teal;
}
```

The comma separates two selectors. An element matching either selector gets the declaration.

---

## See the result

The first two lines are teal. The aside keeps its usual color.

<div class="rendered-result">
<style>
.notice, .reminder { color: teal; }
</style>
<div class="notice">Doors open at six.</div>
<div class="reminder">Bring your ticket.</div>
<div class="aside">Times may change.</div>
</div>

---

## Predict the matches

```html
<div class="notice">A</div>
<div class="reminder">B</div>
<div class="aside">C</div>
```

<div class="qa question">Which lines does <code>.notice, .reminder</code> match?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">A and B. Each selector is checked independently; C matches neither.</div>

---

## A comma matters

```css
.notice, .reminder { color: teal; }
```

The comma means either selector can match. A space without a comma means something different: `.notice .reminder` selects a reminder *inside* a notice.

---

## Check your rule

You can put the selectors on one line or separate lines. Keep the comma between them.

> A mistake that makes one selector invalid can make the browser ignore the entire grouped rule.
{.warning}
