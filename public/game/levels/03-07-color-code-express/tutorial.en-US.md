## Paint a box

`background-color` sets a box's background color.

```html
<div class="sample"></div>
```

```css [1|2|1-3]
.sample {
  background-color: navy;
}
```

The selector chooses the `div`; the declaration gives its background a named color.

---

## Name or hex

```css
.first  { background-color: navy; }
.second { background-color: #000080; }
```

These are two ways to specify the same color. The browser resolves declarations into computed values.

---

## A notice with layers

This notice has an HTML data attribute and two background layers.

```html
<div class="notice" data-color="coral">Doors open at six.</div>
```

```css
.notice {
  background-color: indigo;
  background-image: linear-gradient(beige, beige);
  color: #242038;
}
```

---

## See the notice

<div class="rendered-result">
<style>
.notice {
  background-color: indigo;
  background-image: linear-gradient(beige, beige);
  color: #242038;
  padding: 12px;
}
</style>
<div class="notice" data-color="coral">Doors open at six.</div>
</div>

The opaque beige gradient is an image painted over the color. The computed `background-color` is still indigo.

`data-color="coral"` stores HTML data; it does not set the CSS color by itself. A stylesheet or program could use that data separately.

---

## Predict the underlying color

```html
<div class="sample" data-color="gold"></div>
```

```css
.sample {
  background-color: navy;
  background-image: linear-gradient(white, white);
}
```

<div class="qa question">What is the computed background color: gold, white, or navy?</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">Navy. The white gradient is an image painted above the color. The HTML attribute does not itself set the CSS color.</div>
