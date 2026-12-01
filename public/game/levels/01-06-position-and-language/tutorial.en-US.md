## Position and language are selector clues

Pseudo-classes can describe where an element sits among its siblings or the language that applies to it. This lesson uses `:first-child`, `:last-child`, `:nth-child()`, and `:lang()`.

The runner challenge uses these selectors to distinguish gaps from ground and to find French-language panels. First learn what each selector matches on an ordinary page.

---

## Siblings and `:first-child`

Elements are siblings when they share the same parent. Their order comes from the HTML:

```html
<ul>
  <li>Tea</li>
  <li>Coffee</li>
  <li>Water</li>
</ul>
```

The three `li` elements share a parent. Add `:first-child` after a type selector to match that type only when it is the parent's first element child:

```css
li:first-child {
  font-weight: bold;
}
```

In the list, only **Tea** is bold. The selector checks its position within its parent; it does not mean “first `li` wherever one appears.” Text and comments do not become element children.

---

## A practical first-child use

An article often gives its opening paragraph a little extra emphasis:

```html
<article>
  <p>Start here: a short introduction.</p>
  <p>Then read the supporting detail.</p>
</article>
```

```css
p:first-child {
  color: #176a8a;
}
```

The first paragraph matches because it is also the first element child of `article`.

---

## Check the parent, not the page

Every parent has its own first child. A selector may therefore match the first element in many separate cards:

```html
<section><h2>News</h2><p>Latest stories</p></section>
<section><h2>Guides</h2><p>Helpful tips</p></section>
```

`h2:first-child` matches both headings. Each is first inside its own `section`.

<div class="qa question">

In `<article><h2>Title</h2><p>Intro</p></article>`, which element matches `h2:first-child`?

</div>

<div class="qa answer fragment fade-down">

The `h2`. It is the first element child of its `article`.

</div>

---

## The type before the colon still matters

The tag name and the pseudo-class work together:

```html
<div>
  <h2>Title</h2>
  <p>Intro</p>
</div>
```

`p:first-child` matches nothing here. The first child is an `h2`, not a `p`. The pseudo-class does not skip other element types.

---

## `:last-child` selects a menu's final link

Navigation menus often remove the separator after their final item:

```html
<nav>
  <a href="/news">News</a>
  <a href="/about">About</a>
  <a href="/help">Help</a>
</nav>
```

```css
a:last-child {
  margin-right: 0;
}
```

`:last-child` matches the parent's last element child. Only the final link in each `nav` is selected; the rule applies separately inside every menu.

<div class="qa question">

If a new link is appended after `Help`, does the old `Help` link still match `a:last-child`?

</div>

<div class="qa answer fragment fade-down">

No. The new final link becomes the last element child; `Help` is no longer last.

</div>

---

## First and last still count every element

The tag selector does not change how position is counted:

```html
<div>
  <h2>Title</h2>
  <p>Opening paragraph</p>
  <p>Closing paragraph</p>
</div>
```

`p:last-child` matches the final paragraph. `p:first-child` matches none, because the first child is the heading.

---

## Read position before writing a selector

For `:first-child` and `:last-child`, use this sequence:

1. Find the element's parent.
2. List its element children in source order.
3. Check whether the candidate is at the required end.

Text indentation and HTML comments do not change the child positions.

<div class="qa question">

Which element is first in `<div>Text<!-- note --><span>A</span><strong>B</strong></div>`?

</div>

<div class="qa answer fragment fade-down">

The `span`. Text and the comment are not element children.

</div>

---

## `:nth-child(number)` counts from one

Use an integer inside `:nth-child()` to select that numbered element child:

```css
li:nth-child(3) {
  font-weight: bold;
}
```

The first child is number `1`, so this selects the third list item. There is no child number zero.

---

## Count all element types

Suppose a card contains different tags:

```html
<div>
  <h2>Journal</h2>
  <p>Read the story</p>
  <a href="/story">Open</a>
  <p>Updated today</p>
</div>
```

`p:nth-child(4)` matches **Updated today**. The `h2`, `p`, and `a` all count toward the position.

---

## Number the mixed children

For that card, the positions are:

| Position | Element |
|---:|---|
| 1 | `h2` |
| 2 | `p` |
| 3 | `a` |
| 4 | `p` |

`p:nth-child(3)` matches nothing: child 3 is an `a`. First determine the position, then check whether the tag also matches.

<div class="qa question">

In the card above, what does `a:nth-child(3)` select?

</div>

<div class="qa answer fragment fade-down">

The `a` link, because it is both an `a` and the third element child.

</div>

---

## A bare number selects one position

The argument `4` means only child 4:

```css
tr:nth-child(4) {
  background-color: #eef5f7;
}
```

With the `tr` type selector, the fourth element must also be a table row. Other elements still count if they are children of the same parent.

---

## Pick the numbered child

