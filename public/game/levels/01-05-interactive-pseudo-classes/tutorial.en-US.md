# Interactive pseudo-classes

A pseudo-class adds a temporary state to a selector. The element stays the same; the browser updates which CSS rule matches as the user interacts. This lesson focuses on `:hover`, `:focus`, and `:active`. Sources: [MDN: Pseudo-classes](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Pseudo-classes) and [W3Schools: CSS Pseudo-classes](https://www.w3schools.com/css/css_pseudo_classes.asp).

---

## Hover: pointer is over the element

`:hover` matches while the pointer is over an element. It stops matching after the pointer leaves. Touch interfaces do not always provide a dependable hover state.

```css [1|1-3]
button:hover {
  background-color: #087c78;
  color: white;
}
```

<div class="demo-hover"><style>.demo-hover button{background:#d7eee9;color:#163d3b;border:2px solid #087c78;padding:8px 14px}.demo-hover button:hover{background:#087c78;color:white}</style><button type="button">Move the pointer here</button></div>

<div class="qa question">

What happens to the preview button when the pointer leaves it?

</div>

<div class="qa answer fragment fade-down">

The hover rule stops matching, so the button returns to its normal appearance.

</div>

---

## Focus: this element is selected for input

`:focus` matches the element that currently receives keyboard or pointer input. Buttons can receive keyboard focus, and focus commonly remains after a click. Keep a visible focus indicator.

```css [1|1-4]
button:focus {
  outline: 3px solid #c33b4b;
  outline-offset: 2px;
}
```

<div class="demo-focus"><style>.demo-focus button{background:#fff;color:#173c55;border:2px solid #176a8a;padding:8px 14px}.demo-focus button:focus{outline:3px solid #c33b4b;outline-offset:2px}</style><button type="button">Click or Tab to focus</button></div>

<div class="qa question">

Does the focus outline disappear just because the mouse button is released?

</div>

<div class="qa answer fragment fade-down">

No. Focus can remain after the press ends. It moves when another element receives focus or focus leaves the document.

</div>

---

## Active: the element is being activated

`:active` matches during an activation, commonly while a mouse or touch press is held. It is brief; do not use it as a persistent toggle.

```css [1|1-3]
button:active {
  transform: translateY(2px);
  background-color: #a7d4ee;
}
```

<div class="demo-active"><style>.demo-active button{background:#e4f2f8;color:#173c55;border:2px solid #176a8a;padding:8px 14px}.demo-active button:active{transform:translateY(2px);background:#a7d4ee}</style><button type="button">Press and hold</button></div>

<div class="qa question">

Which state can remain after release: `:active` or `:focus`?

</div>

<div class="qa answer fragment fade-down">

`:focus` can remain. `:active` describes the short activation period.

</div>

---

## Link states and privacy

`:link` matches an unvisited link with an `href`; `:visited` matches a link in browser history. The common cascade order for these link states is **LVHA**: `:link`, `:visited`, `:hover`, `:active`.

```css
a:link { color: #087c78; }
a:visited { color: #8a4d75; }
a:hover { background-color: #e7f3b2; }
a:active { color: #c33b4b; }
```

<div class="demo-links"><style>.demo-links a:link{color:#087c78}.demo-links a:visited{color:#8a4d75}.demo-links a:hover{background:#e7f3b2}.demo-links a:active{color:#c33b4b}</style><a href="#link-one">First resource</a> · <a href="#link-two">Second resource</a></div>

Browsers limit which properties `:visited` can affect and restrict exposing that state to script. This protects browsing history. Do not rely on `getComputedStyle()` to determine whether a visitor has followed a link.

<div class="qa question">

Does `:link` match an anchor that has no `href`?

</div>

<div class="qa answer fragment fade-down">

No. An anchor needs an `href` to be a link, and `:link` matches only an unvisited link.

</div>

---

## Apply the states to the runner

The fixed route places a focusable switch before two trap tiles. The switch and traps are siblings; each spike is inside its trap. Use the already learned sibling and descendant relationships to target the hazards, then choose an interaction state that can stay active long enough for the runner to cross.

<iframe src="/gem-runner/en-US/selectors/01-05-interactive-pseudo-classes/embed/?speed=1&amp;delay=1800&amp;version=solution" title="Solution preview: compare the focused switch and the retracted spikes" width="520" height="250" loading="lazy"></iframe>

The live preview runs the solved route. Observe the switch and spike tiles, then edit the level CSS yourself and replay the initial version to check your rule.

<div class="qa question">

Which interaction state can remain active while the runner crosses after the pointer moves away?

</div>

<div class="qa answer fragment fade-down">

`:focus` can remain on the button. `:hover` works while the pointer stays over it, and `:active` is only temporary.

</div>
