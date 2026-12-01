# Introduction: style notes and examples

Source: [level configuration](../../../../public/game/levels/01-01-introduction/level.yaml), [starter HTML](../../../../public/game/levels/01-01-introduction/index.html), [starter CSS](../../../../public/game/levels/01-01-introduction/index.css), [stored solution](../../../../public/game/levels/01-01-introduction/solution.html), [Tutorial](../../../../public/game/levels/01-01-introduction/tutorial.en-US.md), [Objective](../../../../public/game/levels/01-01-introduction/objective.en-US.md), and the [shared slide theme](../../../../public/game/presentation-preview.css).

## What makes Introduction recognizable

| Choice | What Introduction does | Reuse the principle |
| --- | --- | --- |
| A small, readable world | Start → two equal purple panels → portal. The first panel lacks the dark solid border shown on the second. No pickups or hazards complicate the comparison. | Put the broken and working cases next to each other. Let the learner see the target before reading the explanation. |
| A real consequence | The starter's failure is a fall, not a textual “incorrect” result. A successful alternative can still go over the CSS budget. | Give the learner something visible to predict, then use a second measure only if it teaches a useful refinement. |
| A welcoming tutorial | A successful preview introduces the game; a broken preview motivates the fix. Learners can skip to Objective or stay for browser-native button examples, rule anatomy, and multiple classes. | Alternate the real game and a small familiar example. Use setup or tour slides only when the audience needs them. |
| Gradual hints | Objective shows the fall, invites an independent attempt, points to HTML and the hover tooltip, then compares `.panel` and `.ground`. It shows a quick CSS fix before directing the learner toward adding a reusable class. | Start with observation, not the finished code. Keep the more explicit repair behind later steps. |
| Intentional visuals | Dark `#191919` background, cyan inline code, light body text, white sentence-case headings, full-width code, compact icon callouts, live embeds, and a cropped win screen. The optional gradient button has a small hover lift. | Use the shared theme. Reserve bright highlights for a meaningful change. Keep screenshots subordinate to the teaching point. |

**Do not copy the current source mismatch.** The published Objective ends with two `.panel.ground` elements and unchanged CSS; the stored solution instead uses two `.platform.bridge` elements with the starter CSS. System `.platform` styles already supply a solid border and use a different default width from `.panel`. Treat the Objective's class-reuse repair as the teaching pattern, not the stored source as proof it was implemented. The current Objective also has an identical pair of removal-demo slides: when authoring, make each before/after pair actually differ. Neither issue is a reason to change Introduction while designing another level.

## 1. Starter and reference: one visible difference

This compact example uses the **teaching repair shown in Objective**, not the current stored solution. The starter's `.panel` rule gives both platforms the same shape and color; `.ground` adds the dark solid border to only one.

```html
<main class="level">
  <div class="tile start"></div>
  <div class="panel"></div>
  <div class="panel ground"></div>
  <div class="tile portal"></div>
</main>
```

```css
.panel {
  height: 20px;
  width: 100px;
  background: #6652a5;
}

.ground {
  border: solid 3px #251d4b;
}
```

Reference edit: change the first `<div class="panel"></div>` to `<div class="panel ground"></div>` and leave the CSS untouched. The CSS budget in the level config is `8`: this starter has two selectors and four declarations (8 points); adding a declaration directly to `.panel` uses 9. Adding a token to the existing `class` attribute introduces no additional HTML element or attribute. Recalculate and verify the actual results if the source changes.

## 2. Open on an observable mission

```markdown
## Class selectors

Press **Play**. Watch where the runner falls: both purple panels have the same
shape, but only one has a solid border.

> ![Mission](/icons/brain.svg) Make both panels runnable so the runner reaches the portal.

Try a fix before opening the hints.
```

Use the live starter as an inline visual when the fall is the important evidence:

```html
<iframe
  src="/gem-runner/en-US/selectors/01-01-introduction/embed/?speed=1&amp;delay=1000&amp;version=initial"
  title="Starter run: the runner falls at the first purple panel"
  width="580" height="250" loading="lazy"
></iframe>
```

