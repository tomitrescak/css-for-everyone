## A notice has a box

A `div` normally generates a block box. In normal flow, the next block starts on a new line.

```html
<div class="notice">Room 4</div>
<div>Next notice</div>
```

<div class="qa question">Where does the next notice appear?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">Below the first block box.</div>

---

## Remove a notice's box

```html
<div class="notice">Room 4</div>
<div>Next notice</div>
```

```css
.notice { display: none; }
```

`none` generates no box for the element or its descendants.

<div class="qa question">What happens to the next notice?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">It moves up into the space the first notice used.</div>

---

## See the missing notice

The first notice is still in the HTML, but only the second is rendered.

<div class="rendered-result"><style>
.vb-hidden { display: none; }
.vb-next { background: #f5e5bb; color: #201b11; border: 2px solid #806222; }
</style><div class="vb-hidden">Room 4</div><div class="vb-next">Next notice</div></div>

---

## A low-specificity default

`:where(.notice)` matches elements with the `notice` class. Its specificity is zero, so a normal class rule can override it.

```css
:where(.notice) { display: none; }
.notice { display: block; }
```

Both rules match the notice. With the same origin and importance, the class rule wins.

---

## Restore a block box

```css
.notice { display: block; }
```

If this declaration wins the cascade over `display: none`, the notice generates a block box again.

<div class="qa question">What follows the restored notice in normal flow?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">The next block appears below it.</div>

---

## See the restored notice

The two `div` boxes appear one below the other.

<div class="rendered-result"><style>
.vb-restored { display: block; background: #d9eaff; color: #14283b; border: 2px solid #315b85; }
.vb-restored-next { background: #f5e5bb; color: #201b11; border: 2px solid #806222; }
</style><div class="vb-restored">Room 4</div><div class="vb-restored-next">Next notice</div></div>

---

## Another box: `inline-block`

`inline-block` also generates a box. In normal flow it can sit alongside neighboring inline content, while still accepting width and height.

```css
.notice { display: inline-block; }
```

Unlike a block box, an inline-block box does not itself force a new line in normal flow.

---

## See inline-block notices

These two `div` boxes sit alongside each other when there is room.

<div class="rendered-result"><style>
.vb-inline-notice { display: inline-block; background: #d9eaff; color: #14283b; border: 2px solid #315b85; }
</style><div class="vb-inline-notice">Room 4</div> <div class="vb-inline-notice">Room 5</div></div>

---

## Try it

Compare the starter's display value with the notice examples, then choose a box-generating value.

<div class="qa question">Does a hidden element leave a box just because it is in the HTML?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. With display: none, it generates no box.</div>
