## Class Selectors

The player can only run on top of blocks with a solid border. The first platform misses it. 

If you hit the "Play" button you should see player falling into the abyss.

<iframe src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=1000&amp;version=initial" title="Reference run: Learn the rules of the game and some basic CSS syntax" width="580" height="250" loading="lazy"></iframe>

> ![Brain](/icons/brain.svg) Your mission is to change either the HTML or CSS code so that player can reach the portal.

First,  **try to solve the problem by yourself** and if you are stuck, check out the hints on the next slides. <!-- .element style="color: red" -->







---

## Hints

Click on the HTML tab on the right and explore the HTML source of this level. You should see two `<divs>`  with `.block` class that represent the purple panels in the game view.

```html[3-4]
<main class="level">
  <div id="start" class="block ground"></div>
  <div class="block xl ground"></div>
  <div class="block xl ground"></div>
  <div id="portal" class="block xl ground"></div>
</main>
```

> ![controller](/icons/info.svg) Try moving the mouse over a purple block tile in the game view to see its HTML source 
<!-- .element class="fragment fade-down" -->
---
<!-- .slide: data-auto-animate -->

## Hints

Now, let's take a look at the source CSS. Note that `.ground` has a border, but  `.block` is missing it. 

**Let's add it!**

```css[1-9]
.panel {
  height: 20px;
  width: 100px;
  background: #6652a5;
}

.ground {
  border: solid 3px #251d4b;
}
```
<!-- .element data-id="code2" -->

---
<!-- .slide: data-auto-animate -->

## Hints

Now, let's take a look at the source CSS. Note that `.ground` has a border, but  `.panel` is missing it. 

**Let's add it!**

```css[1-10]
.block {
  border: solid 3px #251d4b; /* Added */
  height: 20px;
  width: 100px;
  background: #6652a5;
}

.ground {
  border: solid 3px #251d4b;
}
```
<!-- .element data-id="code2" -->

---

## Hints

If you play the level now, **you will win!** 


**Well, not completely :( Your score is not 100% and you are over the CSS budget**. <!-- .element style="color:red" -->  Let's fix that!

![Win Screen](/images/win-screen-1.png)
<!-- .element style="width: 60%;margin: auto" -->






---
<!-- .slide: data-auto-animate -->

## Hints

You can use multiple classes with one element. Note that `.ground` class creates the ground by adding a border to the element. Let's use that!

```css[1-3]
.ground {
  border: solid 3px #251d4b;
}
```

So, let's remove the border from the `.panel` class

```css[1-6] {data-id="s6"}
.panel {
  height: 20px;
  width: 100px;
  background: #6652a5;
  border: solid 3px #251d4b; /* REMOVE THIS */
}
```
<!-- .element data-id="code1" -->


---
<!-- .slide: data-auto-animate -->

## Hints

You can use multiple classes with one element. Note that `.ground` class creates the ground by adding a border to the element. Let's use that!

```css[1-3]
.ground {
  border: solid 3px #251d4b;
}
```

So, let's remove the border from the `.panel` class

```css[1-6] {data-id="s6"}
.panel {
  height: 20px;
  width: 100px;
  background: #6652a5;
}
```
<!-- .element data-id="code1" -->


---
<!-- .slide: data-auto-animate -->

## Hints

And in the HTML add the `.ground` class to the panel.

```html[1-6] {data-id="code1"}
<main class="level">
  <div id="start" class="block ground"></div>
  <div class="panel"></div>
  <div class="panel ground"></div>
  <div id="portal" class="block ground"></div>
</main>
```
---
<!-- .slide: data-auto-animate -->

## Hints

And in the HTML add the `.ground` class to the panel.

```html[1-6] {data-id="code1"}
<main class="level">
  <div id="start" class="block ground"></div>
  <div class="panel ground"></div> <!-- CHANGED -->
  <div class="panel ground"></div>
  <div id="portal" class="block ground"></div>
</main>
```


---
# Success!

If you did everything as instructed, your score should be 100% and player makes it to the portal!


<iframe src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=200&amp;version=solution" title="Reference run: Learn the rules of the game and some basic CSS syntax" width="450" height="300" loading="lazy"></iframe>

Congratulations! Let's explore some more CSS now!