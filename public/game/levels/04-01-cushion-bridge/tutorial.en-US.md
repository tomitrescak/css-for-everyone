## A box has layers

From inside to outside: **content**, **padding**, **border**, **margin**.

<div class="qa question">Which layer is between the content and the border?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0"><strong>Padding.</strong> Margin is outside the border.</div>

---

## Padding: two values

```css
.sample {
  padding: 4px 8px;
}
```

The first value sets top and bottom; the second sets left and right. Padding cannot be negative.

---

## Margin on one side

```css
.sample {
  margin-left: 20px;
}
```

This adds outside space to the left of the box. Reducing it reduces that outside space. In this route, platforms are arranged side by side.

---

## Predict the space

```html
<div class="sample">Gem</div>
```

The sample has `padding: 4px 8px` and `margin-left: 20px`.

<div class="qa question">Which space changes if its left margin becomes 5px?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0"><strong>The outside space on the left.</strong> The inside padding stays the same.</div>

---

## See the box

<div class="rendered-result">
<div style="display:inline-block;background:#6652a5;border:3px solid #f9d56e;padding:4px 8px;margin-left:20px">Gem</div>
</div>

<div class="qa question">Name the four box parts: the word, the purple space around it, the gold line, and the space outside that line.</div>
<div class="qa answer fragment fade-down" data-fragment-index="0">In order: <strong>content, padding, border, margin</strong>.</div>

---

## Width depends on sizing

Padding does not always make a box wider. With a fixed width and `box-sizing: border-box`, the declared width normally includes the padding and border.

The bridge has no fixed width: here its width follows the 30px inner block. Horizontal padding and borders add to its outer width.

---

## Apply it in the route

Compare the worked box with the narrow bridge in the initial preview. Then use inside space on the bridge and outside space at the portal.

<iframe src="/gem-runner/en-US/boxes-and-decorations/04-01-cushion-bridge/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Observe the initial route" width="520" height="250" loading="lazy"></iframe>
