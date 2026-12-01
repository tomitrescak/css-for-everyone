# CSS Tutorial Coverage Checklist

Source: [W3Schools CSS Tutorial](https://www.w3schools.com/css/), following its tutorial sidebar as checked on 2026-11-12. Use this list to cross-reference the game design specification: check an item only when the game teaches or meaningfully assesses it, not merely when it appears in a scene.

**Scope:** This covers the concepts and CSS syntax taught in the tutorial chapters, including Advanced CSS, Flexbox, Grid, and Responsive Web Design. It is not a checklist of every property in the separate CSS Reference. HTML setup and third-party icon/framework usage are included only where the tutorial relies on them; they are not CSS commands.

## Foundations

- [ ] Explain what CSS does and how one stylesheet can affect multiple pages.
- [ ] Read and write a CSS rule: selector, declaration block, property, value, colon, and semicolon.
- [ ] Write element, class (`.class`), ID (`#id`), universal (`*`), and grouped selectors.
- [ ] Group selectors with commas and understand that each selector in a group receives the same declarations.
- [ ] Add CSS comments with `/* ... */`.
- [ ] Recognize common CSS syntax errors and diagnose invalid selectors, missing punctuation, misspelled properties, and invalid values.
- [ ] Apply CSS through external stylesheets (`<link>`), an internal `<style>` block, and inline `style` attributes.
- [ ] Explain how multiple style sheets, source order, specificity, and the cascade determine the winning declaration.
- [ ] Distinguish the tutorial's CSS concepts from HTML structure and JavaScript behavior.

## Selectors and the Cascade

- [ ] Match descendants with the descendant combinator (space).
- [ ] Match direct children with `>`.
- [ ] Match the next sibling with `+` and later siblings with `~`.
- [ ] Use interactive pseudo-classes: `:link`, `:visited`, `:hover`, `:active`, `:focus`, and `:checked`.
- [ ] Use structural pseudo-classes such as `:first-child`, `:last-child`, and `:nth-child()`.
- [ ] Use `:not()` to exclude matching elements.
- [ ] Create generated content with `::before`, `::after`, and `content`.
- [ ] Style `::first-line`, `::first-letter`, and `::selection`.
- [ ] Select elements by attribute presence and value: `[attr]`, `[attr="value"]`, `[attr~="value"]`, `[attr|="value"]`, `[attr^="value"]`, `[attr$="value"]`, and `[attr*="value"]`.
- [ ] Explain inheritance and distinguish inherited from non-inherited values.
- [ ] Compare selector specificity and resolve competing declarations using specificity and source order.
- [ ] Explain what `!important` does and why it should not be the default conflict-resolution tool.

## Color and Backgrounds

- [ ] Set foreground and element transparency with `color` and `opacity`.
- [ ] Specify colors using named keywords, 3/6-digit HEX, 4/8-digit HEXA, `rgb()`/`rgba()`, and `hsl()`/`hsla()`; understand alpha transparency.
- [ ] Use `background-color`, `background-image`, `background-repeat`, `background-attachment`, and `background-position`.
- [ ] Combine background settings with the `background` shorthand and layer multiple backgrounds.
- [ ] Control background sizing, origin, and clipping with `background-size`, `background-origin`, and `background-clip`.
- [ ] Use supported color keywords such as `transparent` and `currentColor` where appropriate.
- [ ] Create linear, radial, and conic gradients with `linear-gradient()`, `radial-gradient()`, and `conic-gradient()`.
- [ ] Create repeating gradients with `repeating-linear-gradient()`, `repeating-radial-gradient()`, and `repeating-conic-gradient()`.

## Box Model, Borders, and Sizing

- [ ] Explain content, padding, border, and margin in the CSS box model.
- [ ] Set all sides or individual sides with `margin`, `margin-top`, `margin-right`, `margin-bottom`, and `margin-left`.
- [ ] Explain vertical margin collapse.
- [ ] Set all sides or individual sides with `padding`, `padding-top`, `padding-right`, `padding-bottom`, and `padding-left`.
- [ ] Set `width`, `height`, `min-width`, `max-width`, `min-height`, and `max-height`; distinguish fixed and constrained sizing.
- [ ] Compare `content-box` and `border-box` using `box-sizing`.
- [ ] Set borders with `border-style`, `border-width`, `border-color`, side-specific border properties, and the `border` shorthand.
- [ ] Round corners with `border-radius` and its corner-specific forms.
- [ ] Use `border-image-source`, `border-image-slice`, `border-image-width`, `border-image-outset`, `border-image-repeat`, and `border-image`.
- [ ] Distinguish an outline from a border and use `outline-style`, `outline-width`, `outline-color`, `outline-offset`, and `outline`.
- [ ] Add shadows with `box-shadow` and understand offset, blur, spread, color, and inset values.

## Text, Fonts, and Icons

- [ ] Set text color and alignment with `color`, `text-align`, and `text-align-last`.
- [ ] Decorate text with `text-decoration-line`, `text-decoration-color`, `text-decoration-style`, `text-decoration-thickness`, and `text-decoration`.
- [ ] Transform letter case with `text-transform`.
- [ ] Control text spacing with `text-indent`, `letter-spacing`, `line-height`, `word-spacing`, and `white-space`.
- [ ] Add and tune text shadows with `text-shadow`.
- [ ] Handle clipped or long text with `text-overflow`, `overflow-wrap`/`word-wrap`, and `word-break`.
- [ ] Choose font stacks with `font-family`, web-safe fonts, and fallback families.
- [ ] Set `font-style`, `font-variant`, `font-weight`, and `font-size`; use relative font sizes where appropriate.
- [ ] Load and use web fonts through `@font-face` and understand the tutorial's Google Fonts examples.
- [ ] Use the `font` shorthand and understand which font components it combines.
- [ ] Recognize that icon tutorials use external icon-font libraries (Font Awesome, Bootstrap Icons, or Google Material Icons), not CSS-defined icon glyphs.

## Links, Lists, Tables, and Forms

- [ ] Style links by state with `:link`, `:visited`, `:hover`, and `:active`; keep interactive states distinguishable.
- [ ] Style links as buttons using background, padding, alignment, and pseudo-classes.
- [ ] Style lists with `list-style-type`, `list-style-image`, `list-style-position`, and `list-style`.
- [ ] Style table borders, dimensions, alignment, cell spacing/padding, and row/column states.
- [ ] Use `border-collapse`, `border-spacing`, `caption-side`, `empty-cells`, `table-layout`, and `vertical-align` where applicable.
- [ ] Create hover and alternating-row table treatments with pseudo-classes such as `:hover` and `:nth-child()`.
- [ ] Make wide tables usable on small screens by controlling overflow and responsive layout.
- [ ] Style form inputs and other form elements with selectors for input types and properties such as `width`, `padding`, `margin`, `border`, `border-radius`, `background-color`, and `box-sizing`.
- [ ] Style input focus with `:focus`, visible outlines, and optional background icons.
- [ ] Apply appropriate styles to text fields, text areas, selects, buttons, and other form controls.

## Display, Positioning, and Layout Basics

- [ ] Explain `display: block`, `inline`, and `inline-block`, and use `display: none` to remove an element from layout.
- [ ] Distinguish `visibility: hidden` from `display: none`.
- [ ] Constrain layouts with `width` and `max-width`.
- [ ] Explain `position: static`, `relative`, `absolute`, `fixed`, and `sticky`.
- [ ] Place positioned elements with `top`, `right`, `bottom`, and `left`.
- [ ] Control stacking with `z-index` and recognize when positioning affects stacking.
- [ ] Control clipping and scrolling with `overflow`, `overflow-x`, and `overflow-y` (`visible`, `hidden`, `scroll`, and `auto`).
- [ ] Use `float` and `clear`, and understand the tutorial's clearfix technique.
- [ ] Use `inline-block` for side-by-side content and compare it with float-based layout.
- [ ] Center and align content using auto margins, text alignment, positioning, and `vertical-align` as appropriate.
- [ ] Build common page regions and layouts using semantic HTML plus CSS layout properties.
- [ ] Build a simple vertical or horizontal navigation bar from lists, display, spacing, color, and link-state styles.
- [ ] Create hover- or focus-triggered dropdowns using selectors, positioning, display/visibility, and stacking.
- [ ] Build image galleries, CSS image sprites using `background-image` and `background-position`, and simple image overlays.
- [ ] Create CSS counters using `counter-reset`, `counter-increment`, `counter()`, and `counters()`.

## Units, Functions, and CSS Maintenance

- [ ] Recognize absolute units (`px`, `cm`, `mm`, `in`, `pt`, `pc`) and relative units (`%`, `em`, `rem`, `vw`, `vh`, `vmin`, `vmax`, `ch`, `ex`).
- [ ] Choose units based on whether a size should relate to its parent, text, viewport, or a physical measurement.
- [ ] Calculate values with `calc()` and use `+`, `-`, `*`, and `/` with compatible CSS values.
- [ ] Choose bounds with `min()` and `max()` and fluid limits with `clamp(min, preferred, max)`.
- [ ] Load external resources with `url()`.
- [ ] Insert an HTML attribute value into generated content with `attr()`.
- [ ] Declare custom properties using `--name`, scope them locally or in `:root`, and use them with `var(--name, fallback)`.
- [ ] Override custom properties and use them with media queries; recognize that JavaScript can read or change custom properties without treating JavaScript as CSS.
- [ ] Register typed custom properties with `@property`, including `syntax`, `inherits`, and `initial-value`.
- [ ] Explain how custom-property types, inheritance, fallbacks, and registration affect the computed result.
- [ ] Use grouping, shorthand properties, reusable rules, and a clear stylesheet structure to keep CSS maintainable.
- [ ] Identify the tutorial's optimization ideas, including avoiding unnecessary repetition and keeping stylesheets and visual assets efficient.

## Advanced Visual Effects and Images

- [ ] Create gradients as backgrounds and choose appropriate direction, stops, shapes, and repetition.
- [ ] Add `text-shadow` and `box-shadow` effects without obscuring content or reducing readability.
- [ ] Apply text-overflow, wrapping, and word-breaking behavior to constrained text.
- [ ] Transform elements in 2D with `transform` and `transform-origin` using `translate()`, `translateX()`, `translateY()`, `rotate()`, `scale()`, `scaleX()`, `scaleY()`, `skew()`, `skewX()`, `skewY()`, and `matrix()`.
- [ ] Apply 3D transforms using `rotateX()`, `rotateY()`, `rotateZ()`, `translateZ()`, `scaleZ()`, and `perspective()`.
- [ ] Control 3D presentation with `perspective`, `perspective-origin`, `transform-style`, and `backface-visibility`; understand examples such as card flips, cubes, and carousels.
- [ ] Use transitions with `transition-property`, `transition-duration`, `transition-timing-function`, `transition-delay`, and `transition`.
- [ ] Trigger transitions through state changes such as `:hover`, `:active`, `:focus`, or `:checked`.
- [ ] Define animations with `@keyframes` and bind them with `animation-name` and `animation-duration`.
- [ ] Use `animation-delay`, `animation-iteration-count`, `animation-direction`, `animation-timing-function`, `animation-fill-mode`, `animation-play-state`, and the `animation` shorthand.
- [ ] Create tooltips using positioned elements, pseudo-classes, and optional arrow styling.
- [ ] Style images with dimensions, borders, rounded corners, and opacity.
- [ ] Center images and create hover overlays with positioning and alignment.
- [ ] Apply the `filter` property and its tutorial functions: `blur()`, `brightness()`, `contrast()`, `drop-shadow()`, `grayscale()`, `hue-rotate()`, `invert()`, `opacity()`, `saturate()`, and `sepia()`.
- [ ] Use `shape-outside` and related shape settings to wrap text around image shapes.
- [ ] Fit replaced content with `object-fit` values (`fill`, `contain`, `cover`, `none`, `scale-down`) and position it with `object-position`.
- [ ] Create image masks with `mask-image` and the tutorial's image, gradient, and SVG mask sources; control repeat, position, size, origin, and clipping where taught.
- [ ] Build the tutorial's CSS image-modal pattern and identify which parts depend on HTML or JavaScript rather than CSS alone.
- [ ] Style buttons, hover effects, button groups, and pagination controls using classes and pseudo-classes.
- [ ] Format content into columns with `column-count`, `column-width`, `column-gap`, `column-rule`, `column-span`, and the `columns` shorthand.
- [ ] Adjust user-resizable elements with `resize` and understand the role of `outline` and `outline-offset` in interface styling.

## Media Queries and Responsive Web Design

- [ ] Explain responsive design and the tutorial's mobile-first versus desktop-first layout decisions.
- [ ] Set the HTML viewport meta element and explain why it matters on mobile devices.
- [ ] Write `@media` rules with media types (`all`, `screen`, `print`) and features such as `width`, `min-width`, `max-width`, `height`, `min-height`, `max-height`, `orientation`, `resolution`, and `prefers-color-scheme`.
- [ ] Combine, negate, and sequence media conditions using `and` and `not`.
- [ ] Change layout rules at breakpoints without duplicating unrelated styles.
- [ ] Build responsive grid-view layouts using percentages, `box-sizing`, and breakpoints.
- [ ] Make images scale with `max-width: 100%` and `height: auto`; understand responsive image sources as an HTML concern.
- [ ] Make embedded video responsive by constraining dimensions and preserving aspect ratio.
- [ ] Compare a custom responsive layout with a CSS framework or template and identify what the framework contributes versus CSS itself.
- [ ] Respect reduced-motion preference with `@media (prefers-reduced-motion: reduce)` and appropriate animation/transition overrides.
- [ ] Apply accessibility styling: sufficient foreground/background contrast, readable font sizes and line height, visible keyboard focus, and no removal of focus indication without replacement.
- [ ] Connect CSS presentation to semantic HTML without treating semantics as a CSS property.

## Flexbox

- [ ] Turn a container into a flex container with `display: flex` or `display: inline-flex` and identify its direct children as flex items.
- [ ] Set the main axis with `flex-direction` (`row`, `row-reverse`, `column`, `column-reverse`).
- [ ] Control wrapping with `flex-wrap` (`nowrap`, `wrap`, `wrap-reverse`) and combine direction/wrapping with `flex-flow`.
- [ ] Distribute items along the main axis with `justify-content`.
- [ ] Align items on the cross axis with `align-items`, align wrapped lines with `align-content`, and override one item's alignment with `align-self`.
- [ ] Control item order and sizing with `order`, `flex-grow`, `flex-shrink`, `flex-basis`, and the `flex` shorthand.
- [ ] Build responsive Flexbox layouts and explain when Flexbox is a better fit than Grid.

## Grid

- [ ] Create a grid with `display: grid` or `display: inline-grid`.
- [ ] Define tracks with `grid-template-columns`, `grid-template-rows`, `grid-template-areas`, and the `grid-template` shorthand.
- [ ] Size automatic tracks with `grid-auto-columns` and `grid-auto-rows`; control placement with `grid-auto-flow`.
- [ ] Set row and column spacing with `row-gap`, `column-gap`, and `gap`.
- [ ] Align grid content with `justify-content`, `align-content`, `place-content`, `justify-items`, and `align-items`.
- [ ] Place and span items with `grid-column-start`, `grid-column-end`, `grid-column`, `grid-row-start`, `grid-row-end`, and `grid-row`.
- [ ] Name and place areas with `grid-area` and named grid lines/areas.
- [ ] Align an individual item with `justify-self`, `align-self`, and `place-self`; understand item ordering and alignment examples.
- [ ] Build the tutorial's 12-column layout and responsive grid patterns.
- [ ] Compare Grid with Flexbox and choose based on two-dimensional versus one-dimensional layout needs.

## Feature Queries and Course Completion

- [ ] Use `@supports` to conditionally apply styles when a browser supports a CSS feature.
- [ ] Review the CSS tutorial's examples and code challenges as practice across its chapters.
- [ ] Complete an integrated page that demonstrates selectors, the box model, typography, visual styling, layout, interaction states, accessibility, and responsive behavior.
- [ ] Test the integrated page at more than one viewport width and verify keyboard focus, overflow, and reduced-motion behavior.

## Coverage Notes

- [ ] Cross-reference every checked CSS skill against a specific game mechanic, challenge, feedback event, or assessment in the game design specification.
- [ ] Mark a skill as not covered when it is only shown decoratively or named in dialogue without requiring the learner to use or reason about it.
- [ ] Record any CSS topic intentionally excluded from the game and why; use the separate W3Schools reference only when a game requires a property not taught in these tutorial chapters.