The Tutorial can lead with the successful hidden demo instead (`/gem-runner/en-US/demos/00-01-demo-completion/embed/`), then contrast it with the learner's starter. Choose parameters and dimensions for the individual slide; do not copy the widest embed blindly.

## 3. Use a familiar example before returning to the game

```html
<p>Browser default</p>
<button type="button">Save</button>

<p>With a CSS border</p>
<button type="button" style="border: 3px solid red">Save</button>
```

Ask “What changed? What stayed the same?” before naming the property. Then move the style into a `.save-button` rule, name the selector and declaration, and point back to `.panel` and `.ground`. Say explicitly: the dot belongs to the CSS selector, not to the class token in HTML. A polished hover demo is optional: keep the gradient, shadow, and small `translateY` lift local to that sample and label them as a preview, not required knowledge.

## 4. Ask a real question, then reveal its answer

````markdown
## One element, several classes

```html
<button class="save-button featured">Save</button>
<button class="save-button">Save draft</button>
```

<div class="info-block">
  <img src="/icons/question.svg" alt="">
  <span>Which buttons match <code>.save-button</code>?</span>
</div>

<div class="swap-block">
  <p class="fragment fade-out" data-fragment-index="0">Make a prediction, then press Right.</p>
  <p class="fragment fade-in" data-fragment-index="0">Both: each class list contains <code>save-button</code>.</p>
</div>
````

The shared `swap-block` overlays the alternatives in one grid cell to avoid a big layout jump. Match icon and copy to their purpose: question for prediction, info for a tool tip, brain for a mission or explanation, controller for a game action. Use empty alt on decorative icons when the adjacent text already carries the meaning.

## 5. Tie a cue to the exact lines it explains

````markdown
## Which panels share a class?

```html [3-4]
<main class="level">
  <div class="tile start"></div>
  <div class="panel"></div>
  <div class="panel ground"></div>
  <div class="tile portal"></div>
</main>
```

> ![Info](/icons/info.svg) Hover a panel in the game to inspect its HTML.
<!-- .element class="fragment fade-down" data-fragment-index="0" -->
````

Use `[1|2|1-3]` for successive highlights, `[3-4]` for one focal range, and `[]` for numbered lines without emphasizing a range. When a displayed code step and a text cue need to advance together, use explicit shared fragment indices with supported raw `<pre><code data-line-numbers="..." data-fragment-index="...">` and escaped HTML code. Verify by pressing Right one step at a time; don't assume that appearing next to each other means Reveal groups them.

## 6. Animate the change, not the surrounding layout

````markdown
<!-- .slide: data-auto-animate -->

## Hints

Compare the two panel rules.

```css []
.panel {
  background: #6652a5;
}

.ground {
  border: solid 3px #251d4b;
}
```
<!-- .element data-id="panel-rules" -->

---
<!-- .slide: data-auto-animate -->

## Hints

Compare the two panel rules.

```css []
.panel {
  background: #6652a5;
  border: solid 3px #251d4b; /* Added */
}

.ground {
  border: solid 3px #251d4b;
}
```
<!-- .element data-id="panel-rules" -->
````

Reveal matches individual lines by text. The short comment distinguishes the inserted declaration from the existing border. A plain `css` fence animates the block but does not give Reveal individual rows. If the real code crosses from 9 to 10 lines, place this scope-limited rule **on both slides** to prevent gutter growth from shifting every line sideways:

```html
<style>
pre[data-id="panel-rules"] .hljs-ln-numbers { min-width: calc(2ch + .75em); }
</style>
```

## 7. Make feedback part of the task

| Step | Example wording |
| --- | --- |
| Observe | “Press **Play** again. The runner reaches the portal. What changed?” |
| Inspect the result | “Check the CSS budget in the win screen. The direct fix works, but it adds a declaration.” |
| Refactor | “Undo the new declaration. In HTML, add `ground` after `panel` on the first platform. Keep both class names.” |
| Verify | “Run it again. The runner must reach the portal, and the CSS should be back within budget.” |

A win screenshot belongs on the feedback step, where it helps the learner find the budget signal. Do not use it as proof of the current run or repeat the answer on the mission slide.
