## Predict a block gap

```html [1|4|1-6] {style="font-size:32px"}
<div style="margin-bottom:20px">
  A
</div>
<div style="margin-top:30px">
  B
</div>
```

<div class="qa question" style="font-size:32px !important">Gap between the blocks?</div>
<div class="qa answer fragment fade-down" data-fragment-index="3" style="font-size:32px !important">30px.</div>

---

## Check the blocks

<div class="rendered-result">
<div style="padding: 1px; font-size: 32px">
<div style="border: 2px solid #fff; background: #6652a5; margin-bottom: 20px">A</div>
<div style="border: 2px solid #fff; background: #2a6879; margin-top: 30px">B</div>
</div>
</div>

The gap is 30px, not 50px.
{style="font-size:32px"}

---

## The positive-margin rule

These are adjacent normal-flow blocks.
{style="font-size:32px"}

Their touching positive vertical margins collapse: the gap is the larger margin.
{style="font-size:32px"}

---

## Try another prediction

```html {style="font-size:32px"}
<div style="margin-bottom:12px">
  A
</div>
<div style="margin-top:25px">
  B
</div>
```

<div class="qa question" style="font-size:32px !important">Gap between the blocks?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0" style="font-size:32px !important">25px.</div>

---

## Check the second gap

<div class="rendered-result">
<div style="padding: 1px; font-size: 32px">
<div style="border: 2px solid #fff; background: #6652a5; margin-bottom: 12px">A</div>
<div style="border: 2px solid #fff; background: #2a6879; margin-top: 25px">B</div>
</div>
</div>

The larger margin sets the 25px gap.
{style="font-size:32px"}

---

## A different layout

`display: flex` makes a container arrange its direct children as **flex items**.
{style="font-size:32px"}

`flex-direction: column` stacks those items vertically.
{style="font-size:32px"}

Direct flex items do not collapse their margins.
{style="font-size:32px"}

---

## Predict the flex gap

```html {style="font-size:32px"}
<div style="display:flex;
flex-direction:column">
<div style="margin-bottom:20px">A
</div>
<div style="margin-top:30px">B
</div>
</div>
```

<div class="qa question" style="font-size:32px !important">Item gap?</div>
<div class="qa answer fragment fade-down" data-fragment-index="0" style="font-size:32px !important">50px.</div>

---

## Check the flex gap

<div class="rendered-result">
<div style="display: flex; flex-direction: column; font-size: 32px">
<div style="border: 1px solid #fff; background: #6652a5; margin-bottom: 20px">A</div>
<div style="border: 1px solid #fff; background: #2a6879; margin-top: 30px">B</div>
</div>
</div>

Direct flex items do not collapse their margins: 20px + 30px is 50px.
{style="font-size:32px"}

---

## Parent and child

```html {style="font-size:32px"}
<div style="margin-top:20px">
  <div style="margin-top:30px">
    Child
  </div>
</div>
```

The child is the parent's first in-flow child.
{style="font-size:32px"}

---

## No separator

```html {style="font-size:32px"}
<div style="margin-top:20px">
  <div style="margin-top:30px">
    Child
  </div>
</div>
```

<div class="rendered-result">
<div style="border-top: 1px solid #fff">
<div style="margin-top: 20px; background: #6652a5; font-size: 32px">
<div style="margin-top: 30px; background: #2a6879">Child</div>
</div>
</div>
</div>

The top margins collapse.
{style="font-size:32px"}

---

## Add a separator

```html {style="font-size:32px"}
<div style="margin-top:20px;
padding-top:1px">
  <div style="margin-top:30px">
    Child
  </div>
</div>
```

<div class="rendered-result">
<div style="border-top: 1px solid #fff">
<div style="margin-top: 20px; padding-top: 1px; background: #6652a5; font-size: 32px">
<div style="margin-top: 30px; background: #2a6879">Child</div>
</div>
</div>
</div>

---

## Remember the conditions

Parent padding or a top border can separate these margins.
{style="font-size:32px"}

Parent padding does not by itself stop adjacent siblings' margins collapsing.
{style="font-size:32px"}

The larger-margin shortcut here is for positive margins. Negative margins follow different rules.
{style="font-size:32px"}
