# Interactive states select elements at the right moment

A pseudo-class adds a temporary state to a selector. The element stays the same; the rule matches while the state is true. This lesson uses `:hover`, `:focus`, and `:active`; the route uses `:hover` and `:focus`.

Reference: [MDN: Pseudo-classes](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Pseudo-classes).

---

## Hover a container to affect its child

`:hover` matches while the pointer is over an element. A space then reaches a descendant, so hovering a card can change something inside it:

```html
<article class="card">
  <h2>Field notes</h2>
  <p class="summary">A short preview of the article.</p>
</article>
```

```css [1|1-3]
.card:hover .summary {
  display: none;
}
```

---

## Try hovering the card

<style>.demo-card .card{width:230px;padding:12px;background:#d7eee9;border:3px solid #087c78;color:#163d3b}.demo-card .card h2,.demo-card .card .summary{color:#163d3b}.demo-card .summary{margin-bottom:0}.demo-card .card:hover .summary{display:none}</style>
<div class="demo-card rendered-result"><article class="card"><h2>Field notes</h2><p class="summary">Hover the card to tuck this preview away.</p></article></div>

`display: none` removes the box from layout. By contrast, `visibility: hidden` keeps its layout space, and `opacity: 0` makes it transparent while it still occupies layout space (and may still receive pointer input). These are different web-rendering effects.

<div class="qa question">

For `<div class="tile"><span class="caption">Details</span></div>`, what selector hides the caption while the pointer is anywhere over the tile?

</div>

<div class="qa answer fragment fade-down">

`.tile:hover .caption` — put the hover state on the container, then use a space to select its descendant.

</div>

---

## Focus an input to style a later sibling

`:focus` matches the element currently receiving keyboard or pointer input. Focus can remain after a click; clicking another control moves focus away. The general sibling combinator `~` reaches a later sibling, and a space can then reach a descendant:

```html
<input class="email" type="email">
<div class="field-note"><span class="hint">Use your work address.</span></div>
```

```css [1|1-3]
.email:focus ~ .field-note .hint {
  color: #087c78;
}
```

---

## Try focusing the input

<style>.demo-focus input{padding:8px;border:2px solid #176a8a}.demo-focus .field-note{display:inline-block;margin-left:8px;padding:8px;background:#eef5f7}.demo-focus .hint{color:#53636b}.demo-focus .email:focus ~ .field-note .hint{color:#087c78;font-weight:bold}</style>
<div class="demo-focus rendered-result"><input class="email" type="email" aria-label="Email address" placeholder="Email address"><div class="field-note"><span class="hint">Use your work address.</span></div></div>

<div class="qa question">

Given `<input class="search">` followed by `<span class="search-note">Ready</span>` in the same parent, write a selector that changes the note only while the input has focus.

</div>

<div class="qa answer fragment fade-down">

`.search:focus ~ .search-note` — focus the input, then use `~` to reach its later sibling.

</div>

---

## Active lasts only while a control is pressed

`:active` matches during activation, commonly while a mouse or touch press is held. It is not a toggle: the state ends when the press ends. A later sibling can respond to the active state of its button:

```html
<button class="expand">Hold to expand</button>
<p class="status">More details are available.</p>
```

```css [1|1-3]
.expand:active ~ .status {
  color: #087c78;
}
```

---

## Try pressing the button

<style>.demo-active button{padding:8px 14px;background:#e4f2f8;color:#173c55;border:2px solid #176a8a}.demo-active .status{display:inline-block;margin-left:10px;color:#53636b}.demo-active .expand:active ~ .status{color:#087c78;font-weight:bold}</style>
<div class="demo-active rendered-result"><button class="expand" type="button">Press and hold</button><span class="status">Status changes while pressed</span></div>

<div class="qa question">

For `<button class="save">Save</button><span class="feedback">Saving…</span>`, what selector styles the feedback only during the press?

</div>

<div class="qa answer fragment fade-down">

`.save:active ~ .feedback` — `:active` tracks the press, and `~` reaches the later sibling.

</div>

---

## Link states, briefly

`:link` matches an unvisited link with an `href`; `:visited` matches a link in browser history. The conventional order is LVHA: `:link`, `:visited`, `:hover`, `:active`.

```css
a:link { color: #087c78; }
a:visited { color: #8a4d75; }
a:hover { background: #e7f3b2; }
a:active { color: #c33b4b; }
```

Browsers restrict `:visited` styling to color-related properties and protect the computed values, so a page cannot inspect browsing history.

<div class="qa question">

An anchor has no `href` and has not been used as a link. Does `:link` match it?

</div>

<div class="qa answer fragment fade-down">

No. `:link` matches an unvisited link with an `href`.

</div>

---

## Apply the patterns to the route

Two gates and a teleport react to state. A gate is red, so it stops the runner; give it a different colour **only while it is hovered**. The teleport is paired with a pad of the same colour; give it the colour of another pad **only while it has focus**. When the state ends, the original colour returns by itself, because a state rule is only a temporary override.

<div class="qa question">

Which state keeps matching after you click an element, until you click something else?

</div>

<div class="qa answer fragment fade-down">

`:focus`. Hover ends when the pointer leaves; focus lasts until focus moves elsewhere.

</div>

---

## Watch the solution route

This is the actual route with solution CSS loaded. The preview does not automate pointer or keyboard actions; use the mouse as described in the objective. Watch how the state rules open the gates and switch the teleport pair.

<iframe src="/gem-runner/en-US/advanced-selectors/01-05-interactive-pseudo-classes/embed/?speed=1&amp;delay=1800&amp;version=solution" title="Interactive solution route: state rules open gates and switch the teleport" width="520" height="250" loading="lazy"></iframe>

After exploring the solution, replay the initial version and apply the patterns yourself.
