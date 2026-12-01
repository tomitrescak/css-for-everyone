# Find text inside a value

```html
<div data-event="art-show">Exhibition</div>
<div data-event="music-art-night">Concert</div>
<div data-event="night-art">Workshop</div>
<div data-event="party">Celebration</div>
<div data-event="Art-show">Gallery</div>
<div>Opening</div>
```

We want values containing the characters `art`.

---

## Select a substring

```css [1|2|1-3]
[data-event*="art"] {
  color: purple;
}
```

`*=` matches when the quoted text occurs **anywhere** in the attribute value.

---

## Preview the result

Exhibition, Concert, Workshop, and Celebration become purple. Gallery and Opening do not.

<div class="rendered-result">
<style>
.example { background: white; color: #24213b; padding: 8px; }
.example [data-event*="art"] { color: purple; }
</style>
<div class="example">
  <div data-event="art-show">Exhibition</div>
  <div data-event="music-art-night">Concert</div>
  <div data-event="night-art">Workshop</div>
  <div data-event="party">Celebration</div>
  <div data-event="Art-show">Gallery</div>
  <div>Opening</div>
</div>
</div>

`party` matches because `art` is inside the word. Substring matching does not require a separate word.

---

## Compare positions

Using the same example:

- `[data-event^="art"]`: Exhibition only. {.fragment .fade-up data-fragment-index="0"}
- `[data-event$="art"]`: Workshop only. {.fragment .fade-up data-fragment-index="1"}
- `[data-event*="art"]`: Exhibition, Concert, Workshop, and Celebration. {.fragment .fade-up data-fragment-index="2"}

A substring can be at the beginning, middle, or end.

---

## Predict

```html
<div data-event="pre-art-show">A</div>
<div data-event="Art-show">B</div>
<div data-event="show">C</div>
<div>D</div>
```

<div class="qa question">Which div matches <code>[data-event*="art"]</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Only A. B has a capital A; C lacks the text; D lacks the attribute. These data-* values are case-sensitive.</div>
