# Welcome to Gem Runner!

Together, we will learn CSS and web design principles. You will learn to design beautiful applications for web and mobile.

> To navigate between slides use arrows on your keyboard or click on the arrow below.
{.info}

> You can always press `?` to see presentation keyboard shortcuts
{.info fragment fade-up}

---
# Welcome to Gem Runner!

We think that traditional learning can be boring, so we designed three mini games to make learning fun! 

![Boring Learning vs Fun Learning](/images/boring-fun.jpg)

---
# Welcome to Gem Runner!

We think that traditional learning can be boring, so we designed three mini games to make learning fun! 

1. **The Gem Runner** is a platformer game, where CSS will allow the player to make it to the end 
2. **The Builder** teaches you to you apply your CSS skills, by matching your work to proposed responsive designs. {.fg fade-right}
3. **The Quiz** levels allow you to test and apply your knowledge of CSS principles and rules. {.fg fade-left}

<img src="/images/lets-go.gif" width="280" /> {.fg fade-up}
---
# Gem Runner

This is the first mini game you encouter on your CSS journey. 
> ![controller](/icons/controller.svg) The objective of the game is simple. Make it from the start to the portal!
 
<iframe src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=2500&amp;version=solution" title="Reference run: Learn the rules of the game and some basic CSS syntax" width="450" height="200" loading="lazy"></iframe>



---

# The Game Window

If you did not take the tour, click on the (?) button at the top right part of the screen to start the tour.

<div style="position: relative; width: 95%; max-width: 867px;">
  <img src="/images/game-window.png" alt="Game Window" style="display: block; width: 100%; max-width: 100%; max-height: none; height: auto; margin: 0;">
  <div class="fragment fade-down" style="border: 4px solid red; position: absolute; top: 16.5%; right: 1.8%; width: 5%; aspect-ratio: 1; border-radius: 50%;"></div>
</div>

---

## Start of the Game

You will start with a "*broken*" level, that often leads to player dying. Find the green Play button and click it; you should see the same run as below in the game window. 

<iframe src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Reference run: Learn the rules of the game and some basic CSS syntax" width="450" height="300" loading="lazy"></iframe>

> ![Goal](/icons/controller.svg) Your goal is to fix the world with CSS and HTML so that player makes it to the portal!

---
## Theory or Practice?

- If you know a bit of CSS or have some programming experience you can start playing now! **Click on the objective tab above** and complete the level!

- If you tried the objective and you failed, or if you are here to learn CSS, stick around and in the next few slides we introduce the basics of CSS that will help you finish this level! 

<img src="/images/smart.webp" width="250"  />

It's also smart to know the theory and know what you are doing at all times!


---

# So, What is CSS?

CSS takes control of how your elements **look** in the browser. The same HTML button can have a plain browser appearance or a style added with CSS.

<div class="rendered-result">
<p>Browser default</p>
<button type="button">Save</button>

<p>With a CSS border</p>
<button type="button" style="border: 3px solid red;">Save</button>
</div>

CSS changes presentation; the button's label and purpose still come from **HTML**, actions from **JavaScript**. Each has their specific purpose.

---

## Styling HTML Elements

You can style elements using the `style` property

```html[3]
<button 
  type="button" 
  style="border: solid 1px red"
>
  Save
</button>
```

This is called **"Inline Styling"**

---

## Styling HTML Elements

Inline styling can get messy very fast. Check out the example below:

```html 2xs
<div style="width:50%; background:#2632; padding:20px; color:white; ">
  <h1 style="margin:0; font-size:28px; color:#fff; padding-left:10px;">
      My Dashboard
  </h1>
</div>
```

Instead, CSS allows you to separate styles from the page layout using the `<style>` element  {.fg-0}


```html small {.fg-0}
<style>
  .selector { border: solid 2px red }
</style>
```

Or you can even save styles in separate `.css` files and load them via `link` style sheet {.fg-1}

