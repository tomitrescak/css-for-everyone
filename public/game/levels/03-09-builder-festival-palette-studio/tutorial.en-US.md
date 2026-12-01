## Custom properties inherit

Custom properties written with `--` inherit by default unless a nearer rule overrides them. `var()` inserts the inherited value into a property such as `color` or `border-left`.

```css
.accent-demo {
  --accent: #8A4F24;
  color: #263642;
  background-color: #FBF5EA;
  border-left: 5px solid var(--accent, #5A365F);
  padding: 12px;
}

.accent-demo strong {
  color: var(--accent, #5A365F);
}
```

---

## See the inherited value

```html
<div class="accent-demo"><p>Gallery guide: <strong>Meet at 6:30</strong>.</p></div>
```

<div class="rendered-result">
<style>
.accent-demo {
  --accent: #8A4F24;
  color: #263642;
  background-color: #FBF5EA;
  border-left: 5px solid var(--accent, #5A365F);
  padding: 12px;
}
.accent-demo strong {
  color: var(--accent, #5A365F);
}
</style>
<div class="accent-demo">
  <p>Gallery guide: <strong>Meet at 6:30</strong>.</p>
</div>
</div>

The parent’s brown `--accent` appears on the nested time; this gallery example differs from the festival challenge.

<div class="qa question">Why is the time brown without its own --accent?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">The parent’s --accent inherits; var() uses it for color.</div>

---

## When no value is inherited

If `--accent` is absent from an element and its ancestors, the second `var()` argument supplies a fallback:

```css
.fallback-demo strong {
  color: var(--accent, #5A365F);
}
```

The fallback is for a missing or guaranteed-invalid custom property. It is not a general browser-compatibility switch: if a defined value is invalid for the consuming property, substitution can invalidate that declaration instead of using the fallback. `var()` supplies property values, not selector names or media-query conditions.

---

## See the fallback

```html
<div class="fallback-demo"><p>Workshop begins at <strong>6:30 PM</strong>.</p></div>
```

<div class="rendered-result">
<style>
.fallback-demo strong {
  color: var(--accent, #5A365F);
}
</style>
<div class="fallback-demo">
  <p>Workshop begins at <strong>6:30 PM</strong>.</p>
</div>
</div>

The time appears in plum because neither it nor its ancestors defines `--accent`.

<div class="qa question">With no --accent on this element or its ancestors, what supplies the time’s color?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">The fallback color, #5A365F.</div>

---

## Check text against its real background

`color` sets text color; `background-color` sets the surface behind it. Contrast is a relationship between text and the color actually behind it.

For normal-sized text, WCAG AA’s minimum is **4.5:1**. The C2 palette was checked with the WebAIM Contrast Checker:

- Page text `#24213D` on page background `#FFF8E8`: **14.59:1**
- Card text `#FFF8E8` on card background `#24213D`: **14.59:1**
- Accent heading `#9C174D` on page background `#FFF8E8`: **7.51:1**
- Status text `#FFF8E8` on status background `#9C174D`: **7.51:1**
- Fallback `#5A365F` with `#FFF8E8`, in either text/background order: **9.33:1**

All target pairings exceed 4.5:1. These palette values are opaque, so no alpha compositing is needed.

---

## Apply the page and card palette

The starter’s green surfaces differ from the reference, though its text remains readable. Set the supplied colors on the matching page and card rules:

- Page background: `#FFF8E8`
- Page text: `#24213D`
- Card background: `#24213D`
- Card text: `#FFF8E8`

Compare both surfaces with the reference.

---

## Share one accent

Set `--accent` on `.festival-page` to `#9C174D`. The heading, card rule, and status panel inherit that value through their three `var(--accent, #5A365F)` uses.

Keep the fallback in each `var()` call, then inspect the CSS source to confirm one inherited value feeds all three details. The image score and CSS budget cannot enforce custom-property reuse; direct color literals can imitate the image.

---

## Keep the status meaningful

The HTML already says “Registration open — Tickets are available at the welcome desk.” The accent panel reinforces the status visually, but does not carry its meaning. The sentence remains understandable in grayscale.
