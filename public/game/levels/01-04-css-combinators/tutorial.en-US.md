## Relationships in HTML

```html
<nav>
  <a>Home</a>
  <ul><li><a>Docs</a></li></ul>
</nav>
```

`Home` and `ul` are **children** of `nav`. Both links are **descendants** of `nav`, even though `Docs` is deeper. Children of the same parent are **siblings**.

---

## Descendant: a space

```html
<nav>
  <a>Home</a>
  <ul><li><a>Docs</a></li></ul>
</nav>
```

```css
nav a { color: teal; }
```

The space matches links anywhere inside `nav`, at any depth.

---

## Descendant check

```html
<nav><a>Home</a><ul><li><a>Docs</a></li></ul></nav>
```

<div class="qa question">

With `nav a`, which links turn teal: `Home`, `Docs`, or both?

</div>

<div class="qa answer fragment fade-down">

Both. Even the nested `Docs` link has `nav` as an ancestor.

</div>

---

## Child: `>`

```html
<nav>
  <a>Home</a>
  <ul><li><a>Docs</a></li></ul>
</nav>
```

```css
nav > a { color: teal; }
```

The link must be a **direct child** of `nav`.

---

## Preview the difference

<style>
.combinator-demo a { color: #c0d1e7; text-decoration: none; }
.combinator-demo.descendant nav a,
.combinator-demo.child nav > a { color: #53d6c6; }
.combinator-demo nav { margin-bottom: 0.6em; }
</style>

<div class="rendered-result">
  <div class="combinator-demo descendant"><strong>nav a:</strong> <nav><a>Home</a> · <span><a>Docs</a></span></nav></div>
  <div class="combinator-demo child"><strong>nav &gt; a:</strong> <nav><a>Home</a> · <span><a>Docs</a></span></nav></div>
</div>

Both links are descendants; only `Home` is a direct child.

---

## Child check

```html
<nav><a>Home</a><ul><li><a>Docs</a></li></ul></nav>
```

<div class="qa question">

With `nav > a`, is `Docs` teal?

</div>

<div class="qa answer fragment fade-down">

No. Its parent is `li`. Only `Home` is a direct child of `nav`.

</div>

---

## Next sibling: `+`

```html
<h2>News</h2>
<p>First</p>
<p>Second</p>
```

```css
h2 + p { color: teal; }
```

The `p` must share the `h2`'s parent and be the **next element** after it. Text and comments between elements do not break adjacency; another element does.

---

## Next-sibling check

```html
<h2>News</h2><p>First</p><p>Second</p>
```

<div class="qa question">

With `h2 + p`, which paragraphs turn teal?

</div>

<div class="qa answer fragment fade-down">

Only `First`. `Second` immediately follows another `p`, not the `h2`.

</div>

---

## Subsequent sibling: `~`

```html
<h2>News</h2>
<p>First</p>
<p>Second</p>
```

```css
h2 ~ p { color: teal; }
```

This matches every later `p` with the **same parent**. Other elements can intervene; earlier or nested paragraphs do not match.

---

## Subsequent-sibling check

```html
<h2>News</h2><p>First</p><p>Second</p>
```

<div class="qa question">

With `h2 ~ p`, which paragraphs turn teal?

</div>

<div class="qa answer fragment fade-down">

Both. They are later siblings of the heading, even though another element comes before `Second`.

</div>

---

## One rule, many selectors

A comma groups selectors that share declarations:

```css
nav > a,
h2 + p {
  color: teal;
}
```

The declaration is written once; each selector is still evaluated separately.

---

## Compare the relationships

```html
<section>
  <h2>Tips</h2>
  <p>One</p>
  <div><p>Two</p></div>
  <p>Three</p>
</section>
```

Consider `section p`, `section > p`, `h2 + p`, and `h2 ~ p`.

---

## Check yourself

```html
<section><h2>Tips</h2><p>One</p>
  <div><p>Two</p></div><p>Three</p></section>
```

<div class="qa question">

Which paragraphs match `section p`, `section > p`, `h2 + p`, and `h2 ~ p`?

</div>

<div class="qa answer fragment fade-down">

`section p`: One, Two, Three. `section > p`: One, Three. `h2 + p`: One. `h2 ~ p`: One, Three. Two is nested, not a sibling of the heading.

</div>