```html
<ul>
  <li>Tea</li>
  <li>Coffee</li>
  <li>Milk</li>
  <li>Juice</li>
</ul>
```

<div class="qa question">

Which item matches `li:nth-child(3)`, and which matches `li:nth-child(5)`?

</div>

<div class="qa answer fragment fade-down">

**Milk** matches child 3. Nothing matches child 5, because the list has only four element children.

</div>

---

## Odd and even make repeating patterns

For alternating items, use the keywords `odd` and `even`:

```css
li:nth-child(odd) {
  background-color: #eef5f7;
}

li:nth-child(even) {
  background-color: #ffffff;
}
```

Odd positions are `1, 3, 5, …`; even positions are `2, 4, 6, …`. The sequence starts at one.

---

## Zebra stripes in a real table

Alternating table rows can help readers scan across columns:

```html
<tbody>
  <tr><td>Monday</td><td>Open</td></tr>
  <tr><td>Tuesday</td><td>Closed</td></tr>
  <tr><td>Wednesday</td><td>Open</td></tr>
</tbody>
```

```css
tr:nth-child(even) {
  background-color: #eef5f7;
}
```

The second row is shaded; the first and third are not.

---

## Odd and even restart for each parent

The pattern starts again inside every parent:

```html
<ul><li>A</li><li>B</li></ul>
<ul><li>C</li><li>D</li></ul>
```

`li:nth-child(odd)` matches **A** and **C**. Each is child 1 of a different list.

<div class="qa question">

Which positions match `li:nth-child(even)` in a list of five items?

</div>

<div class="qa answer fragment fade-down">

Positions 2 and 4. Position 5 is odd.

</div>

### The type is a filter, not a counting rule

`s:nth-child(odd)` means “an `s` element that occupies an odd child position.” It does not mean “every other `s`, ignoring other tags.”

If the parent contains `s`, `span`, `s`, `b`, `s`, the matching `s` children are at positions 1, 3, and 5.

---

## Odd and even across mixed children

```html
<div>
  <p>One</p>
  <hr>
  <p>Two</p>
  <p>Three</p>
</div>
```

<div class="qa question">

Which `p` matches `p:nth-child(even)`?

</div>

<div class="qa answer fragment fade-down">

**Three.** The `hr` is child 2, **Two** is child 3, and **Three** is child 4.

</div>

---

### `:nth-of-type()` counts a different list

`:nth-child()` numbers every element child, then checks the tag. `:nth-of-type()` numbers only siblings with the same tag:

```html
<div>
  <s>One</s>
  <b>Marker</b>
  <s>Two</s>
  <s>Three</s>
</div>
```

- `s:nth-child(3)` matches **Two**.
- `s:nth-of-type(3)` matches **Three**.

Mixed tags can make these positions point to different elements.

---

## Compare child and type counts

```html
<div>
  <b>Marker</b>
  <s>Red</s>
  <s>Blue</s>
</div>
```

<div class="qa question">

Which element matches `s:nth-child(3)`, and which matches `s:nth-of-type(2)`?

</div>

<div class="qa answer fragment fade-down">

`s:nth-child(3)` matches **Blue**: it is the third child. `s:nth-of-type(2)` also matches **Blue**, because it is the second `s`. Different counting rules can agree.

</div>

---

## Predict a mixed odd/even pattern

```html
<div>
  <s>One</s>
  <span>Two</span>
  <s>Three</s>
  <b>Four</b>
  <s>Five</s>
</div>
```

The `s` elements occur at positions 1, 3, and 5 even though other tags are between them.

<div class="qa question">

Which text matches `s:nth-child(even)` in this example?

</div>

<div class="qa answer fragment fade-down">

None. The even children are `span` at 2 and `b` at 4; no `s` is in an even position.

</div>

---

## Language belongs to content

HTML's `lang` attribute identifies the language of content. A nested element can inherit the language from an ancestor unless it declares another language:

```html
<article lang="en">
  <p>This paragraph is English.</p>
  <blockquote lang="fr">Bonjour !</blockquote>
</article>
```

The paragraph is English by inheritance. The quotation declares French.

---

## `:lang()` matches the language in effect

Use `:lang()` with a language tag or range:

```css
:lang(fr) {
  quotes: "«" "»";
}
```

An element can match because it declares French itself or inherits French from an ancestor. Language tags are not case-sensitive.

---

## Predict inherited language

```html
<main lang="de">
  <p>Hallo</p>
  <p lang="en">Hello</p>
  <p>Tschüss</p>
</main>
```

<div class="qa question">

Which paragraphs match `p:lang(de)`?

</div>

<div class="qa answer fragment fade-down">

**Hallo** and **Tschüss**. Both inherit German from `main`; the English declaration on the middle paragraph interrupts inheritance.

</div>

---

## Regional variants match the language range

`:lang(fr)` also matches regional variants such as `fr-CA` and `fr-FR`. A language range is not merely an exact string comparison.

