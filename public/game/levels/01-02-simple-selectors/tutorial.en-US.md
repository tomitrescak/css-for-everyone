## Simple selectors

CSS answers two questions: **Which elements?** and **What should change?**

```css
p {
  line-height: 1.6;
}
```

`p` is the **selector**. It finds paragraphs. `line-height: 1.6;` is a **declaration**. It gives the lines inside each matching paragraph more breathing room.

---

## Element selector: article text

```html
<h3>Weekend walks</h3>
<p>Meet at the station.</p>
<p>Bring a bottle of water.</p>
```

<div class="qa question">

Which lines turn teal with `p { color: #80e6dc; }`?

</div>

<style>
div.fragment.article-sample p { color: #80e6dc; }
</style>

<div class="fragment article-sample rendered-result" data-fragment-index="0">
  <h3>Weekend walks</h3>
  <p>Meet at the station.</p>
  <p>Bring a bottle of water.</p>
</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">

Both paragraphs match. The heading uses a different tag.

</div>

---

## ID selector: one named box

```html
<div id="hours">Open 9 am to 5 pm</div>
<div id="contact">Email the shop</div>
```

`#contact` looks for `id="contact"`. An ID should be unique on the page. Which box gets the border?

```css
#contact { border: 2px solid #80e6dc; }
```

<style>
.shop-sample #contact { border: 2px solid #80e6dc; }
</style>

<div class="fragment shop-sample rendered-result">
  <div>Open 9 am to 5 pm</div>
  <div id="contact">Email the shop</div>
</div>

---

## Class selector: a shared style

```html
<div class="product-card">Canvas bag</div>
<div class="product-card">Water bottle</div>
<div>Free shipping over $50</div>
```

`.product-card` finds every element with `product-card` in its `class` attribute. The dot means **class**.

```css
.product-card { border: 2px solid #80e6dc; }
```

---

## Predict the class match

<div class="qa question">

Which boxes get a border with this rule? What would `div` match instead?

</div>

<style>
.catalog-sample .product-card { border: 2px solid #80e6dc; }
</style>

<div class="fragment catalog-sample rendered-result" data-fragment-index="0">
  <div class="product-card">Canvas bag</div>
  <div class="product-card">Water bottle</div>
  <div>Free shipping over $50</div>
</div>

<div class="qa answer fragment fade-down" data-fragment-index="0">

The class matches two boxes. The tag would match all three.

</div>

---

## One class, different tags

```html
<p class="notice">Your password was changed.</p>
<div class="notice compact">Keep recovery codes safe.</div>
```

Does `.notice { color: #ffe090; }` match both, even though the tags differ?

<style>
.fragment.account-sample .notice { color: #ffe090; }
</style>

<div class="fragment account-sample">
  <div class="rendered-result">
    <p class="notice">Your password was changed.</p>
    <div class="notice compact">Keep recovery codes safe.</div>
  </div>
  <small>Yes. Both have the class <code>notice</code>. Having a second class, <code>compact</code>, doesn't remove the first.</small>
</div>

---

## Choose the narrowest match

```html
<div class="card">Starter plan</div>
<div class="card" id="featured">Team plan</div>
<div>Questions? Contact us.</div>
```

1. Style every box.
2. Highlight only the Team plan.
3. Give both plans the same border, without styling the contact box.

<p class="fragment"><code>div</code> matches all three boxes; <code>#featured</code> matches only Team; <code>.card</code> matches both plans without touching the contact box.</p>
