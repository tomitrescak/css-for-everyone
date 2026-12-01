# Welcome to Gem Runner

Hello! Let's explore the Gem Runner game, a fun way to learn CSS and HTML.

> ![controller](/icons/controller.svg) The objective of the game is simple. Make it from the start to the portal!
 
<iframe src="/gem-runner/en-US/examples/00-01-demo-completion/embed/?speed=1&amp;delay=400&amp;version=initial" title="Reference run: Shows how to complete a level" width="430" height="200" loading="lazy"></iframe>

<div class="info-block">
<img src="/icons/info.svg">
Press "right" or click the right arrow to continue
</div>

---

# The Game Window

If you did not take the tour, click on the (?) button at the top right part of the screen to start the tour.

![Game Window](/images/game-window.png)

<div class="fragment fade-down"
style="border: solid 4px red; position: absolute; top: 190px; right: 48px; width: 40px; height: 40px; border-radius: 50%"
>
</div>

---

## Start of the Game

You will start with a "*broken*" level, that often leads to player dying. Find the green Play button and click it; you should see the same run as below in the game window. 



<iframe src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Reference run: Learn the rules of the game and some basic CSS syntax" width="820" height="260" loading="lazy"></iframe>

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

<p>Browser default</p>
<button type="button">Save</button>

<p>With a CSS border</p>
<button type="button" style="border: 3px solid red;">Save</button>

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

```html small
<div style="width:50%; background:#2632; padding:20px; color:white; ">
  <h1 style="margin:0; font-size:28px; color:#fff; padding-left:10px;">
      My Dashboard
  </h1>
</div>
```

Instead, CSS allows you to separate styles from the page layout using the `<style>` element or external style sheet.

```html small
<style>
  .selector { border: solid 2px red }
</style>

 <link rel="stylesheet" type="text/css" href="./styles.css">
```
---

## Put the style in a CSS rule

<div class="swap-block">
<p class="fragment fade-out" data-fragment-index="0">With CSS, you can use <code>&lt;style&gt;</code> element, where you define CSS styles
</p>

<p class="fragment fade-in-then-out fade-left" data-fragment-index="0">
You select the element to which you want to apply the style using a <b>selector</b>. In this case we defined a new <code>css class</code> called <code>.save-button</code>
</p>

<p class="fragment fade-right" data-fragment-index="1">
And we assign it to the element using a <code>class</code> property (without the dot)
</p>
</div>

<pre>
<code data-line-numbers="1-5|3|10" data-fragment-index="0">
&lt;style&gt;
  .save-button {
    border: 3px solid #3157a4;
  }
</style>

&lt;button 
  type="button" 
  class="save-button"
>Save&lt;/button&gt;
</code>
</pre>

---

## A CSS rule has parts

```css
.save-button {
  border: 3px solid #3157a4;
  background: blue;
}
```

The selector and declaration block together make a CSS rule.

<div class="swap-block">
<p class="fragment fade-in-then-out" data-fragment-index="0"><code>.save-button</code> is the <strong>selector</strong>: it chooses which elements the rule applies to.</p>
<p class="fragment fade-in-then-out" data-fragment-index="1"><code>{ }</code> are curly braces. They enclose the rule's <strong>declaration block</strong>.</p>
<p class="fragment fade-in-then-out" data-fragment-index="2"><code>border</code> is the <strong>property</strong>; the colon separates it from its value.</p>
<p class="fragment" data-fragment-index="3"><code>3px solid #3157a4</code> is the <strong>value</strong>; the semicolon ends the declaration.</p>
</div>



---

## A class selector starts with a dot

```html
<button type="button" class="my-button">Save</button>
<button type="button" class="my-button">Load</button>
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

The dot in `.my-button` tells CSS to match elements with that class. 

> ![Info](/icons/info.svg) In HTML, we write the class name  without the dot "red-button"


---
## One button, several classes

An element can have multiple classes.

```html
<button class="save-button featured">Save</button>
<button class="save-button">Save draft</button>
```

Spaces separate class names. The first button has both `save-button` and `featured`; the second has only `save-button`.

<div class="qa question">

Which button matches `.save-button`?

</div>

<div class="qa answer fragment fade-down">

**Both.** A class selector matches every element whose class list contains that name. Adding a class does not remove the others, and class order does not matter.

</div>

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
    font-weight: bold; 
    opacity: 1;
    outline: solid 2px white;
    outline-offset: 4px;
    background: linear-gradient(135deg, #8b5cf6, #2563eb); box-shadow: 0 7px 0 #20124f, 0 14px 26px #0007; transform: translateY(-2px);
  }
>
</style>

<button type="button" class="save-button" style="">Save my place</button>

Gradients and shadows add depth; a hover style can lift the button when a pointer moves over it. These are a preview of styles we'll explore later.

---

## Time to Play!

You have all the tools in your tool belt to complete the first challenge! Click on the "Objective" tab above and follow the instructions for ultimate victory!

![Good Luck](/images/good-luck.jpg)

---

## Now solve the level

Switch to the **Objective** tab for the game challenge and its instructions.

Use what you have learned, then press **Play** to test your solution.
