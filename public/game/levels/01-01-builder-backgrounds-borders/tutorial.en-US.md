# Welcome to CSS Builder

This is your design workshop. The blocks are already built, so you can focus on the fun part: using CSS to change how they look.

Try an idea, see what happens, then adjust it. That try-and-check loop is how you learn what CSS really does.

---

## Find your way around—and back

The **Tutorial**, **Objective**, and **Reference** tabs are in the lesson panel's top row.

**Tutorial** explains the ideas and tools. **Objective** gives your mission. **Reference** shows the target design you are recreating.

Tried **Reference** or **Live preview** and want to return here? Choose **Tutorial** in the same top row of the lesson panel.

If Live preview is pinned, Tutorial stays in the lesson panel while your design remains visible in its own pane.

---

## HTML builds; CSS styles

The **HTML** and **CSS** tabs are in the code editor panel. HTML shows the blocks and their class names; it is read-only in this level.

Choose **CSS** to edit the rules that control how the blocks look. The numbers by the tabs show your code budgets.

---

## See your changes

Choose **Live preview** in the lesson panel's top row to see your current design. It updates as you edit CSS.

The small pin beside **Live preview** keeps the preview in its own pane while you look at Tutorial or Reference. The panes may stack on a narrow screen. Use the pin again to unpin it; Live preview returns to the top row as a tab.

---

## Find the toolbar and a color

The inspection toolbar sits above the builder workspace. **GRID** and **ZOOM** act on the design you are viewing; when the Reference and pinned Live preview are both visible, they act on both. **PREVIEW** controls compare your Live preview with the reference.

To check a background, hover over a block's plain fill in **Reference** or **Live preview**, away from text and borders. Read its hex color in the shared toolbar, then click there to copy it.

Use the tools to investigate the design without changing your CSS.

---

## Measure with GRID

Choose a size in **GRID** on the shared toolbar. Drag across a design to measure a rectangle; the measurement snaps to the chosen grid size.

Choose **Off** for a measurement without snapping. Click the design to hide the measurement.

---

## Zoom in and out

Use **−** and **+** in **ZOOM** on the shared toolbar to see details or more of the design. Click the percentage to reset to fit.

When the Reference and pinned preview are both visible, zoom and scrolling stay in sync across both designs.

---

## Compare in two ways

In **PREVIEW** on the shared toolbar, choose **Split Compare** to reveal the reference over Live preview with a draggable handle.

Choose **Diff Compare** beside it to mark pixels that differ inside the scored area. That's the part used for the design check; differences outside it aren't marked.

Treat the red as a clue about where to look—not as a count of CSS mistakes.

---

## Peek at spacing

Choose **Box model** in **PREVIEW** to highlight spacing: orange is margin, and pink is padding.

On the reference, it shows the target's spacing. On Live preview, it shows the spacing made by your CSS.

---

## Match a block with its class

HTML gives each block class names. For example:

```html
<div class="card card-sun">Sun</div>
```

The CSS rule `.card-sun` styles a block with that class. The three class rules for this level are already waiting in CSS.

---

## Give the background a color

Try this practice value in Sun's rule:

```css
.card-sun {
  background-color: coral;
}
```

`background-color` paints behind the block's content. It does not change the text color.

---

## Predict, then look

> If you add the coral declaration to Sun's rule, what changes?
{.qa .question}

> Sun's background turns coral. Try it in **CSS**, then look at **Live preview**.
{.qa .answer .fragment .fade-down}

---

## Named and hex colors

```css
background-color: coral;
background-color: #ff7f50;
```

`coral` is a named color. `#ff7f50` is a six-digit hex color; its digit pairs describe red, green, and blue.

> If you replace `coral` with `#ff7f50`, will the block look different?
{.qa .question}

> No. They describe the same color. Try both in **CSS** and compare **Live preview**.
{.qa .answer .fragment .fade-down}

---

## A background shortcut

```css
background: coral;
```

`background` is a shorthand that can set a background color. It can also reset other background settings you leave out, so `background-color` is clearer for a color-only change.

---

## Borders have three parts

```css
border-width: 2px;
border-style: solid;
border-color: purple;
```

Width is thickness, style is the line pattern, and color is the line's color. Each property can set that part on all four sides.

---

## A border needs a style

> Could a border have a width and color but still not show?
{.qa .question}

> Yes. A border's default style is `none`. Choose a visible style, such as `solid` or `dashed`.
{.qa .answer .fragment .fade-down}

---

## Border all sides—or one

```css
border: 2px solid purple;
border-bottom: 5px solid purple;
```

`border` sets width, style, and color on all four sides. `border-bottom` sets them on the bottom edge only.

---

## Start your design—and check it

Add the purple `border` example to Sun's CSS rule. In Live preview, look for a thin, solid line on all four sides.

Open **Objective** for the target values and budget. When ready, choose **Check design** above the code editor to compare with the reference.

Use the result as feedback: look for what matches, decide what to adjust, then keep experimenting.
