# Let ordinary rules work

When two declarations compete, check importance, specificity, and source order in that order. `!important` can make an otherwise ordinary conflict harder to reason about. Prefer normal declarations and selectors that describe the component.

The examples use ordinary, unlayered author rules. Other origins and inline styles need additional context; there is no universal “last rule always wins” shortcut.

---

## Importance can outrank specificity

Both selectors match the heading. In this example, the shared rule's important declaration wins even though the featured rule appears later.

```html
<article class="event-card featured">
  <h2>Lantern workshop</h2>
</article>
```

```css
.event-card h2 { color: purple !important; }
.featured h2 { color: coral; }
```

<div class="qa question">Which color does the heading use?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Purple. Importance is considered before specificity and source order.</div>

---

## See the winning declaration

The rendered example uses the same competing rules.

<style>
.cascade-demo { padding: 12px; color: #30243b; background: #f1eef5; font: 16px Arial, sans-serif; }
.cascade-demo article { padding: 10px; background: #fff9f0; border: 2px solid #9a7aa3; }
.cascade-demo h2 { margin: 0; font-size: 18px; }
.cascade-demo .event-card h2 { color: purple !important; }
.cascade-demo .featured h2 { color: coral; }
</style>

<div class="cascade-demo"><article class="event-card featured"><h2>Lantern workshop</h2></article></div>

The heading is purple because the shared rule is important.

---

## Remove importance, then resolve the tie

These selectors have equal specificity: each has one class and one type selector. With equal importance, the later rule wins.

```css [1|2]
.event-card h2 { color: purple; }
.featured h2 { color: coral; }
```

<div class="qa question">Which color wins after importance is removed?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Coral. Both selectors match the featured heading and have equal specificity, so the later rule wins.</div>

---

## Keep shared styles shared

The normal `.event-card h2` rule still styles both event titles. The later `.featured h2` rule changes only the featured title.

<style>
.cascade-fixed-demo { padding: 12px; color: #30243b; background: #f1eef5; font: 16px Arial, sans-serif; }
.cascade-fixed-demo article { margin: 8px 0; padding: 10px; background: #fff9f0; border: 2px solid #9a7aa3; }
.cascade-fixed-demo h2 { margin: 0; font-size: 18px; }
.cascade-fixed-demo .event-card h2 { color: purple; }
.cascade-fixed-demo .featured h2 { color: coral; }
</style>

<div class="cascade-fixed-demo">
  <article class="event-card featured"><h2>Lantern workshop</h2><p>Doors at ten.</p></article>
  <article class="event-card"><h2>Garden concert</h2><p>Music at six.</p></article>
</div>

---

## Let body text inherit

The page declares the text color. Event descriptions do not need duplicate color declarations; their text inherits the page color. A parent's border is not inherited by its child text.

```css
.festival-page { color: #30243b; border: 2px solid #9a7aa3; }
.event-card p { margin: 4px 0; }
```

The card titles have their own color rules, while descriptions and times keep the inherited page color.
