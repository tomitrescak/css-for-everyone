## Width and its limit

```html
<div class="frame"><div class="card">Festival news</div></div>
```

```css [1|2|1-2]
.frame { width: 300px; }
.card { width: 100%; max-width: 200px; }
```

The card asks for its containing block's width, but the maximum caps it at 200px.

---

## Predict the width

<div class="qa question">In a 150px frame, does that maximum force the card to be 200px wide?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The card is 150px wide: a maximum is not a minimum.</div>

<div class="rendered-result">
<style>
.width-frame { width: 300px; max-width: 100%; border: 2px solid #624b98; margin: 8px 0; box-sizing: content-box; }
.width-narrow { width: 150px; }
.width-card { width: 100%; max-width: 200px; background: #fff3c4; color: #24213d; }
</style>
<div class="width-frame"><div class="width-card">200px card</div></div>
<div class="width-frame width-narrow"><div class="width-card">150px card</div></div>
</div>

Compare the card backgrounds inside the outlined frames.

---

## What width includes

```html
<div class="sample">News</div>
```

```css
.sample {
  box-sizing: border-box;
  width: 200px;
  padding: 10px;
  border: 2px solid;
}
```

The 200px includes padding and borders. With `content-box`, the outer width would be 224px. Margin is outside either box.

---

## Static: normal flow

```html
<div class="note"><span class="tag">New</span>
  <p>Workshop details</p></div>
```

```css
.tag { position: static; top: 20px; }
```

`static` is the default. The tag stays in flow; `top` does not move it.

---

## Relative: keep the space

Use the same HTML:

```css
.tag { position: relative; top: 20px; }
```

The tag moves visually down 20px, but its original space remains. The paragraph does not move to make room.

<div class="qa question">Does the shifted tag push the paragraph down?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. The tag keeps its original space in normal flow.</div>

---

## See relative positioning

<div class="rendered-result">
<style>
.flow-note { padding: 8px; border: 2px solid #624b98; background: #fff8e8; color: #24213d; }
.flow-tag { position: relative; top: 20px; background: #624b98; color: white; }
.flow-note p { margin: 0; }
</style>
<div class="flow-note"><span class="flow-tag">New</span><p>Workshop details</p></div>
</div>

The tag shifts down over the paragraph. Relative positioning does not push the paragraph away.

---

## Absolute: leave the flow

```html
<div class="frame"><span class="flag">Open</span>
  <p>Workshop details</p></div>
```

```css [1|2|1-2]
.frame { position: relative; }
.flag { position: absolute; bottom: 8px; left: 8px; }
```

The flag reserves no flow space. In this example the frame is its **containing block**.

---

## See the anchor

<div class="rendered-result">
<style>
.anchor-demo { position: relative; height: 120px; border: 2px solid #624b98; background: #fff8e8; color: #24213d; }
.anchor-demo p { margin: 8px; }
.flag-demo { position: absolute; bottom: 8px; left: 8px; background: #624b98; color: white; }
</style>
<div class="anchor-demo"><span class="flag-demo">Open</span><p>Workshop details</p></div>
</div>

The flag sits 8px above and to the right of the frame's inner border edges.

---

## Find the containing block

Usually, an absolute child uses the nearest positioned ancestor's padding box. If none establishes one, it uses the initial containing block.

<div class="qa question">If the frame is static and no other ancestor establishes a containing block, does the flag stay attached to it?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">No. It uses the initial containing block instead.</div>

Some other CSS features, including transforms, can also establish a containing block.

---

## Offsets and overlap

`top` measures down from the containing block's top; `bottom` measures up from its bottom. `right` measures inward from its right edge.

> Absolute items can cover flow content because they reserve no space. Leave room or use normal flow instead.
{.warning}

---

## Apply and inspect

The poster already has a flexible width, a maximum width, badge offsets and reserved space.

Change the two `position` values. Compare both reference sizes, then check the title and badge. Use positioning for the badge, not the main page layout.
