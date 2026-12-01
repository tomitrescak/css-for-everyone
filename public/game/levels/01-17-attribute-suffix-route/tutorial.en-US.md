# Shared endings

```html
<div data-event="art-evening">Painting</div>
<div data-event="music-evening">Drumming</div>
<div data-event="evening-preview">Preview</div>
<div>Opening</div>
```

The first two values end in `-evening`. The third starts with `evening`, but ends differently.

---

## Select an ending

```css [1|2|1-3]
[data-event$="-evening"] {
  color: purple;
}
```

`$=` selects an element when its attribute value ends with the quoted text.

---

## See the result

Painting and Drumming become purple. Preview and Opening do not.

<div class="rendered-result">
<style>
.festival-example { background: white; color: #24213b; padding: 8px; }
.festival-example [data-event$="-evening"] { color: purple; }
</style>
<div class="festival-example">
<div data-event="art-evening">Painting</div>
<div data-event="music-evening">Drumming</div>
<div data-event="evening-preview">Preview</div>
<div>Opening</div>
</div>
</div>

---

## Compare familiar selectors

Using those four events:

- `[data-event]` matches all three marked events. {.fragment .fade-up data-fragment-index="0"}
- `[data-event="art-evening"]` matches Painting only. {.fragment .fade-up data-fragment-index="1"}
- `[data-event$="-evening"]` matches Painting and Drumming. {.fragment .fade-up data-fragment-index="2"}

---

## The whole ending

The suffix can be the entire value or the end of a longer value:

```html
<div data-event="-evening">Evening</div>
<div data-event="art-evening">Painting</div>
<div data-event="art-evening-extra">Extra</div>
```

`[data-event$="-evening"]` matches the first two, not the third.

---

## Check the ending

<div class="rendered-result">
<style>
.ending-example { background: white; color: #24213b; padding: 8px; }
.ending-example [data-event$="-evening"] { color: purple; }
</style>
<div class="ending-example">
<div data-event="-evening">Evening</div>
<div data-event="art-evening">Painting</div>
<div data-event="art-evening-extra">Extra</div>
</div>
</div>

The extra text after `-evening` prevents the last match.

---

## Predict

```html
<div data-event="dance-evening">A</div>
<div data-event="evening-dance">B</div>
<div data-event="dance-Evening">C</div>
```

<div class="qa question">Which div matches <code>[data-event$="-evening"]</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Only A. B has text after the tested ending; C uses a capital E. These data-* values are case-sensitive.</div>
