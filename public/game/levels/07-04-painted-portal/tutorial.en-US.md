## A background color

```html
<div class="sample"></div>
```

```css [1|2|1-3]
.sample {
  background-color: navy;
}
```

The selector chooses the `div`; the declaration sets its background color.

---

## Two classes together

```html
<div class="one two">Both</div>
<div class="one">Only one</div>
```

```css
.one.two { background-color: navy; }
```

`.one.two` matches the first `div`: both classes must be on the same element. It does not match the second.

---

## An image layer

```css [2|3|1-4]
.sample {
  background-color: navy;
  background-image: linear-gradient(gold, gold);
}
```

`background-image` supplies an image layer. This supplied gradient paints gold over the navy color.

---

## Rendered layers

This web component uses the CSS from the previous slide. The gold image covers its navy background color.

<div class="rendered-result">
<style>
.sample {
  background-color: navy;
  background-image: linear-gradient(gold, gold);
  color: #111;
  padding: 1rem;
}
</style>
<div class="sample">Gold image over navy color</div>
</div>

---

## Predict

```html
<div class="sample"></div>
```

```css
.sample {
  background-color: navy;
  background-image: linear-gradient(gold, gold);
}
```

<div class="qa question">The component looks gold. What is its computed background color?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Navy. The opaque image covers the color; it does not replace the background-color value.</div>

---

## Under the image

- The color can show through transparent parts of an image. {.fragment .fade-up data-fragment-index="0"}
- It can also serve as a fallback if an image fails to load. {.fragment .fade-up data-fragment-index="1"}
- Changing the color does not change the image. {.fragment .fade-up data-fragment-index="2"}
