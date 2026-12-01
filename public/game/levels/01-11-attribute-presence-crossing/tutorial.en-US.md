# Marked festival notices

A festival page marks notices that have an organizer note:

```html
<div data-note="">Workshop</div>
<div data-note="staff">Recital</div>
<div data-note="access">Exhibition</div>
<div>Opening ceremony</div>
```

The first attribute is **present**, even though its value is empty. The last notice has no `data-note` attribute.

---

## Select by presence

```css [1|2|1-3]
[data-note] {
  border-left: 4px solid purple;
}
```

The selector asks whether the attribute exists, not what its value is.

---

## Presence result

The first three notices get a purple left border. The opening ceremony has no `data-note`, so it does not.

<div class="notice-preview">
<style>
.notice { background: #f1eafa; color: #24213b; padding: 6px 10px; margin: 4px 0; }
[data-note] { border-left: 4px solid purple; }
</style>
<div class="notice" data-note="">Workshop</div>
<div class="notice" data-note="staff">Recital</div>
<div class="notice" data-note="access">Exhibition</div>
<div class="notice">Opening ceremony</div>
</div>

---

## Compare exact value

```css
[data-note="staff"] {
  border-left: 4px solid purple;
}
```

The `=` form asks for the **entire value** `staff`, not just the attribute's presence.

---

## Exact-value result

Only the recital has the exact value `staff`.

<div class="notice-preview">
<style>
.notice { background: #f1eafa; color: #24213b; padding: 6px 10px; margin: 4px 0; }
[data-note="staff"] { border-left: 4px solid purple; }
</style>
<div class="notice" data-note="">Workshop</div>
<div class="notice" data-note="staff">Recital</div>
<div class="notice" data-note="access">Exhibition</div>
<div class="notice">Opening ceremony</div>
</div>

---

## Check the difference

```html
<div data-note="">A</div>
<div data-note="staff">B</div>
<div data-note="access">C</div>
<div>D</div>
```

<div class="qa question">Which notices match <code>[data-note]</code>? Which match <code>[data-note=""]</code>?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Presence matches A, B and C. The exact empty value matches only A. D has no attribute.</div>
