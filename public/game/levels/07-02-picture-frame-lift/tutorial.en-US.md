## Pictures have proportions

This postcard's natural size is 300 × 150 pixels.

Its width-to-height ratio is 2:1: it is twice as wide as it is tall.

---

## A picture on a page

```html
<img class="postcard"
     src="/game/levels/07-03-gallery-squeeze/postcard-study.svg"
     alt="Postcard with two colored circles">
```

The `alt` text describes the meaningful picture when it cannot be seen.

---

## Set one dimension

```css [1|2|3|1-4]
.postcard {
  height: 60px;
  width: auto;
}
```

The browser uses the picture's natural proportions to calculate its width.

---

## Predict the size

<div class="qa question">The 2:1 postcard is 60px tall with automatic width. How wide is it?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">120px: twice its height.</div>

---

## See the proportions

<div style="display:flex;gap:24px;align-items:flex-start">
  <div>120 × 60
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Small proportional postcard" style="display:block;width:auto;height:60px;max-width:none;max-height:none;margin:0">
  </div>
  <div>240 × 120
    <img src="/game/levels/07-03-gallery-squeeze/postcard-study.svg" alt="Larger proportional postcard" style="display:block;width:auto;height:120px;max-width:none;max-height:none;margin:0">
  </div>
</div>

Both circles stay round. {.fragment}

---

## Beware two fixed sizes

```css
.postcard {
  width: 120px;
  height: 120px;
}
```

This 2:1 picture is forced into a square box and can look stretched.

---

## Apply it

To make a picture shorter without changing its shape, set its height and leave its width automatic.

<div class="qa question">If the 2:1 postcard is 40px tall, what is its automatic width?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">80px.</div>
