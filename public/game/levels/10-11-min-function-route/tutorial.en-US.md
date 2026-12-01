## One card, two spaces

```html
<div class="frame narrow">
  <div class="notice">Festival news</div>
</div>
<div class="frame wide">
  <div class="notice">Festival news</div>
</div>
```

Both notices use the same class. Their containing blocks have different widths.

---

## Choose the smaller width

```css [1|2|3|1-4]
.notice {
  box-sizing: border-box;
  width: min(100%, 300px);
}
```

The browser compares the comma-separated values and uses the smaller one.

---

## Predict

Each frame has no padding; its **content width** is 240px or 400px.

<div class="qa question">How wide is each notice?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The narrow notice is 240px: 100% is smaller. The wide notice is 300px: the pixel limit is smaller.</div>

---

## Set up the frames

```css
.frame { box-sizing: content-box; padding: 0; border: 2px solid; }
.narrow { width: 240px; }
.wide { width: 400px; }
.notice { box-sizing: border-box; width: min(100%, 300px); }
```

Each frame's content width is set independently.

---

## See the result

The first notice fills its frame. The second stops at 300px, leaving space in its wider frame.

<div class="rendered-result" role="img" aria-label="A 240 pixel notice fills a 240 pixel frame; a 300 pixel notice leaves 100 pixels free in a 400 pixel frame.">
<style>
.frame { box-sizing: content-box; padding: 0; border: 2px solid white; margin-bottom: 8px; }
.narrow { width: 240px; }
.wide { width: 400px; }
.notice { box-sizing: border-box; width: min(100%, 300px); background: #ffe28a; color: #24213d; }
</style>
<div class="frame narrow"><div class="notice">Festival news</div></div>
<div class="frame wide"><div class="notice">Festival news</div></div>
</div>

---

## Read the comparison

- `100%` follows each notice's containing block. {.fragment .fade-up data-fragment-index="0"}
- `300px` is a ceiling here, **not** a minimum. {.fragment .fade-up data-fragment-index="1"}
- At exactly 300px, both values are equal. {.fragment .fade-up data-fragment-index="2"}

---

## Apply it

For a width that fills a narrow container but stops growing at a chosen limit, compare `100%` with that pixel limit inside `min()`.

> With `border-box`, the declared width includes padding and borders.
{.info}
