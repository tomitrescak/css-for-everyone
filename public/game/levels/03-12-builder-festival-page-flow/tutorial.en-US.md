## Normal flow: a quick review

In normal flow, block boxes generally begin on a new line. Inline boxes flow with nearby text and can wrap. The element's `display` value controls how its box participates in layout; it does not change the HTML element's meaning.

```html
<article class="flow-example">
  <h2 class="demo-title">Opening night</h2>
  <p class="demo-copy">Doors open at seven.</p>
  <nav aria-label="Example links">
    <a href="https://example.org/map">Venue map</a> ·
    <a href="https://example.org/events">Event schedule</a>
  </nav>
</article>
```

```css [1|2]
.demo-title,
.demo-copy {
  display: block;
}
```

The preview shows the heading and description on separate lines. The navigation is a block by default, while its links flow inline.

<div class="rendered-result">
<style>
.flow-example { color: #24213d; background-color: #fff8e8; }
.demo-title, .demo-copy { display: block; }
</style>
<article class="flow-example">
  <h2 class="demo-title">Opening night</h2>
  <p class="demo-copy">Doors open at seven.</p>
  <nav aria-label="Example links">
    <a href="https://example.org/map">Venue map</a> ·
    <a href="https://example.org/events">Event schedule</a>
  </nav>
</article>
</div>

<div class="qa question">Which content flows inline in this preview?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The two anchors. They share the navigation line when there is room and can wrap naturally.</div>

---

## Predict the inline version

This uses different text and selectors from the challenge. At a wide viewport, the title and description share inline flow.

```css [1|2-4]
.sample-title,
.sample-copy {
  display: inline;
}
```

<div class="qa question">At a wide viewport, will the title and description begin separate lines or share inline flow?</div>
<div class="qa answer fragment fade-down" data-fragment-index="1">They share inline flow when there is room. At a narrow width, inline content may wrap; wrapping does not make the elements block boxes.</div>

<div class="rendered-result">
<style>
.sample-notice { color: #24213d; background-color: #fff8e8; }
.sample-title, .sample-copy { display: inline; }
</style>
<article class="sample-notice">
  <h2 class="sample-title">Garden concert</h2>
  <p class="sample-copy">Music begins at six.</p>
  <nav aria-label="Sample links">
    <a href="https://example.org/music">Concert details</a> ·
    <a href="https://example.org/venue">Venue map</a>
  </nav>
</article>
</div>

---

## Give each item its own line

Changing the display value to `block` makes each selected element start its own block box. The preview keeps the navigation and its inline links unchanged.

```css [1|2-4]
.sample-title,
.sample-copy {
  display: block;
}
```

<div class="rendered-result">
<style>
.sample-notice { color: #24213d; background-color: #fff8e8; }
.sample-title, .sample-copy { display: block; }
</style>
<article class="sample-notice">
  <h2 class="sample-title">Garden concert</h2>
  <p class="sample-copy">Music begins at six.</p>
  <nav aria-label="Sample links">
    <a href="https://example.org/music">Concert details</a> ·
    <a href="https://example.org/venue">Venue map</a>
  </nav>
</article>
</div>

<div class="qa question">Why do the links still flow together after the title and description become blocks?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The anchors remain inline inside their block navigation. They flow together and wrap naturally if they run out of room.</div>

---

## Apply the idea and preserve access

The challenge uses a semantic heading, paragraph, navigation, and two links. Its starter rule forces the heading and paragraph inline. Change that rule to match the block-flow example; leave the navigation and anchors in normal flow.

```html
<main class="festival-page">
  <article class="festival-notice">
    <h1 class="notice-title">Festival update</h1>
    <p class="notice-copy">The lantern walk begins at dusk.</p>
    <nav aria-label="Festival information">
      <a href="https://example.org/festival/schedule">View the festival schedule, performances, and workshop times</a> ·
      <a href="https://example.org/festival/accessibility">Read accessibility details, venue routes, and visitor support</a>
    </nav>
  </article>
</main>
```

The CSS `display` setting changes layout, not semantics. The `href` anchors remain native links and are keyboard reachable in source order. Do not remove their focus indication. D1's hiding distinction applies here too: hidden content would not meet the mission.

<div class="qa question">Which items should Tab reach in the notice?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The two links, in their HTML source order. The heading and paragraph are not controls.</div>
