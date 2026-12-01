## Predict the route

The first platform supports the runner. Will the second?

In the preview below, watch where the runner falls.

<iframe src="/gem-runner/en-US/selectors/01-02-class-selector/embed/?speed=1&amp;delay=3000&amp;version=initial" title="Initial route: the second platform does not support the runner" width="520" height="250" loading="lazy"></iframe>

---

## A class is a reusable label

```html
<div class="platform trail"></div>
<div class="platform"></div>
```

Spaces separate class names. The first `div` has two classes: `platform` and `trail`.

<p class="fragment" data-fragment-index="0">The second has only <code>platform</code>. A class name goes in HTML without a dot.</p>

---

## The dot selects a class

```css
.trail {
  border-style: solid;
}
```

`.trail` selects every element with the `trail` class, not just the first one.

The declaration gives matching elements solid borders. Gem Runner treats those borders as surfaces; CSS itself does not move a character.

---

## Predict which divs match

Which lines does `.trail` select?

```html
<div class="platform trail"></div>
<div class="platform"></div>
<div class="trail platform"></div>
```

<p class="fragment" data-fragment-index="0">Lines 1 and 3. Both include the exact class name <code>trail</code>; its position in the class list does not matter.</p>

<p class="fragment" data-fragment-index="1">Line 2 does not match. Adding a class does not remove the element's other classes.</p>

---

## Try it in the level

The level supplies `.bridge` instead of `.trail`.

1. Select the **HTML** tab.
2. Compare the two platform class lists.
3. Give the second platform the missing class. Keep `platform`.
4. Predict the result, then press **Play**.

The CSS is ready. You only need to change one class list.

---

## Lesson quiz

1. For `.trail`, should HTML contain `trail` or `.trail`?
2. Does `.trail` match one or both of these divs?

```html
<div class="platform trail"></div>
<div class="trail platform"></div>
```

Try both questions before advancing. Aim for 2 out of 2.

<p class="fragment" data-fragment-index="0">1. <code>trail</code>. The dot belongs to the CSS selector, not the HTML class name.</p>

<p class="fragment" data-fragment-index="1">2. Both. A class selector matches every element carrying that class. Revisit the matching example if needed.</p>

---

## Project milestone: finish the crossing

Start with one working platform and one unsupported platform.

Complete the shared-class path with the supplied CSS.

- Both platforms keep `platform` and also have `bridge`.
- Both show solid borders at the same height.
- The runner reaches the portal without falling or jumping.

Optional: reverse the two class names on one platform. Predict, then check that the route still works.

---

## Reference run

After trying the challenge, compare your result with the preview below.

The runner stays on the flat path and enters the portal.

<iframe src="/gem-runner/en-US/selectors/01-02-class-selector/embed/?speed=1&amp;delay=3000&amp;version=solution" title="Reference run: both platforms support a straight run to the portal" width="520" height="250" loading="lazy"></iframe>
