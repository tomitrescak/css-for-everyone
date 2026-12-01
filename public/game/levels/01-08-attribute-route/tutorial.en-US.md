# Match the whole value

An attribute selector can match elements by an HTML attribute and its value.

---

## Festival events

```html
<div data-audience="family">Puppet workshop</div>
<div data-audience="adult">Evening recital</div>
<div data-audience="family">Outdoor painting</div>
```

```css
[data-audience="family"] {
  color: #ffce58;
}
```

The `=` form matches when the complete attribute value is `family`.

---

## Predict the color

```html
<div data-audience="family">Puppet workshop</div>
<div data-audience="adult">Evening recital</div>
<div data-audience="family">Outdoor painting</div>
```

<div class="qa question">

With `[data-audience="family"]`, which events turn gold?

</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">

The puppet workshop and outdoor painting. Both have the exact value `family`; the adult event does not.

</div>

---

## Exact value is not a word

```html
<div data-audience="family">One word</div>
<div data-audience="family evening">Two words</div>
```

`[data-audience="family"]` matches only the first value. By contrast, `[data-audience~="family"]` asks whether `family` is one space-separated word, so it matches both.

---

## Check your prediction

```html
<div data-audience="Family">A</div>
<div data-audience="family evening">B</div>
```

<div class="qa question">

Would `[data-audience="family"]` match either div?

</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">

Neither. The value must match as a whole and, for this `data-*` attribute, capitalization matters. An optional `i` flag changes the comparison to ASCII case-insensitive; it does not mean exact lowercase spelling.

</div>

---

## Watch the starter

The starter's selector matches no route block. In the preview, watch the runner fall at the first unsupported bridge. This is how Gem Runner represents a missing solid top border.

<iframe src="/gem-runner/en-US/advanced-selectors/01-08-attribute-route/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starter route: runner falls at an unsupported bridge" width="520" height="250" loading="lazy"></iframe>

---

## See an exact match

The solution preview shows the two bridges with gold solid tops. The scenery stays dark, and the striped panels above the route do not change.

<iframe src="/gem-runner/en-US/advanced-selectors/01-08-attribute-route/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Solution route: gold bridges and unchanged striped decoys" width="520" height="250" loading="lazy"></iframe>

---

## Apply the idea

Use the whole-value match, not a token, prefix, or case-insensitive comparison. The world fixes each bridge's top-border width and color; your selector supplies the solid style. Compare the read-only HTML values and check every visible block: the score alone does not verify exact matching.
