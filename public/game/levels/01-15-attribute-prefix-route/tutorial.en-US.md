# A shared beginning

```html
<div data-event="workshop-art">Painting</div>
<div data-event="workshop-music">Drumming</div>
<div data-event="concert-evening">Recital</div>
<div>Opening</div>
```

The first two values start with `workshop-`.

---

## Select the beginning

```css [1|2|1-3]
[data-event^="workshop-"] {
  color: purple;
}
```

`^=` asks whether the attribute value **starts with** the quoted text.

---

## Prefix result

Painting and Drumming turn purple; the other events do not.

<div class="rendered-result">
<style>
div[data-event], div:not([data-event]) { background: white; color: #24213b; }
div[data-event^="workshop-"] { color: purple; }
</style>
<div data-event="workshop-art">Painting</div>
<div data-event="workshop-music">Drumming</div>
<div data-event="concert-evening">Recital</div>
<div>Opening</div>
</div>

---

## Compare the selectors

Using the same four events:

- `[data-event]` matches all three marked events. {.fragment .fade-up data-fragment-index="0"}
- `[data-event="workshop-art"]` matches only Painting. {.fragment .fade-up data-fragment-index="1"}
- `[data-event^="workshop-"]` matches both workshops. {.fragment .fade-up data-fragment-index="2"}

---

## Presence result

This rule marks all three events that have the attribute, regardless of its value:

```css
[data-event] { border-left: 4px solid purple; }
```

<div class="rendered-result">
<style>
div { background: white; color: #24213b; }
[data-event] { border-left: 4px solid purple; }
</style>
<div data-event="workshop-art">Painting</div>
<div data-event="workshop-music">Drumming</div>
<div data-event="concert-evening">Recital</div>
<div>Opening</div>
</div>

---

## Exact-value result

This rule marks only Painting: its **whole** value is `workshop-art`.

```css
[data-event="workshop-art"] { border-left: 4px solid purple; }
```

<div class="rendered-result">
<style>
div { background: white; color: #24213b; }
[data-event="workshop-art"] { border-left: 4px solid purple; }
</style>
<div data-event="workshop-art">Painting</div>
<div data-event="workshop-music">Drumming</div>
<div data-event="concert-evening">Recital</div>
<div>Opening</div>
</div>

---

## Capital letters matter

For these `data-*` values, matching is case-sensitive: `workshop-` and `Workshop-` are different beginnings.

The prefix must start at the beginning of the value; text before it prevents a match.

---

## Predict

```html
<div data-event="workshop-art">A</div>
<div data-event="pre-workshop-art">B</div>
<div data-event="Workshop-music">C</div>
```

<div class="qa question">Which div matches <code>[data-event^="workshop-"]</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Only A. B has text before the prefix; C begins with a capital W.</div>