```html small {.fg-1}
 <link rel="stylesheet" type="text/css" href="./styles.css">
```
---
## Put the style in a CSS rule

<div class="swap-block">

With CSS, you can use the `<style>` element, where you define CSS styles. {.fragment .fade-out data-fragment-index="0"}

You select the element to which you want to apply the style using a **selector**. In this case, we defined a new CSS `class` called `.save-button`. 
{.fragment .fade-in-then-out .fade-left data-fragment-index="0"}

And we assign it to the element using a `class` attribute (without the dot). 
{.fragment .fade-right data-fragment-index="1"}

</div>

```html [1-5|2-4|9] {code:data-fragment-index="0"}
<style>
  .save-button {
    border: 3px solid #3157a4;
  }
</style>

<button
  type="button"
  class="save-button"
> Save</button>
```
---
## A CSS rule has three parts

```css
.save-button {
  border: 3px solid #3157a4;
  background: blue;
}
```

The selector and declaration block together make a CSS rule.


> `.save-button` is the **selector**: it chooses which elements the rule applies to. 
{.info fragment .fade-left data-fragment-index="0"}
{wrap:.fragment semi-fade-out data-fragment-index="1"}

> `{ }` are curly braces. They enclose the rule's **declaration block**. 
{.info fragment .fade-right data-fragment-index="1"}
{wrap:.fragment semi-fade-out data-fragment-index="2"}

> `border` is the **property**; the colon separates it from its value. 
{.info fragment .fade-left data-fragment-index="2"}
{wrap:.fragment semi-fade-out data-fragment-index="3"}

> `3px solid #3157a4` is the **value**; the semicolon ends the declaration. 
{.info fragment fade-right data-fragment-index="3"}


---

## A class selector starts with a dot

```html
<button type="button" class="my-button">Save</button>
<button type="button" class="red-button">Load</button>
```

```css
.my-button {
  border: 3px solid #3157a4;
}
.red-button {
  background: red;
}
```

> The dot in `.my-button` tells CSS to match elements with that class. 
{.fragment .info}

> In HTML, we write the class name  without the dot "red-button"
{.fragment .info}

---
## One button, several classes

An element can have multiple classes.

```html
<button class="save-button featured">Save</button>
<button class="save-button">Save draft</button>
```

Spaces separate class names. The first button has both `save-button` and `featured`; the second has only `save-button`.

> Which button matches `.save-button`?
{ .qa question }

> **Both.** A class selector matches every element whose class list contains that name. 
> Adding a class does not remove the others, and class order does not matter.
{ .qa answer fragment fade-down }

---
## A more polished button

Here is the same idea with more visual polish. Try moving your mouse over the button to see the "hover" effect

<style>
  .save-button {
    border: 2px solid #20124f; 
    transition: all 0.2s;
    border-radius: 10px; padding: 12px 20px; 
    color: white;
    outline-offset: 0px;
    cursor: pointer;
    opacity: 0.9
    font-weight: bold; 
    background: linear-gradient(135deg, #8b5cf6, #2563eb); box-shadow: 0 5px 0 #20124f, 0 10px 22px #0006;
  }

  .save-button:hover {
    border: 2px solid #20124f; 
    border-radius: 10px; 
    padding: 12px 20px; 
    color: white; 
    opacity: 1;
    outline: solid 2px white;
    outline-offset: 4px;
    background: linear-gradient(135deg, #2563eb, #8b5cf6); box-shadow: 0 7px 0 #20124f, 0 14px 26px #0007; 
  }
>
</style>

<div class="rendered-result">
<button type="button" class="save-button" style="">Save my place</button>
</div>

Gradients and shadows add depth; a hover style can lift the button when a pointer moves over it. These are a preview of styles we'll explore later.

---

## Time to Play!

You have all the tools in your tool belt to complete the first challenge! Click on the **"Objectives"** tab above and follow the instructions for ultimate victory!

![Good Luck](/images/good-luck.jpg)