```html
<p lang="fr">Bonjour</p>
<p lang="fr-CA">Allô</p>
<p lang="en">Hello</p>
```

Both French paragraphs match `:lang(fr)`; the English paragraph does not.

---

## Inheritance can reach several descendants

```html
<section lang="fr">
  <p>Texte français</p>
  <span lang="en">English note</span>
  <em lang="fr-CA">Texte canadien</em>
</section>
```

`:lang(fr)` matches the section, the inheriting paragraph, and the regional French `em`. The explicitly English `span` does not match.

---

## `:lang()` is not the same as `[lang]`

An attribute selector checks for an attribute on the element itself. For example, `[lang="fr"]` only checks for that exact declared value.

`:lang(fr)` checks the language that applies to the element. It can include inherited language and regional tags such as `fr-CA`. `[lang|="fr"]` can include explicit `fr-CA` values, but still does not select a descendant with no `lang` attribute just because it inherits French.

---

## Check inheritance and the regional tag

```html
<div lang="fr">
  <p>Bonjour</p>
  <p lang="en">Hello</p>
  <p lang="fr-CA">Allô</p>
</div>
```

The `p` elements have different effective languages: inherited French, explicit English, and Canadian French.

<div class="qa question">

Which paragraphs match `:lang(fr)`?

</div>

<div class="qa answer fragment fade-down">

The first and third. The first inherits French; the third uses the `fr-CA` regional variant.

</div>

---

## Ranges work in one direction

`:lang(fr)` is a broad range, so it accepts `fr-CA`. A narrower range such as `:lang(fr-CA)` is more specific:

```html
<p lang="fr">Bonjour</p>
<p lang="fr-CA">Allô</p>
<p lang="fr-FR">Salut</p>
```

<div class="qa question">

Which paragraphs match `p:lang(fr-CA)`?

</div>

<div class="qa answer fragment fade-down">

Only **Allô**. Plain `fr` is less specific than the requested Canadian range, and `fr-FR` is a different region.

</div>


---

## Does a regional tag match English?

```html
<p lang="en-GB">Colour</p>
<p lang="en-US">Color</p>
<p lang="es">Color</p>
```

<div class="qa question">

Which paragraphs match `p:lang(en)`?

</div>

<div class="qa answer fragment fade-down">

**Colour** and **Color** with `en-GB` and `en-US`. The Spanish paragraph is not English.

</div>


---

## Review: position and language together

Selectors can chain pseudo-classes when every condition must be true:

```html
<div lang="es">
  <b>A</b>
  <i>B</i>
  <b lang="en">C</b>
  <b>D</b>
</div>
```

<div class="qa question">

Which element matches `b:nth-child(even):lang(es)`?

</div>

<div class="qa answer fragment fade-down">

**D.** It is a `b`, child 4, and inherits Spanish. `C` is odd and English; `B` is the wrong tag.

</div>


---

## Review: every parent counts

```html
<ul><li>1</li><li>2</li><li>3</li><li>4</li></ul>
<ul><li>5</li><li>6</li><li>7</li><li>8</li></ul>
<ul><li>9</li><li>10</li><li>11</li><li>12</li></ul>
```

<div class="qa question">

How many `li` elements match `li:nth-child(odd)`, and how many match `li:last-child`?

</div>

<div class="qa answer fragment fade-down">

Six `li` elements are odd: two per list. Three are last children, one per list.

</div>


---

## Watch the unfinished route

This live preview loads the actual starter. The runner moves from the start toward the first gap; no CSS has made that gap solid yet.

<iframe src="/gem-runner/en-US/advanced-selectors/01-06-position-and-language/embed/?speed=1&amp;delay=1000&amp;version=initial" title="Unfinished starter: observe the runner fall at the first gap before reaching the gems" width="520" height="200" loading="lazy"></iframe>

<div class="qa question">

Why can't the starter runner reach the first gem?

</div>

<div class="qa answer fragment fade-down">

The first panel is a gap with no solid border. The runner falls before it reaches the later ground panel and gem.

</div>

---

## Apply the ideas in order

For each row, use the element's tag and its position among all element siblings. Then check which children inherit French and which explicitly override it.

- Use first/last position only within the relevant parent.
- Count every element child for a numeric or odd/even position.
- For language, consider the element's own `lang` and its ancestors.
- Avoid a selector that also matches a striped barrier.

The tutorial's examples are general patterns. Inspect the fixed HTML and make the route-specific matches yourself.

---

## Sources and further reading

- [MDN: `:first-child`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3Afirst-child)
- [MDN: `:last-child`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3Alast-child)
- [MDN: `:nth-child()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3Anth-child)
- [MDN: `:nth-of-type()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3Anth-of-type)
- [MDN: `:lang()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/%3Alang)
- [CSS-Tricks: `:nth-child`](https://css-tricks.com/almanac/pseudo-selectors/n/nth-child/)

These references explain selector behavior and examples. The runner's collision and border rules are game-specific.
