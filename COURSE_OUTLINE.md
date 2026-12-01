# Beginner CSS Course: Style the Campus

A playful, practice-first course in which students progressively transform a plain HTML page into a polished, responsive website for a fictional university arts festival.

![CSS for Everyone course image: a plain Campus Arts page evolves through CSS into a creative, responsive festival website on desktop and mobile.](assets/css-for-everyone-course-cover.svg)

The sequence follows current beginner guidance from [MDN's CSS curriculum](https://developer.mozilla.org/en-US/curriculum/core/css-fundamentals/), moving from syntax and selectors through the box model, cascade, typography, and modern layout. It also reflects [web.dev's Learn CSS pathway](https://web.dev/learn/css) and integrates semantic, accessible page structure from the beginning, following [W3C WAI guidance](https://www.w3.org/WAI/tutorials/page-structure/).

## Course assumptions

- Audience: complete CSS beginners
- Prerequisite: basic semantic HTML
- Length: 13 lessons
- Main project: a responsive university arts-festival website
- Example format: self-contained `index.html`, `styles.css`, and `script.js`
- Teaching balance: approximately 25% explanation and 75% experimentation, quizzes, and project work

## Recurring lesson rhythm

Every lesson follows this pattern:

1. Present a visible design problem.
2. Give a very short explanation.
3. Let students experiment with an interactive example.
4. Ask a prediction or debugging question.
5. Reveal and explain the result.
6. Repeat with a slightly harder example.
7. Complete an end-of-lesson quiz.
8. Apply the lesson through a project milestone.

### Authoring quizzes and builder challenges

In the level admin, choose **Quiz** or **Builder** when creating a level. For quizzes, use the **Quiz** tab to add questions and options. Mark at least one correct option per question. If you mark several, learners must select all of them and no others. The optional stylesheet is confined to the question area; target `.quiz-question`, `.quiz-prompt`, or `.quiz-option`.

For builder challenges, edit the initial and expected designs in the **HTML** and **CSS** tabs. **Save** renders a PNG reference and a mask of changed pixels for each viewport listed under **Options**. Each viewport must have at least one changed pixel. Save again after changing either design or the viewport sizes.

## Lesson 1 — Introduction to CSS

Understand how CSS works alongside HTML, how visual hierarchy guides visitors, and how to evaluate a design change before writing your first rule.

### Topics

- HTML content and CSS presentation
- Visual hierarchy
- Browser default styles
- Evaluating AI-assisted CSS
- The Campus Arts project

### Interactive examples

- Toggle the stylesheet to compare default and authored styles.
- Compare the same festival content with two visual treatments.

### Quick checks

- Predict what remains when authored CSS is removed.
- Identify a visual choice that guides visitor attention.

### Final quiz

- HTML and CSS roles, visual hierarchy, and evaluating design changes.

### Project milestone

- Set a visitor-focused visual direction for the festival page.

## Lesson 2 — Style the Campus

Connect a stylesheet, write and debug your first CSS rules, and give the Campus Arts festival page its first intentional visual identity.

### Topics

- Rules, selectors, declarations, properties, and values
- Connecting `styles.css` to HTML
- Browser default styles
- Using browser developer tools

### Interactive examples

- Change heading colors, sizes, and alignment.
- Toggle the stylesheet to compare default and authored styles.
- Repair deliberately broken CSS syntax.

### Quick checks

- Predict which elements a rule will affect.
- Identify the property, value, and selector in a rule.

### Final quiz

- CSS anatomy, stylesheet linking, syntax repair, and output prediction.

### Project milestone

- Connect the festival website to its stylesheet.
- Establish its first background, foreground, heading, and accent colors.

## Lesson 3 — Select Your Cast

Learn how selectors choose exactly which elements step into the spotlight, then use them to style reusable festival components without unintended costume changes.

### Topics

- Type and class selectors
- Selector lists
- Descendant and child combinators
- Attribute selectors
- Useful pseudo-classes
- Choosing selectors that remain reusable

### Interactive examples

- Target different festival cards using progressively more precise selectors.
- Switch classes on elements and observe how their appearance changes.
- Compare selectors that look equivalent but behave differently.

### Quick checks

- Select the smallest appropriate selector.
- Predict which elements match a complex selector.
- Repair a selector that affects too many elements.

### Final quiz

- Selector matching, class reuse, combinators, and selector design.

### Project milestone

- Style the site navigation, event categories, buttons, and featured-event label.

## Lesson 4 — Meet the Cascade Detective

Investigate competing declarations and discover how source order, specificity, and inheritance determine which styles ultimately reach the screen.

### Topics

- The cascade
- Source order
- Specificity
- Inheritance
- Initial and inherited values
- Avoiding unnecessary `!important`

### Interactive examples

- Investigate conflicting rules in a CSS mystery.
- Change source order and specificity to identify the winning declaration.
- Compare inherited text properties with non-inherited layout properties.

### Quick checks

- Predict which declaration wins.
- Explain why a child inherits one property but not another.
- Simplify an overly specific selector.

### Final quiz

- Cascade reasoning, specificity comparisons, and conflict diagnosis.

### Project milestone

- Create predictable base, component, and featured-event styles without using `!important`.

## Lesson 5 — Everything Is a Box

Explore the invisible boxes surrounding every element, then control their size, spacing, borders, and overflow to create tidy festival sections and cards.

### Topics

- Content, padding, border, and margin
- `box-sizing`
- Block and inline behavior
- Width, `min-width`, and `max-width`
- Overflow
- Collapsing margins

### Interactive examples

- Adjust each box-model layer and inspect the computed dimensions.
- Compare `content-box` with `border-box`.
- Repair a card that overflows its container.

### Quick checks

- Calculate an element's rendered width.
- Predict whether content wraps, clips, or overflows.
- Diagnose unexpected spacing.

### Final quiz

- Box-model calculations, sizing constraints, and overflow repair.

### Project milestone

- Turn festival content into consistently spaced cards and sections.

## Lesson 6 — Type With Personality

Give the festival a readable and expressive voice by shaping font choices, scale, spacing, links, and text hierarchy with resilient relative units.

### Topics

- Font families and system font stacks
- Font size, weight, and line height
- Relative units: `rem`, `em`, `%`, and `ch`
- Text alignment and measure
- Styling links and lists
- Readable visual hierarchy

### Interactive examples

- Tune a paragraph until it becomes comfortable to read.
- Compare fixed and relative type sizes.
- Build a type scale and observe how it affects hierarchy.

### Quick checks

- Choose suitable units for different typography decisions.
- Diagnose cramped or difficult-to-scan text.
- Identify hierarchy using appearance alone.

### Final quiz

- Relative units, readable line length, hierarchy, and link affordances.

### Project milestone

- Create the festival's typography system for headings, descriptions, metadata, and links.

## Lesson 7 — Color, Borders, and a Little Sparkle

Develop a cohesive visual identity with accessible color, backgrounds, borders, shadows, gradients, and reusable custom properties—sparkle with a sensible safety rail.

### Topics

- Color formats
- Contrast and non-color cues
- Backgrounds
- Borders and border radius
- Shadows
- Gradients
- CSS custom properties

### Interactive examples

- Build a palette by changing custom properties.
- Compare accessible and inaccessible color combinations.
- Adjust shadows and borders to create elevation without visual clutter.

### Quick checks

- Identify where color alone communicates meaning.
- Select an appropriate custom property.
- Evaluate which visual treatment best preserves hierarchy.

### Final quiz

- Color application, custom properties, contrast, and visual hierarchy.

### Project milestone

- Introduce a reusable festival palette and visually polish cards, buttons, and announcement panels.

## Lesson 8 — Flexbox: The Friendly Row Wrangler

Use Flexbox to arrange, align, distribute, and wrap interface elements so navigation and event cards remain cooperative when their content changes.

### Topics

- Flex containers and items
- Main and cross axes
- Direction, alignment, and distribution
- Wrapping
- Flexible sizing
- `gap`
- Common navigation and card patterns

### Interactive examples

- Control alignment by manipulating both axes.
- Build a navigation bar that wraps gracefully.
- Align card actions despite unequal content lengths.

### Quick checks

- Predict the result of changing `flex-direction`.
- Choose the correct alignment property.
- Repair a layout that depends on fixed spacing.

### Final quiz

- Axis reasoning, alignment, wrapping, and resilient flex sizing.

### Project milestone

- Build the festival navigation, action groups, and horizontal featured-event component.

## Lesson 9 — Grid: Choreograph the Whole Stage

Build larger two-dimensional layouts with Grid, combining flexible tracks and deliberate placement to organize the festival schedule and gallery.

### Topics

- Grid containers
- Rows and columns
- Tracks and gaps
- Fractional units
- `minmax()`
- `repeat()`
- `auto-fit` and `auto-fill`
- Explicit placement

### Interactive examples

- Add and remove cards from a responsive grid.
- Compare fixed tracks with intrinsically sized tracks.
- Place a featured event across multiple columns.

### Quick checks

- Predict the generated column count.
- Select the most resilient track definition.
- Diagnose unwanted horizontal overflow.

### Final quiz

- Track sizing, placement, intrinsic grids, and Flexbox-versus-Grid decisions.

### Project milestone

- Create the main festival schedule and gallery layout using CSS Grid.

## Lesson 10 — Make It Dance Across Screens

Turn the desktop layout into a mobile-first experience that responds gracefully to available space, changing content needs, and different screen sizes.

### Topics

- Responsive design
- Mobile-first styling
- Flexible dimensions
- Media queries
- Responsive typography
- Responsive images
- Content-driven breakpoints

### Interactive examples

- Resize a layout and identify where its content begins to struggle.
- Replace device-specific breakpoints with content-driven ones.
- Compare fixed and fluid typography.

### Quick checks

- Choose when a breakpoint is genuinely needed.
- Predict which media-query rules apply.
- Repair a page that only works at one width.

### Final quiz

- Mobile-first reasoning, flexible sizing, media queries, and breakpoint evaluation.

### Project milestone

- Make the entire festival website usable from narrow phones to wide desktop displays.

## Lesson 11 — Images and Forms Join the Party

Make artwork behave inside flexible layouts and style an accessible registration form without sacrificing labels, usability, or native browser strengths.

### Topics

- Responsive media
- `object-fit`
- Aspect ratios
- Styling form controls
- Labels and field grouping
- Form states
- Consistent control sizing

### Interactive examples

- Change image containers and compare cropping behaviors.
- Repair distorted event artwork.
- Style a registration form while preserving native usability.

### Quick checks

- Select the correct image-fitting behavior.
- Identify a missing or inaccessible form relationship.
- Diagnose inconsistent control dimensions.

### Final quiz

- Responsive media, image fitting, form structure, and usable control styling.

### Project milestone

- Add an event gallery and accessible festival registration form.

## Lesson 12 — States, Focus, and Layers

Design clear interaction feedback for mouse and keyboard users, then use positioning and stacking deliberately for sticky navigation and layered details.

### Topics

- `:hover`, `:focus-visible`, `:active`, and `:disabled`
- Keyboard-visible interactions
- Positioning fundamentals
- Relative, absolute, fixed, and sticky positioning
- Stacking contexts and `z-index`
- Avoiding interaction traps

### Interactive examples

- Navigate components using only the keyboard.
- Compare hover and focus behavior.
- Repair a menu hidden behind another layer.
- Experiment with sticky festival navigation.

### Quick checks

- Identify a missing interaction state.
- Predict an absolutely positioned element's containing block.
- Diagnose a `z-index` value that appears not to work.

### Final quiz

- Interaction states, keyboard access, positioning, and stacking-context analysis.

### Project milestone

- Add polished button states, visible focus, a sticky header, and a layered announcement badge.

## Lesson 13 — Motion, Polish, and the Grand Opening

Add purposeful, preference-aware motion, organize the growing stylesheet, and test the complete festival site before its celebratory final presentation.

### Topics

- Transitions
- Transformations
- Introductory keyframe animation
- `prefers-reduced-motion`
- Organizing a growing stylesheet
- Reusable component patterns
- Debugging and final quality checks

### Interactive examples

- Compare movement created with layout properties and transforms.
- Tune a transition to communicate state without delaying interaction.
- Enable reduced motion and observe how the experience changes.
- Refactor duplicated declarations into reusable component rules.

### Quick checks

- Decide whether animation improves or distracts.
- Repair motion that ignores user preferences.
- Identify duplicated or tightly coupled CSS.

### Final quiz

- Motion choices, reduced-motion behavior, maintainability, and cross-topic debugging.

### Project milestone

- Complete the festival website.
- Add restrained motion and final visual refinement.
- Test keyboard access, zoom, narrow screens, long content, overflow, focus states, and reduced motion.
- Present the finished project as the course's Grand Opening. 🎭
