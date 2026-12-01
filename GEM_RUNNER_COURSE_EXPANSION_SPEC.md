# Gem Runner: course expansion specification

**Status:** The campaign already contains implemented and registered selector levels. This document proposes additions and a continuation from that existing campaign; the additions below have not yet been implemented as part of this proposal.

## 1. Vision

Help 12-year-old beginners become confident CSS creators. Learners rescue the runner, investigate how browser layouts work, and gradually style a fictional **Campus Arts Festival** website. The website grows from a plain event notice into a responsive festival page with a schedule, gallery, navigation, and a little motion.

The campaign should feel like a series of achievable discoveries: **notice → predict → try → check → improve**. Mistakes are experiments, not failures. Celebrate specific progress: “You found the selector that changes both cards!” rather than “Easy!”

### Assumptions

- Learners know basic HTML elements, nesting, attributes, and semantic structure. Recap unfamiliar markup in context.
- Existing basic and advanced selector levels remain in place. The active sequence is in [the campaign index](public/game/levels/levels.en-US.json); the broader festival project is described in [the course outline](COURSE_OUTLINE.md).
- Each builder starts with a complete, runnable snapshot, including required HTML, CSS, and local assets. It should look like the next stage of the same festival site but must not depend on a learner having saved a previous level.
- A runner teaches through changing the world, not steering the character. A builder applies CSS to a realistic page. A quiz checks understanding with feedback, not just memory.
- Proposed names, placements, values, example questions, and solutions below are **design targets**, not registered IDs or tested implementations. Keep existing level IDs stable and preserve their relative order.

## 2. Teaching and experience standards

1. **One new idea at a time.** Split larger topics into small teach–try–check cycles. Connect each concept to something learners can see.
2. **Explain in depth without long lectures.** Use several short examples, each with a prediction, a visible result, and a “why.” Define terms in friendly language, then use the real CSS name.
3. **Start with the familiar.** For example: padding is space inside a box; margin is space outside it. Then show the actual box model and its exceptions.
4. **Show HTML, CSS, and the result together.** Explicitly introduce any new HTML or CSS used in an example. Each tutorial example must be self-contained and directly usable in the lesson.
5. **Keep decks distinct.** Tutorials use realistic web examples and teach the transferable CSS; Objectives introduce the game mission, actual starter, success conditions, and progressive hints. Do not reveal the challenge solution before learners can attempt it.
6. **Use encouraging, age-appropriate language.** Give concrete goals, readable code, and a way to retry. Avoid competitive pressure, unexplained jargon, and “just” or “obviously.”
7. **Give meaningful feedback.** Quizzes include warm-ups plus code-based prediction and diagnosis, explained answers, and a pointer back to the relevant example after a mistake. Each topic's quiz samples all its stated objectives. Completion means answering every objective correctly; learners can retry.
8. **End each topic with a project milestone.** The topic quiz precedes a builder applying that topic where a builder is specified. Where a runner alone is the hands-on level, explicitly connect its concept back to the festival project; introduce a builder in the same or a subsequent milestone. Optional stretch goals never gate progression.
9. **Design for everyone.** Use semantic HTML, labels, legible contrast, visible keyboard focus, readable text, zoom/reflow, and reduced-motion choices. Never require hover alone. Generated decoration must not carry essential information.
10. **Test what is taught.** Use decoys and observable checks, not a score alone, to establish that a learner can apply the intended concept. Avoid adding restrictions merely to force one spelling when a valid equivalent demonstrates the same skill.

### Standard level handoff

Each level design should include: observable objectives; prerequisites; starting HTML/CSS and what the learner may edit; a worked web example; prediction and explanation; mission and progressive hints; expected solution or valid alternatives; concrete success criteria; and a reference result. Runner designs additionally need a failing starter, playable route, restrictions and budget rationale. Builder designs need reference sizes and observable visual/structural checks. Quizzes need explained answers and full objective coverage.

## 3. Campaign map and ordering

### Already implemented

The [active campaign index](public/game/levels/levels.en-US.json) currently lists these levels in this order:

| World | Existing levels in order |
|---|---|
| Basic Selectors | Introduction → Introduction Quiz → Color and Border Builder → Simple Selectors → Simple Selectors Quiz → CSS Combinators → Combinators Quiz |
| Advanced Selectors | Interactive Pseudo-Classes → Interactive Pseudo-Classes Quiz → Position & Language Selectors → Position & Language Quiz → Before the Spikes → Attribute Route |

These are the starting point, not proposals to rebuild. The separately indexed Examples world also contains sample levels, including a Flexbox quiz; those examples are not assumed to be completed main-course instruction. The planned selector builders reuse concepts introduced above, while later levels teach new concepts when needed.

### Proposed worlds and continuation

Each row is a world in campaign order; levels within a row run left to right. Counts include **every** listed level, not just runners. **R** = runner, **Q** = quiz, **B** = builder. “Existing” identifies registered levels; numbered and lettered labels identify proposals, not final IDs. `X1`–`X26` and `X28`–`X32` are new runner concepts detailed below. Every world has at most 12 levels, at least three runners, and no sequence of three consecutive levels without a runner, including across world boundaries.

| World | Ordered levels | Levels / runners |
|---|---|---:|
| 1. Basic Selectors | Introduction (R, existing) → Introduction Quiz (Q, existing) → Color and Border Builder (B, existing) → Simple Selectors (R, existing) → Simple Selectors Quiz (Q, existing) → **1. Festival Notice Board** (B) → CSS Combinators (R, existing) → Combinators Quiz (Q, existing) | 8 / 3 |
| 2. Advanced Selectors | Interactive Pseudo-Classes (R, existing) → Interactive Pseudo-Classes Quiz (Q, existing) → Position & Language Selectors (R, existing) → Position & Language Quiz (Q, existing) → Before the Spikes (R, existing) → Attribute Route (R, existing) → **2. Festival Schedule Selectors** (B) → **3. Selector Detective** (Q) | 8 / 4 |
| 3. CSS Foundations | X1. Comment Cave (R) → A1. CSS Comments Check (Q) → A2. Festival Style Notes (B) → X2. Cascade Clash (R) → B1. Cascade Detective (Q) → B2. Repair the Festival Theme (B) → X3. Color-Code Express (R) → C1. Color and Contrast Check (Q) → C2. Festival Palette Studio (B) → X4. Vanishing Bridge (R) → D1. Display and Flow Check (Q) → D2. Festival Page Flow (B) | 12 / 4 |
| 4. Boxes and Decorations | 4. The Cushion Bridge (R) → 5. Space Detective (Q) → 6. Festival Cards: Space to Breathe (B) → 7. The Collapsing Gap (R) → 8. Margin Mystery (Q) → X5. Border-Box Ferry (R) → I1. Shadows and Outlines Check (Q) → I2. Festival Card Spotlight (B) → X6. The Outline Illusion (R) → R1. Rounded Corners Check (Q) → R2. Festival Rounded Cards (B) | 11 / 4 |
| 5. Sizing and Controls | 9. Resize the Route (R) → 10. Pin the Badge (R) → 11. Size and Position Check (Q) → 12. Festival Poster Badge (B) → X7. Percentage Platform (R) → E1. CSS Units Check (Q) → E2. Flexible Festival Panel (B) → X8. Focus Signal (R) → J1. Button States Check (Q) → J2. Festival Action Buttons (B) | 10 / 4 |
| 6. Content and Typography | X9. List Lanterns (R) → 13. List Style Check (Q) → 14. Festival Navigation List (B) → X10. Timetable Trestle (R) → 15. Table Style Check (Q) → 16. Festival Timetable (B) → X11. The Growing Word Bridge (R) → 17. Font and Text Check (Q) → 18. Festival Type Studio (B) → X28. Line-Height Lift (R) → S1. Custom Fonts Check (Q) → S2. Festival Font Studio (B) | 12 / 4 |
| 7. Text, Images, and Backgrounds | X12. Word-Wrap Rescue (R) → T1. Text Effects Check (Q) → T2. Festival Text Polish (B) → X29. Picture-Frame Lift (R) → 19. Image Fit Check (Q) → 20. Festival Gallery Cards (B) → X13. Gallery Squeeze (R) → K1. Background Studio Check (Q) → K2. Festival Banner Background (B) → X14. Painted Portal (R) → U1. Gradient Check (Q) → U2. Festival Gradient Banner (B) | 12 / 4 |
| 8. Images and Effects | X15. Sprite Station (R) → F1. Sprite Sheet Check (Q) → F2. Festival Icon Sprite (B) → X30. Painted Gap (R) → L1. Image Filters Check (Q) → L2. Festival Image Effects (B) → X16. Foggy Footbridge (R) → M1. Image Masks Check (Q) → M2. Festival Image Mask (B) → X17. Invisible Is Not Gone (R) | 10 / 4 |
| 9. Modern Layouts | 21. The Flex Alignment Route (R) → 22. Flexbox Check (Q) → 23. Festival Flex Layout (B) → X18. Page-Button Train (R) → N1. Pagination Check (Q) → N2. Festival Gallery Pagination (B) → X19. Grid Switchyard (R) → 24. Grid Layout Check (Q) → 25. Festival Grid Gallery (B) → X20. Narrow-Screen Crossing (R) → O1. Multiple Columns Check (Q) → O2. Festival Newsletter Columns (B) | 12 / 4 |
| 10. Responsive Functions | X31. Viewport Fork (R) → 26. Screen Size Check (Q) → 27. Festival Across Screens (B) → X21. Calculator Causeway (R) → G1. CSS Functions and Math Check (Q) → G2. Festival Fluid Sizing (B) → X22. Focus Beacon (R) → H1. Accessibility Detective (Q) → H2. Festival Access Check (B) → X23. Tilted Trail (R) → V1. 2D Transform Check (Q) → V2. Festival 2D Decoration (B) | 12 / 4 |
| 11. Depth, Interaction, and Motion | X32. Depth Detective (R) → W1. 3D Transform Check (Q) → W2. Festival 3D Decoration (B) → X24. Help-Signal Gate (R) → P1. Tooltip Check (Q) → P2. Festival Help Tooltip (B) → X25. Backdrop Bridge (R) → Q1. Modal Dialog Check (Q) → Q2. Festival Dialog Styling (B) → X26. Opening-Night Encore (R) → 28. Motion and Safety Check (Q) → 29. Festival Opening Night (B) | 12 / 4 |

These are 119 main-campaign levels: 13 existing and 106 proposed, including 31 new runner concepts. The simple-selector builder is inserted after the existing Simple Selectors Quiz; the advanced-selector builder follows Attribute Route. Otherwise, new worlds continue after the existing selector sequence. Preserve existing worlds' IDs, existing levels' IDs and relative order, and saved progress.

**Examples world:** The active index has 15 example entries, including a hidden demo. Split it in existing order after Health Pickup: the original Examples world has eight runner entries including the hidden demo; a second Examples world has Portal Victory (R) → Selector Check (Q) → Flexbox Check (Q) → **X27. Example Bridge Inspector (R)** → Boss: Newsletter Card (B) → Spikes (R) → Teleports (R) → Boss: Trail Guide Profile (B). This is a proposed **8 + 8** split after adding X27; both worlds meet the cap, minimum runners, and cadence even if the hidden demo is excluded. It is not yet implemented. Example source paths currently depend on the exact `examples` world ID; implementation requires a loader/routing solution preserving example files, saved progress, and existing player, admin, and embed URLs. Do not assume a second world can already load those sources.

Runners 9 and 10 intentionally split sizing from positioning so a learner does not meet several new rules at once. The proposed advanced-selector table in level 2 is an early selector exercise, not a full table-styling lesson; level 16 returns to the same idea after box spacing is taught. Existing selectors already introduce interactive states; typography precedes images and layout so later examples have readable content. Explain small `px` values in context; E1/E2 deepen units after sizing. Introduce any media query needed for level 25 there before use, then consolidate mobile-first responsive design in levels 26–27.

### New runner concepts: the route is the experiment

These are **designs to prototype**, not already playable levels. Each tutorial starts with a small web example, asks a prediction, and explains the browser rule before the mission. Every objective shows the actual failing run, invites a try, and offers progressive hints. All routes have read-only HTML unless the stated task requires editing it; isolate the intended CSS in editable starter code. Give each a nearby working comparison, at least one gem, and a visible finish. During authoring, measure the real route, calculate budgets from the reference, and test plausible bypasses. A finished solution must collect all required gems and reach the portal within budget; the unedited starter must fail for the taught reason.

The game recognizes solid-border collision, dotted/dashed ground speed, red stopping ground, brown jump/turn behavior, computed teleport background colors, layout geometry, and certain generated spikes. These are **game rules**, not general CSS behavior. A shadow, outline, background image, filter, mask, or sprite frame is not itself a collider or teleport color. Decorative examples must never claim otherwise. Where the engine cannot demonstrate a visual property through physics, the mission practices a related taught layout skill while the adjacent quiz/builder assesses the visual property.

#### World 3 — CSS Foundations

| Level | Visible problem → learner action → successful run |
|---|---|
| **X1. Comment Cave** | A missing `*/` comments out a bridge's solid-border rule. Compare a working bridge, close the comment, and watch the restored border support the runner. Teach CSS comments in this runner before A1; the printed comment is not a game object. |
| **X2. Cascade Clash** | Two ordinary author rules set conflicting bridge border styles; a class rule beats a later element rule. Inspect the matching rules and correct the specific class declaration, not just the later element rule. The bridge becomes solid; a decoy retains its original appearance. Explain specificity before the mission; B1 adds source order, inheritance, and `!important`. |
| **X3. Color-Code Express** | Two teleport destinations have distinct background colors. Match the start's `background-color` to the destination above the gem, avoiding the red stop color. The learner predicts the match, changes the color, and rides the teleport; no `data-color` token may override this example. Teach named/hex colors and the game-specific teleport rule first. |
| **X4. Vanishing Bridge** | A classed bridge exists in HTML but has `display: none`. Change it to a taught block display so it has a box and a solid top again. Contrast it with a merely hidden/transparent element in the tutorial; D1 explores display more deeply. |

#### World 4 — Boxes and Decorations

| Level | Visible problem → learner action → successful run |
|---|---|
| **X5. Border-Box Ferry** | A fixed-width solid platform with generous padding is shorter than expected under `border-box`. With both box models demonstrated and the surrounding route fixed, change its `box-sizing` to the specified `content-box` so the outer border grows to the marked landing. Verify the other platform remains unchanged and that no width edit is needed. |
| **X6. The Outline Illusion** | A bridge has a bright outline but no solid border, so the runner falls through it. Keep the outline for decoration and add a solid top border; the next platform shows the correct result. Explicitly teach that outlines and shadows do not create game collision. |

#### World 5 — Sizing and Controls

| Level | Visible problem → learner action → successful run |
|---|---|
| **X7. Percentage Platform** | A bridge inside a clearly measured fixed-width parent is only half as long as needed. Change its percentage width to the shown target; compare the parent and child boundaries, then cross to the gem. Teach the percentage reference before editing; prototype nested geometry. |
| **X8. Focus Signal** | A focusable control activates a nearby spike using `:focus-within`; the runner must pass while the control is focused. Learners correct the selector on the supplied focus rule, then use the visible control while the run is active. The starter differs from the working comparison only in selector; test keyboard, pointer, touch alternative, and timing. |

#### World 6 — Content and Typography

| Level | Visible problem → learner action → successful run |
|---|---|
| **X9. List Lanterns** | A semantic list contains classed bridge pieces; an overly broad rule leaves one list item's bridge unsupported. Introduce `ul`/`li` nesting in the tutorial, then use the already taught child selector to add the missing solid top without affecting a matching decoy outside the list. Markers are decoration, not collision. |
| **X10. Timetable Trestle** | Classed solid platforms sit in a supplied table row. Introduce the table cells and their padding first; excessive cell padding separates the landing from the launch. Reduce padding to the measured target, collect the gem, and reach the portal; keep the table caption and headers unchanged. Prototype table-cell geometry before publishing. |
| **X11. The Growing Word Bridge** | A short, classed inline-block platform is sized by its supplied text rather than a fixed tile width. Introduce `font-size` and the same intrinsic-sizing effect on a web label first; increase its size so the visible, solid border reaches the landing. Provide a local font and wait for it to load. Do not equate font appearance with a separate game trigger. |
| **X28. Line-Height Lift** | A solid carrier wraps a two-line event label, but cramped `line-height` leaves its top below the marked step. Change only the label's line height after a real text-spacing example; the carrier grows and aligns with the next ledge. Show why the browser's line boxes change height and test intrinsic-size collision with the actual runner. |

#### World 7 — Text, Images, and Backgrounds

| Level | Visible problem → learner action → successful run |
|---|---|
| **X12. Word-Wrap Rescue** | A long unbroken label expands a normal-flow carrier and pushes the next solid landing away. The tutorial first introduces `overflow-wrap: anywhere` and contrasts wrapping with hiding text; learners apply it to the supplied constrained label, bringing the landing back to its marked position. Prototype the exact container sizing and route. |
| **X29. Picture-Frame Lift** | A classed solid carrier contains a local image whose explicit height makes the carrier too tall for the next step. Introduce image dimensions and proportional sizing, then reduce the supplied height while preserving its aspect ratio; the carrier's top drops to the marked landing. The image is content, not a collider; prototype the auto-sized carrier and do not claim `object-fit` changes outer geometry. |
| **X13. Gallery Squeeze** | A large image in a route container crowds a solid landing. Apply `max-width: 100%` with `height: auto` to the image and restore the crossing. The tutorial compares proportional sizing with `object-fit`; the image itself is not a collider and the quiz/builder, not the run, assess cropping. |
| **X14. Painted Portal** | A painted background suggests two destinations, but the teleport actually pairs the computed `background-color`. Set a matching fallback color on the correct destination, leaving the image unchanged; reach the gem. Explain that background images and gradients do not provide the teleport's color. |

#### World 8 — Images and Effects

| Level | Visible problem → learner action → successful run |
|---|---|
| **X15. Sprite Station** | Sprite pictures label two teleport endpoints. Introduce sprite-sheet frames as visual labels in the tutorial; read the label for the gem's destination and set the start's `background-color` to its supplied matching color. Sprite frames are visual clues only; `background-position` is assessed in F1/F2, not asserted to change teleport physics. |
| **X30. Painted Gap** | A picture appears to bridge a gap, but its classed container has no solid top. Compare it with the neighboring real platform, add the missing border, and cross. Introduce filters as visual effects on the picture before the following quiz; neither the image nor a future filter creates collision. |
| **X16. Foggy Footbridge** | A filtered decorative image makes a broken platform look like the neighboring working one. Use the inspector to find the missing solid top border and repair it; leave `filter` on the image. Teach that blur changes appearance, not border collision. |
| **X17. Invisible Is Not Gone** | A clearly labeled masked hazard occupies the route even though its artwork fades. Compare its highlighted bounds with the visible mask and move a separate solid bridge around the hazard by changing the supplied layout rule; do not rely on making a hazard invisible. Verify collision against actual masked geometry and keep a non-color warning visible. |
| **21. The Flex Alignment Route** | The existing proposal below opens the next world: fix a nested flex alignment, then traverse its measured landing. |

#### World 9 — Modern Layouts

| Level | Visible problem → learner action → successful run |
|---|---|
| **X18. Page-Button Train** | A flex row styled like numbered page links has too much `gap` between solid platform items. Introduce pagination as navigation between pages, then use the already taught Flexbox `gap` to reach the shown target. The labels are route decoration; no simulated page navigation is claimed. |
| **X19. Grid Switchyard** | Three classed bridge tiles are grid items; a too-wide middle track leaves a dangerous gap. Introduce grid columns and tracks in the tutorial, then change the shown `grid-template-columns` track to the measured value, keeping item order and other tracks intact. The browser's grid geometry moves the actual collision boxes; prototype nested grid collision. |
| **X20. Narrow-Screen Crossing** | A wide normal-flow panel pushes a landing out of reach at the level's shown viewport. Apply a taught `max-width` to the panel so the bridge fits. Compare the result at a second viewport in the tutorial; do not claim that a single run tests all devices. The preceding columns example remains content, not a simulated column collider. |

#### World 10 — Responsive Functions

| Level | Visible problem → learner action → successful run |
|---|---|
| **X31. Viewport Fork** | Introduce a simple media query with a self-contained web example, then repair the provided narrow-viewport rule that sizes a bridge too short. The displayed run has a known viewport; verify the reference at that size and separately inspect the wide case. Do not claim one run validates both widths or require viewport controls the player does not have. |
| **X21. Calculator Causeway** | A bridge must fit its measured parent minus two 16px side spaces. Introduce `calc()` and the required spaces around subtraction in the tutorial, then replace the fixed width with `calc(100% - 32px)` and compare the marked edges before running. Show the parent width and `box-sizing`; prototype the actual layout and constrain equivalent bypasses only when needed. |
| **X22. Focus Beacon** | A focusable signal starts a spike-lowering rule, but the starter selector responds only to hover. Add an equivalent focus selector, Tab to the visibly outlined control, and cross. Pointer and keyboard interaction must both work; the color/contrast quiz is not automatically validated by game physics. |
| **X23. Tilted Trail** | A solid bridge's `rotate()` angle leaves its raised end just beyond reach. Introduce 2D rotation first, then adjust the angle demonstrated on the working comparison so the runner follows the sloped solid edge to the gem. Contrast visual transformation with normal-flow space; verify actual transformed edge collision across supported browsers. |

#### World 11 — Depth, Interaction, and Motion

| Level | Visible problem → learner action → successful run |
|---|---|
| **X32. Depth Detective** | Introduce `perspective` and a static `rotateY()` decoration next to a real flat solid bridge. The decoration appears tilted but does not support the runner; repair the flat bridge's missing solid border and explain the visual-versus-physics distinction. Do not claim 3D collision is supported; W1/W2 assess the 3D CSS itself. |
| **X24. Help-Signal Gate** | A labeled help control exposes its description on focus, and an adjacent game-only spike follows a separate focus rule. Introduce `:focus-within` and the associated description in the tutorial, then repair the selector, reveal the description, and cross while the spike is lowered. Teach that a tooltip does not itself control spikes on ordinary pages. Confirm pointer, keyboard, touch alternative, and readable hints in the live game. |
| **X25. Backdrop Bridge** | Introduce a dialog and its backdrop as a web-design example, then show a **static**, clearly labeled diagram with an absolutely positioned bridge piece at the wrong offset. Change `bottom` to line it up with the next ledge; the runner crosses. This practices positioning only: a modal is not opened and the run does not assess focus trapping or dialog behavior. |
| **X26. Opening-Night Encore** | Introduce keyframes and duration with a small web example, then show an animated spike whose mistimed keyframe leaves it raised when the runner arrives. Adjust one keyframe or duration so the autonomous run collects the gem and passes. Show the animation timeline and provide a non-motion-dependent accessible alternative for reduced motion; test deterministic timing at supported game speeds and across repeated runs. If that cannot be guaranteed, redesign or block the runner, not the learner. |

**X27. Example Bridge Inspector** belongs only to the proposed second Examples world. Compare an outlined gap with a solid-bordered working bridge, add the solid border, and reach the portal; this is a self-contained demonstration, not a new main-course prerequisite.

### Engine capability and implementation decision

The designs above deliberately reuse existing CSS layout, solid-border collision, color-paired teleports, focus interaction, and animated spike support. **No new game mechanic or engine code has been implemented in this specification update**, and none is assumed to exist. The proposed runners must be prototyped and played before registration: nested normal-flow margin collapse, table and grid geometry, intrinsic text sizing, masked hazard detection, focus/touch interaction, transformed edges, and animation timing are particularly important feasibility checks. The current engine measures rendered boxes and collision edges; it does not automatically assess screenshots, font choice, contrast, sprite frames, or arbitrary CSS syntax.

If a prototype cannot achieve its stated outcome using existing behavior, redesign it around a genuinely demonstrated CSS effect first. If a new mechanic is still necessary, specify its exact player-visible rule, authoring schema, restrictions, accessibility and reduced-motion behavior, reset/pause behavior, backwards compatibility, and tests; implement and validate it before marking that runner ready. The separate Examples-world source-routing change described above remains necessary for the proposed example split and is not a new gameplay mechanic.

## 4. Detailed level designs

### 1. Festival Notice Board — builder

**Learner outcome:** Choose type, class, and ID selectors to style the intended elements without changing neighboring content.

**Start and mission:** A plain festival notice contains multiple paragraphs, two `.event-card` elements, one unique `#featured-event`, and a similarly shaped unclassed note. Recreate a reference: shared card backgrounds, a distinctive border on the featured event, and a common text color for paragraphs. HTML is read-only; CSS is editable.

**Teach and check:** Show `p`, `.event-card`, and `#featured-event` with a small web example. Ask which elements each selector matches, including a card with several classes. Explain that class names are reusable, IDs should be unique, and the dot or hash belongs in the CSS selector.

**Acceptance:** Both cards receive the shared style; only the featured card receives its border; the unclassed note stays unchanged; all paragraphs receive the intended text color. A reasonable solution uses a type selector, a shared class selector, and an ID selector. Add a decoy card/note to reveal overbroad matches. Reference: one compact viewport, e.g. 360 × 400.

**Hints:** Inspect the HTML → find the shared class → identify the unique ID → compare the decoy → simplify repeated rules.

### 2. Festival Schedule Selectors — builder

**Learner outcome:** Use odd/even child positions, an exact attribute value, and `::before`/`::after` with `content` to add decorative details.

**Prerequisites:** Existing child-position and attribute levels, `::before`, and the combinators tutorial. Introduce `::after` explicitly before asking learners to use it.

**Start and mission:** A semantic table has a caption, column headers, and four event rows in one `tbody`. Recreate alternating row colors, highlight events with `data-audience="family"`, and add a decorative star before and a decorative sparkle after a festival heading. Include an `adult` event and a `family evening` decoy; the exact selector must not treat the latter as an exact match.

**Examples and reasoning:** Show `tbody tr:nth-child(odd)` and `tbody tr:nth-child(even)` with the header outside the `tbody`; counting starts at 1 among siblings. Contrast `[data-audience="family"]` with `[data-audience~="family"]`. Demonstrate both pseudo-elements and explain that `content` produces decoration, not a real HTML node; essential event information stays in HTML.

**Acceptance:** Rows 1 and 3 share one fill, rows 2 and 4 another; exact family matches get the specified emphasis and decoys do not; both decorative marks appear without changing the HTML. The default table layout is supplied, so padding and `border-collapse` are not required yet. Use a compact reference such as 360 × 400.

**Check limitation:** A visual match cannot prove which selectors or pseudo-elements were used. Use read-only HTML, contrastive decoys and budgets to encourage the intended approach; inspect solutions during authoring. Treat any syntax-enforcement mechanism as a separate feasibility decision, not an existing scoring guarantee.

### 3. Selector Detective — quiz

Use a worked schedule example and include prediction questions for odd/even indexing, exact versus word attribute matching, and `::before` versus `::after` with `content`. Include one incorrect “important information belongs only in generated content” claim to diagnose. Explain every answer and allow retries.

### A1–A2. CSS Comments — quiz and builder

**A1. CSS Comments Check — quiz.** Show `/* Festival heading */` beside a rule and explain that comments are notes for people, not declarations. Ask learners to spot a valid multi-line CSS comment, predict what happens when a whole declaration is inside one, and repair an unclosed `*/`. Distinguish CSS comments from HTML's `<!-- ... -->`; do not use `//` as CSS comment syntax.

**A2. Festival Style Notes — builder.** Start with a correctly styled notice whose CSS contains one broken, unclosed comment hiding a background rule. Learners close the comment and add a short note explaining a non-obvious shared style. Acceptance: the background renders as specified and existing text remains readable; the CSS contains a valid, useful comment. Because comments do not themselves change pixels, inspect the source as well as the reference; visual scoring cannot prove the note exists. Stretch: temporarily comment out one declaration, predict the change, then restore it.

### B1–B2. Cascade, Specificity, Inheritance, and `!important` — quiz and builder

**Outcomes:** Predict which competing declaration wins in the shown context, recognize inherited text styles, and repair a conflict without automatically reaching for `!important`.

**B1. Cascade Detective — quiz.** Use a festival card with a `p` rule and a `.notice` rule. First compare two ordinary declarations of the same origin and importance: the class wins over the type selector; with equal specificity, the later rule wins. Separately show that `color` can inherit from a parent while `border` normally does not. Finally introduce `!important` with one normal and one important declaration: importance is considered before specificity in the cascade, not as “extra specificity.” Explain that origin, cascade layers, and other cascade rules also matter; keep the first examples explicitly limited to ordinary, unlayered author rules. Include a second example with two important declarations to show specificity and order can still matter. Teach that inline styles and other origins require more context, not a universal “always wins” slogan.

**B2. Repair the Festival Theme — builder.** A title and two event cards have conflicting supplied author rules, plus a parent text color. The learner removes a deliberately unnecessary `!important` and adjusts a selector or rule order so the featured card has the reference color and the other card keeps its shared style. Acceptance: both cards and inherited text match their intended appearance; the stylesheet has no unnecessary `!important`; HTML is unchanged. Check the source and explanation manually because the screenshot alone cannot distinguish equivalent cascade solutions. Hints: inspect matched rules → compare importance → compare specificity → check order and inheritance.

### C1–C2. Colors and Contrast — quiz and builder

**C1. Color and Contrast Check — quiz.** Start with named colors, then compare `#rrggbb` and `rgb()` as ways to express a color; include one `rgba()` or `rgb(... / ...)` alpha example against a specified background. Show the difference between text `color` and `background-color`. Ask learners to identify a low-contrast label and improve it, while explaining that color alone must not communicate meaning.

**C2. Festival Palette Studio — builder.** Supply a festival heading, two cards, and status text whose meaning is already written in HTML. Apply a provided background, foreground, and accent palette with explicit values. Introduce a reusable `--accent` and `var(--accent, fallback)` in a worked example before using it. Acceptance: supplied colors match the reference, text remains readable, and status remains understandable without color. Check contrast with a contrast tool using the applicable WCAG text thresholds; alpha colors must be evaluated against their actual background. No external resource is needed.

### D1–D2. Display and Normal Flow — quiz and builder

**D1. Display and Flow Check — quiz.** Compare a paragraph and inline link, then demonstrate `display: block`, `inline`, and `inline-block` with visible boundaries. Explain that normal-flow blocks generally start on a new line while inline content flows within a line; width and height behave differently for non-replaced inline elements. Ask learners to predict a line break and recognize that `display: none` removes a box from layout, unlike `visibility: hidden`, which keeps its layout space.

**D2. Festival Page Flow — builder.** A notice has a heading, descriptive text, and two links. Repair a deliberately incorrect display rule so the heading has its own line and links flow together without hiding content. Acceptance: all text and links remain visible and keyboard reachable; no positioning, Flexbox, or Grid is required. Review semantic HTML and focus as well as the reference image.

### 4–6. Box Model — runner, quiz, builder

**Shared outcomes:** Identify content, padding, border, and margin; distinguish inside from outside spacing; predict how changing each affects the visible box or separation.

**4. The Cushion Bridge — runner.** In a real-world tutorial, compare a label with `padding: 12px` and a separate `margin: 12px`. In the route, a solid bridge is too narrow and the next platform is separated by an unnecessary gap. Learners add padding to the bridge and adjust the gap using margin, with the dimensions and relevant rules visible in the starter. One worked platform demonstrates the target. Starter must fail for those reasons; reference must collect the required gems and reach the portal. Before implementation, measure how the actual flex-row tile geometry, collision and border-box sizing interact; if one change masks the other, split the lesson into two short runner challenges rather than claiming both were taught.

**5. Space Detective — quiz.** Show a labeled card and ask where a background extends, which property creates breathing room inside a border, and which increases space between two non-collapsing boxes. Include a small width calculation only after explaining `box-sizing` and showing the sizing rule used. Explain that margin is not painted with the element's background.

**6. Festival Cards: Space to Breathe — builder.** Start with two stacked festival cards and a page heading. Add specified inner padding, borders, and outside separation to match the reference. Provide fixed HTML and baseline styles; use the builder's Box model inspector to compare inside/outside space. Acceptance: content clears each border, cards have the specified separation, and the heading stays intact. A stretch task adjusts individual sides after introducing shorthand order. Use two references, e.g. 360 × 500 and 640 × 500, with visible changes in each.

**Box-sizing prerequisite:** The builder environment already sets `border-box` by default, so say so explicitly. Teach and compare `content-box` and `border-box` in a controlled worked example; do not imply that builder sizing uses browser defaults.

### 7–8. Collapsing Margins — runner and quiz

**7. The Collapsing Gap — runner.** Explain with two normal-flow block siblings: a `20px` bottom margin followed by a `30px` top margin gives **30px**, not 50px, between their borders. In a separate comparison, padding or a border prevents a relevant parent/child collapse; do not claim padding stops adjacent siblings' margins collapsing. Introduce negative margins only as an optional extension, not as “the larger always wins.”

**Mission:** Place two visible normal-flow blocks inside a suitable route container. A gap must become 40px to put a platform at the marked height: leave the first margin at 20px and change the second from 30px to 40px. Ask learners to predict the old and new gaps before running. Show a measuring cue and a safe comparison. The learner changes only the relevant margin; the reference must produce the measured 40px gap and a successful autonomous run.

**Feasibility gate:** The game normally makes `main.level` a flex row, and flex-item margins do **not** collapse. The collapsing siblings must therefore be in an ordinary block formatting context nested inside the route, not direct flex items. Prototype the nested geometry, collision detection, and route before committing to this exact obstacle. If normal-flow collapse cannot cause a measurable route outcome in the existing engine, mark this runner blocked and resolve the design or explicitly approve a separate engine change; do not substitute a flex gap and call it margin collapse.

**8. Margin Mystery — quiz.** Ask for the 20px/30px positive-sibling result, identify which margin to adjust for a 40px gap, and distinguish normal-flow siblings from flex items. Feedback explains the conditions and notes that negative margins follow a different rule.

### I1–I2. Shadows and Outlines — quiz and builder

**Outcomes:** Predict the appearance of a shadow, distinguish borders from outlines, and use an obvious keyboard-focus indicator without changing layout.

**I1. Shadows and Outlines Check — quiz.** Begin with two identical festival cards, one with `box-shadow: 0 4px 8px #00000055`. Ask learners to predict which way the shadow moves and what happens when blur increases; explain horizontal offset, vertical offset, blur, color, and optional spread and `inset` in short steps. Compare a subtle `text-shadow` on a heading with `box-shadow` on its card, keeping the text readable. Then show a button with a border and `outline: 3px solid` plus `outline-offset: 2px`: the outline is drawn outside the border and does not take up layout space, unlike the border. Let learners change one value at a time and predict before checking. Demonstrate `:focus-visible` with keyboard Tab and explain that an outline can overlap nearby content or be clipped. Quiz questions cover shadow direction, blur, box versus text shadow, and border versus outline.

**I2. Festival Card Spotlight — builder.** Start with two festival cards and a real link in each; card colors and borders are supplied. Add a specified, gentle box shadow, a restrained text shadow on the festival heading, and a contrasting `:focus-visible` outline with offset on the links. Acceptance: cards and title match the supplied reference; the shadows do not hide text; both links show a clearly visible focus indicator when tabbed to, without moving surrounding content. Allow enough space around links so the outline is not clipped. Use at least one default-state reference; verify keyboard focus and outline contrast manually because a static image score cannot prove the focus behavior. Never remove the browser's focus indicator without an equally visible replacement. Optional stretch: compare an inset shadow with an outer shadow without changing the required result.

### R1–R2. Rounded Corners — quiz and builder

**R1. Rounded Corners Check — quiz.** Compare a square card with `border-radius: 12px`, then change one corner with `border-top-left-radius`. Ask learners to predict which corners change and explain that radius rounds the border/background, not the content's layout box. Show a circular decorative badge with equal width and height and `border-radius: 50%`, contrasting it with a rounded rectangle.

**R2. Festival Rounded Cards — builder.** Give the supplied event cards and action buttons the reference corner radii without changing their size, text, or focus indicators. Acceptance: matching corners and backgrounds at two viewport sizes; readable text and unclipped focus outlines. Optional stretch: round one corner differently after the quiz introduces the individual property. Check rendering and keyboard focus separately.

### 9–12. Width, Height, and Positioning — two runners, quiz, builder

**9. Resize the Route — runner.** A bridge is too short and a step is too tall. Change a named bridge's `width` and a step's `height`, one at a time, to the measured values demonstrated in the tutorial. Explain that the box-sizing mode affects what the declared dimensions include; avoid clipping or overflow surprises. Start fails; reference reaches the portal and collects its gems. Restrictions and dimensions must be tested so moving or recoloring unrelated blocks cannot stand in for the intended repair.

**10. Pin the Badge — runner.** A web example first compares normal `static`, `position: relative` on a container, and `position: absolute` on a child. Absolute positioning removes that child from normal flow; `top` or `bottom` measures from its containing block, normally the nearest positioned ancestor. Relative positioning retains its normal-flow space even if visually offset. In the route, a positioned marker/platform must be lifted into a defined safe location within a clearly outlined parent using `bottom`; a follow-up example contrasts `top`. Validate that the runner actually collides with the resulting visual geometry.

**11. Size and Position Check — quiz.** Include a measured border-box example, predict which ancestor anchors an absolute child, contrast `top` with `bottom`, and identify whether a relative offset leaves the original space in flow. Show the code and containing-block dimensions needed to answer.

**12. Festival Poster Badge — builder.** A poster contains an event title, picture placeholder, and an “Art Day” badge already present in HTML. Size the poster with a reasonable maximum width and position the badge inside the poster using a relative parent, absolute child, and specified top/right or bottom/right offsets. Acceptance: badge stays attached to the poster at both 360 × 500 and 640 × 500, does not cover the title, and remains readable. Use a normal-flow fallback or sufficiently reserved space for long text; do not suggest absolute positioning for the main page layout.

### E1–E2. Units and Flexible Sizing — quiz and builder

**E1. CSS Units Check — quiz.** Compare `px` with `%` relative to the relevant containing size, `rem` relative to the root font size, and `em` relative to the relevant font size. Show the specific property and reference value in every calculation: for example, a 200px-wide parent and `width: 50%` gives 100px; a 16px root font and `font-size: 1.5rem` gives 24px. Show that `em` can compound in nested text and that percentages depend on the property, not always the viewport. Ask which unit better adapts to a changed root font size.

**E2. Flexible Festival Panel — builder.** A panel is wider than a narrow screen. Replace the rigid width with a taught percentage width plus `max-width`, and use a `rem` size for the heading. Acceptance: the panel fits both 360px and 800px viewports, stops growing at the stated maximum, and text remains visible when the root font size is increased. Provide the parent dimensions and `box-sizing` mode; check the actual browser result at both sizes.

### J1–J2. Buttons — quiz and builder

**J1. Button States Check — quiz.** Show an actual `<button type="button">` for an action and an `<a href="...">` for navigation; CSS can make either look button-like, but does not make their behavior interchangeable. Compare default, `:hover`, `:focus-visible`, `:active`, and `:disabled` styles. Ask learners which state keyboard users need to see and why color alone is not enough to convey a disabled state. Explain that the HTML `disabled` attribute, not a gray color, disables a button.

**J2. Festival Action Buttons — builder.** Style supplied “See events” link, enabled action button, and disabled button with padding, borders, and clear states. Acceptance: each matches the reference in its default state; link and enabled button are keyboard reachable with visible focus; the disabled control is genuinely disabled and its label remains readable. Check hover, focus and disabled behavior manually. Optional stretch: adjust corner radius after showing its effect.

### 13–16. Lists and Tables — quiz and builder for each

**13. List Style Check — quiz.** Introduce `ul`, `ol`, and `li` as existing semantic HTML, then compare `list-style-type`, `list-style-position`, and `list-style: none`. Ask which marker changes and whether removing a marker removes the list's meaning. Preserve visible focus and link affordances in examples.

**14. Festival Navigation List — builder.** Style an existing list of festival links as a clear vertical menu: remove default bullets, add spacing and a distinct link treatment, and provide keyboard-visible focus. Keep it vertical until Flexbox is taught. Acceptance: all links remain keyboard reachable, focus is visible, the list remains semantic, and menu items match the reference. Static screenshot scoring alone cannot validate focus: include a manual keyboard check in authoring and learner instructions.

**15. Table Style Check — quiz.** On the existing striped schedule, introduce `border-collapse: collapse`, cell padding, borders, and text alignment. Ask learners to predict the result of collapsed versus separate borders and identify row-striping scope. Explain that `border-collapse` is unrelated to collapsing margins.

**16. Festival Timetable — builder.** Start with a captioned table containing column headers and event data. Style borders, padding, alignment, and alternating `tbody` rows. Acceptance: headers are distinct, rows are readable, and the table remains usable in a narrow viewport using an explicitly introduced horizontally scrollable wrapper if needed. Include keyboard-accessible scrolling in the browser check. References: e.g. 360 × 500 and 640 × 500.

### 17–18. Fonts — quiz and builder

**17. Font and Text Check — quiz.** Teach a font stack with a fallback, `font-size`, `font-weight`, `line-height`, and text alignment. Compare `px` and `rem` in a concrete example after defining the root font size; introduce `em` only if its reference size is shown. Ask which declaration improves crowded lines and why a fallback matters. Never rely on color alone for hierarchy.

**18. Festival Type Studio — builder.** Style a title, section heading, descriptive paragraph, and event metadata with a supplied, locally available font stack. Match a readable hierarchy, line height, and sensible line length. Acceptance: all text remains visible at both viewports and at increased browser zoom; body text remains comfortable to read. Provide fallback fonts; avoid network-dependent assets.

### S1–S2. Custom Fonts — quiz and builder

**S1. Custom Fonts Check — quiz.** Introduce `@font-face` with a provided, locally hosted WOFF2 file, a family name, and a `src: url(...)` declaration. Then use that family in a `font-family` stack with a generic fallback. Ask learners to identify where a font is declared versus used, predict what happens if its file cannot load, and choose a readable fallback. Explain that each weight or style needs an appropriate available face; do not pretend a regular file provides a separate bold file.

**S2. Festival Font Studio — builder.** Supply the festival heading, body text, and a licensed local font file with its license and path; use the existing self-hosted Liberation Mono assets or another explicitly approved local font. Learners declare the face and apply it to the heading, retaining a sensible fallback and readable body text. Acceptance: the heading uses the supplied face when loaded, stays legible at narrow width and zoom, and remains readable when the font is unavailable. Wait for fonts before capturing references, verify loading and fallback in the browser, and do not require a third-party font service.

### T1–T2. Text Effects — quiz and builder

**T1. Text Effects Check — quiz.** Compare `text-decoration`, `text-transform`, `letter-spacing`, and the `text-shadow` taught in I1, then show a long event name wrapping with `overflow-wrap: anywhere`. Ask learners which change affects presentation rather than the underlying text and which prevents a long word from overflowing. Explain that `text-overflow: ellipsis` needs a constrained box, hidden overflow, and appropriate no-wrap behavior; it can hide information and is unsuitable when the full text must remain visible.

**T2. Festival Text Polish — builder.** Style a supplied heading and link with restrained text decoration and spacing, then repair a long event title that overflows a card. Acceptance: text matches the reference, the link is still identifiable without color alone, and the full title wraps without clipping at narrow and wide sizes. Check keyboard focus, zoom, and longer content manually. Optional stretch: compare a subtle text shadow with no shadow and keep the more readable result.

### 19–20. Images — quiz and builder

**19. Image Fit Check — quiz.** Compare an image's natural aspect ratio with a fixed-sized frame. Predict the difference between `object-fit: contain` and `cover`: contain may leave space; cover fills the frame but may crop. Show how `object-position: center` versus `object-position: left center` shifts which part of a cropped image remains visible, using a picture wider than its frame. Show `max-width: 100%` with `height: auto` before fixed-frame cropping. Explain that `alt` text belongs to HTML and should describe meaningful content.

**20. Festival Gallery Cards — builder.** Use provided local images and meaningful alt text. Fit event artwork into consistent frames using an explicitly sized frame and `object-fit`, without stretching; adjust `object-position` so the pictured subject remains visible. Acceptance: no horizontal overflow at either viewport; images retain proportions; the intended crop, subject, and title remain visible. Review crop and alt text manually as well as against references.

### K1–K2. Backgrounds — quiz and builder

**K1. Background Studio Check — quiz.** Using a small local image and a known-sized banner, compare `background-color`, `background-image: url(...)`, `background-repeat`, `background-position`, and `background-size: cover` versus `contain`. Ask learners to predict tiling, cropping, and the fallback if the image cannot load. Contrast a decorative CSS background with a meaningful `<img>` and its alternative text. Introduce a simple `linear-gradient()` as a background image, then ask what it changes and why readable text still needs sufficient contrast.

**K2. Festival Banner Background — builder.** Style a supplied banner with a local decorative background image, no repetition, an instructed size and position, and a contrasting fallback background color. Acceptance: the reference crop matches at narrow and wide sizes, the heading remains readable, and the text and fallback remain usable with the image unavailable. Optional stretch: add a subtle gradient layer only after the example explains layer order. Check actual contrast against the whole image and fallback.

### U1–U2. Gradients — quiz and builder

**U1. Gradient Check — quiz.** Show `linear-gradient(to right, #123456, #ffffff)` as a background image; ask which side starts with the dark color and what happens if the direction changes. Introduce color stops with a two-stop example and compare a `radial-gradient()` spreading from the center. Let learners change one direction or stop and predict before viewing. Explain that gradients are images, so a separate `background-color` can provide a fallback, and check contrast across the full text area.

**U2. Festival Gradient Banner — builder.** Replace a plain festival banner background with a specified two-color linear gradient and preserve a solid fallback color. Acceptance: gradient direction and colors match references at narrow and wide widths; text remains readable across the banner and if the gradient is unavailable. Optional stretch: experiment with a radial gradient on a decorative panel, then restore the required banner. Verify actual contrast, not just pixel similarity.

### F1–F2. Image Sprites — quiz and builder

**F1. Sprite Sheet Check — quiz.** Show one local 96 × 32px image containing three 32 × 32px icons in a row. A 32 × 32px decorative box with `background-image`, `background-repeat: no-repeat`, and `background-position: -32px 0` shows the middle icon when the image is not scaled. Let learners change the horizontal offset, predict the visible icon, and explain why a negative offset moves the sheet left behind the box. Teach `url()` here as a CSS function for referencing the supplied asset; explicitly give image and box sizes so positions are unambiguous.

**F2. Festival Icon Sprite — builder.** Use the provided sprite sheet to decorate three labeled event categories with distinct icons and the supplied offsets. Acceptance: the correct crop appears beside each category at both reference sizes; text labels carry the meaning even if the image is unavailable. Use CSS backgrounds only for decoration; meaningful standalone images need appropriate HTML alternatives. Check the image-unavailable state manually and do not require CSS sprites where an accessible HTML image is a better fit.

### L1–L2. Image Filters and Effects — quiz and builder

**L1. Image Filters Check — quiz.** Compare the same festival image with `filter: blur(2px)`, `grayscale(100%)`, and `brightness(120%)`. Let learners predict and observe each effect, then explain that `filter` affects the rendered element, not its source file. Show that multiple filter functions apply in order. Quiz the visible differences and the accessibility risk of blurring meaningful text; introduce `contrast()` as a separate example.

**L2. Festival Image Effects — builder.** Apply a specified mild grayscale or brightness filter to a decorative festival image while keeping surrounding text and controls unfiltered. Acceptance: image treatment matches the reference, text remains readable, and the image's meaningful HTML alternative is unchanged. Check rendering and contrast in a real browser: the builder screenshot library may not faithfully capture every CSS filter. Optional stretch: compare filter order, then restore the required treatment.

### M1–M2. Image Masking — quiz and builder

**M1. Image Masks Check — quiz.** Use an accessible local image and a simple `mask-image: linear-gradient(...)` to show that a mask controls which parts of an element are visible; transparent areas hide and opaque areas reveal in this alpha-mask example. Ask learners to predict which edge fades, and contrast a mask with a filter and an ordinary background. Explain that masks are visual decoration, not a way to remove sensitive content or provide meaningful alternative text.

**M2. Festival Image Mask — builder.** Give a decorative festival illustration a gentle edge fade using a provided mask gradient while keeping text and controls outside the masked element. Acceptance: the intended fade appears at both reference sizes; meaningful content and HTML alternatives remain available; the image stays usable without mask support. Verify browser compatibility and the builder's mask rendering before relying on image scoring. If capture is unsupported, the level is blocked pending a suitable assessment method rather than awarding a misleading visual score.

### 21–23. Flexbox — runner, quiz, builder

**21. The Flex Alignment Route — runner.** Teach parent versus child and the main/cross axes with a small row of festival buttons. Compare `justify-content`, `align-items`, and `gap`; show how the axis changes with `flex-direction`. In a designated nested flex container, align a small set of platform items so a gap closes or a step reaches the marked location. A visibly working comparison sits nearby. Prototype against actual collision geometry before committing to the route; do not let an unrelated width or positioning edit bypass the skill.

**22. Flexbox Check — quiz.** Ask learners to predict the main axis for row versus column, distinguish main-axis distribution from cross-axis alignment, explain `gap`, and choose `flex-wrap: wrap` when items need to move to a new line. Provide actual container dimensions for geometry questions.

**23. Festival Flex Layout — builder.** Arrange the existing navigation and a featured-event card using Flexbox. At the narrow reference, items wrap rather than overlap; at the wider reference, the navigation forms a row. Acceptance: semantic reading order and keyboard order remain logical, content stays visible, and the layout matches both references. Teach `gap` here rather than relying on carefully tuned margins.

### N1–N2. Pagination — quiz and builder

**N1. Pagination Check — quiz.** Show a `<nav aria-label="Gallery pages">` containing real page links. Compare an ordinary link with the current page identified by `aria-current="page"`; teach CSS selectors for these supplied attributes before use. Ask which element should be a link, how keyboard users find focus, and why changing a color does not navigate by itself.

**N2. Festival Gallery Pagination — builder.** Style a provided sequence of numbered page links with a visible current page and focus indicator; use Flexbox and wrap when needed. Acceptance: links remain in logical order and keyboard reachable; current page is identifiable without color alone; no clipping occurs at narrow width. Static fixtures may use safe local destinations; visually styling pagination does not implement loading or changing gallery pages. Check keyboard behavior and accessible labels manually.

### 24–25. Grid — quiz and builder

**24. Grid Layout Check — quiz.** Introduce `display: grid`, columns, rows, `gap`, `repeat()`, and `fr` with a concrete fixed-width example. Contrast one-dimensional Flexbox with Grid's rows and columns; both can wrap or align items, so avoid presenting the distinction as an absolute rule. If using `minmax()` or `auto-fit`, teach them first with a separate prediction.

**25. Festival Grid Gallery — builder.** Arrange supplied gallery cards in a two-column grid at the wide reference and a one-column grid at the narrow reference. Provide and explain the breakpoint if needed, or defer it to level 27; do not require untaught media-query syntax. Acceptance: every card is visible in source order, the grid gap matches the reference, and neither viewport overflows. A stretch task spans a featured card after explicitly teaching grid placement.

### O1–O2. Multiple Text Columns — quiz and builder

**O1. Multiple Columns Check — quiz.** Compare a festival article using `column-count`, `column-gap`, and `column-rule` with a Grid of independent cards. Explain that multicolumn layout flows content through columns rather than placing each card into a named grid cell. Ask learners to predict the effect of changing count and gap; introduce `column-width` as a preferred width that lets the browser choose the count.

**O2. Festival Newsletter Columns — builder.** Style a supplied article with two readable columns and a subtle rule at the wide reference, and a single column at the narrow reference. Provide and explain the media query if it has not already been introduced in level 25. Acceptance: text remains in reading order, no paragraph is lost or overlaps, and the article remains legible at both widths and zoom. Treat splitting and balancing as browser behavior to inspect, not as fixed pixel positions for every line.

### 26–27. Responsive Design — quiz and builder

**26. Screen Size Check — quiz.** Show the viewport meta tag in the provided HTML, fluid image sizing, a `max-width`, and a simple mobile-first media query. Ask which rule applies at stated viewport widths and why a breakpoint should follow content needs rather than a specific device model. Explain that a media query changes styles when its condition matches.

**27. Festival Across Screens — builder.** Supply the festival page snapshot with navigation, schedule, cards, and images. Learners repair a narrow-screen overflow and adjust layout at a clearly taught breakpoint. Acceptance: at 360 × 640 and 800 × 640 the layout is usable, no page-level horizontal overflow occurs, the table wrapper remains operable, images fit, and text remains readable. Also manually check longer text and browser zoom. This milestone reinforces earlier layout choices rather than rebuilding the page from scratch.

### G1–G2. CSS Functions and Math — quiz and builder

**G1. CSS Functions and Math Check — quiz.** Explain a function as a CSS value that takes inputs, using familiar `rgb()`, `url()`, `var()`, and Grid's `repeat()` before introducing calculations. Compare:

- `calc(100% - 32px)`: subtract 32px from the relevant percentage reference; spaces around `+` and `-` are required.
- `min(100%, 600px)`: choose the smaller of the two resolved values.
- `max(16px, 2rem)`: choose the larger after resolving units.
- `clamp(16px, 2vw, 24px)`: prefer the middle value while keeping the result within the bounds.

Give each question explicit viewport, parent, and root sizes. Introduce `vw` as 1% of viewport width before using it. For example, with a 400px-wide parent, `width: calc(100% - 32px)` is 368px; at an 800px viewport, `2vw` is 16px, so the `clamp()` example is 16px. Ask learners to predict before revealing the answer, and explain compatible units and why subtraction syntax needs spaces. Do not imply that mathematical functions can combine arbitrary incompatible values.

**G2. Festival Fluid Sizing — builder.** Starting with a narrow and wide festival panel, use `width: min(100%, 600px)` within a padded parent and a taught `clamp()` text size to keep the panel and heading comfortable. Acceptance: the panel fits a 360px viewport, does not exceed 600px on a wider viewport, and the heading stays between the specified limits. Check intermediate viewport sizes and enlarged text as well as references; the screenshot score does not prove which function was used.

### H1–H2. Accessibility — quiz and builder

**H1. Accessibility Detective — quiz.** Present a short festival component and ask learners to find a missing visible keyboard focus style, low-contrast text, an image missing an appropriate text alternative, and an instruction that depends only on color. Review semantic headings and links, usable zoom, and reduced motion; provide a minimal motion example here before assessing it, then deepen it in level 28. Explain that CSS supports accessibility but cannot replace correct HTML or make every inaccessible interaction accessible on its own.

**H2. Festival Access Check — builder.** Start with supplied semantic HTML containing labels and alt text, but CSS that hides focus and creates insufficient contrast. Repair the CSS; keep status text as well as color, and preserve a visible focus outline. Acceptance: links are usable with Tab and have clearly visible focus; text/background contrast meets applicable WCAG thresholds; the page reflows without lost content at 200% zoom and narrow widths. If the HTML is read-only, provide correct alternatives and labels from the start; use separate manual review for semantics and image alternatives. Provide a stretch reduced-motion check after the H1 example. Validate keyboard, contrast, and zoom manually: a static builder score cannot certify accessibility.

### V1–V2. 2D Transforms — quiz and builder

**V1. 2D Transform Check — quiz.** On a decorative festival ticket, experiment separately with `translate()`, `rotate()`, and `scale()`, then introduce `transform-origin`. Ask learners to predict movement, direction, or size before observing; show that transform functions compose in order and compare two explicit sequences. Explain that transforms change rendering without changing the element's normal-flow position, so a moved decoration can overlap other content. Static transforms are not animations.

**V2. Festival 2D Decoration — builder.** Apply a specified small rotation and translation to a decorative ticket beside a festival card. Acceptance: the ticket matches the reference at two viewports, does not overlap important text or focus indicators, and remains decorative; the content stays in normal reading order. Manually check overflow and zoom. Optional stretch: compare transform order and explain the visual difference.

### W1–W2. 3D Transforms — quiz and builder

**W1. 3D Transform Check — quiz.** Compare `rotateY()` with a 2D rotation on a decorative panel, then introduce the parent `perspective` property and `transform-style: preserve-3d` in a small nested example. Show what `backface-visibility: hidden` does when the back faces the viewer, and ask learners to predict the visible face at a stated rotation. Use clear diagrams and keep the example's essential text outside transformed faces.

**W2. Festival 3D Decoration — builder.** Style a supplied, non-interactive decorative festival tile with parent perspective and a small static `rotateY()`; keep the event name and controls as ordinary HTML outside the decoration. Acceptance: the tile shows the intended depth at both viewports, the essential content remains readable and keyboard accessible, and the design remains understandable without 3D support. Verify browser and builder screenshot fidelity before scoring; if 3D capture is inaccurate, block automatic visual assessment pending a suitable method. An animated flip is an optional stretch only after levels 28–29 teach motion, and must respect reduced-motion preferences.

### P1–P2. Tooltips — quiz and builder

**P1. Tooltip Check — quiz.** Revisit relative and absolute positioning with a small festival help button and a short supplemental description. Show how a description associated with the trigger using `aria-describedby` can appear on both hover and keyboard focus; explain that `:focus-within` and `:hover` match different interactions. Ask learners to spot hover-only information and identify why a tooltip must not contain interactive controls or be the only source of essential information. Describe touch access and dismissal rather than implying hover works everywhere.

**P2. Festival Help Tooltip — builder.** Style a provided help control and its associated description beside a festival schedule. Acceptance: the description is positioned without covering the trigger or clipping at narrow widths; keyboard and pointer users can reveal it; it stays available while hovered and can be dismissed with Escape without moving focus; the same information is available to touch users. Provide and explain any minimal non-CSS behavior needed for dismissal and touch access. Prototype the fixture in the existing player and builder before implementation: if those interactions cannot be supported, block the level or obtain approval for an appropriate implementation rather than presenting a hover-only tooltip as accessible. Static screenshot scoring alone cannot validate interaction.

### Q1–Q2. Modal Dialogs — quiz and builder

**Q1. Modal Dialog Check — quiz.** Contrast a styled-looking overlay with a real modal. Introduce the native `<dialog>` element and an accessible name, then explain that calling `showModal()` opens it modally, `::backdrop` styles the background, and JavaScript or another supported interaction is needed to open and close it. Ask learners which parts are CSS presentation and which are behavior. Cover focus moving into the dialog, Escape to close, and returning focus to the opener; do not claim CSS alone provides modal behavior.

**Q2. Festival Dialog Styling — builder.** Starting from a supplied festival event-details dialog, style the panel, backdrop, heading, and visible close button without changing the dialog's accessible name or content. Acceptance: the open dialog fits narrow and wide screens, keeps text legible, and has a visible keyboard focus indicator. For a functional fixture, additionally verify opening, focus staying within the modal, Escape and close-button dismissal, and focus returning to the opener. The builder's current HTML/CSS capture contract does not establish a JavaScript fixture or interaction-state support: prototype it before promising a playable modal. If unavailable, treat the builder as a visual-only design exercise and block claims of functional assessment until a supported interactive fixture is approved.

### 28–29. Animation — quiz and builder

**28. Motion and Safety Check — quiz.** Introduce `transition-property`, duration, timing, and delay with a short button-state transition; compare it with `@keyframes` stages, `animation-name`, duration, and iteration count. Ask learners to predict when a transition begins versus when a keyframe animation runs, and what happens if a duration is zero. Explain `prefers-reduced-motion` and show how to remove or reduce nonessential movement; never make animation necessary to understand or use the page. Keyboard focus receives a visible treatment independent of hover.

**29. Festival Opening Night — builder.** Add a subtle transition to a button's hover and keyboard-focus states, plus a small decorative keyframe effect on a supplied festival accent. Provide a `prefers-reduced-motion: reduce` example before the task. Acceptance: default and focus states remain legible; the transition and keyframes behave as intended; reduced-motion mode disables or substantially reduces nonessential motion; all content remains usable without it. An optional stretch changes timing without changing essential content. A static reference image cannot prove animation or media preferences, so authoring requires a live browser check in both normal and reduced-motion modes. Celebrate the completed festival page.

## 5. Coverage and further additions

The explicitly requested topics are part of the campaign map, not optional extras. [The existing tutorial coverage checklist](todo.md) tracks many more properties; a checkbox there is not evidence that the campaign already teaches them.

| Requested topic | Planned teaching and assessment |
|---|---|
| CSS comments | A1–A2; revisit comments in later starter CSS. |
| Cascade, specificity, inheritance, `!important` | B1–B2, with a conflict repair and explained quiz. |
| Colors | C1–C2, with readable contrast and a reusable palette. |
| Shadows and outlines | I1–I2, including box and text shadows, outline versus border, and keyboard focus. |
| Rounded corners | R1–R2, including individual corners and circular badges. |
| Custom fonts and text effects | S1–S2 and T1–T2, with local fonts, fallbacks, readable text, and wrapping. |
| Gradients | U1–U2, with linear and radial examples and contrast checks. |
| 2D and 3D transforms | V1–V2 and W1–W2, with layout, readability, and rendering checks. |
| Units | E1–E2, then fonts, layouts, and responsive examples. |
| CSS functions and math | `url()` in K1 and F1; `var()` in C1–C2; `repeat()` in 24; `calc()`, `min()`, `max()`, and `clamp()` in G1–G2. |
| Backgrounds | K1–K2, including image, color, repeat, position, size, and a gradient example. |
| Image fit and position | 19–20, with `object-fit` and `object-position` predictions and a gallery milestone. |
| Image sprites | F1–F2, with a local sheet and accessible text labels. |
| Filters, effects, and masking | L1–L2 and M1–M2; check rendering support and usable fallbacks. |
| Buttons and pagination | J1–J2 and N1–N2, with semantic controls and keyboard focus. |
| Multiple columns | O1–O2, contrasting flowing article columns with Grid. |
| Tooltips and modals | P1–P2 and Q1–Q2, with accessibility checks and explicit fixture feasibility gates. |
| Transitions, animations, and keyframes | 28–29, with reduced-motion behavior and live checks. |
| Layouts | D1–D2 normal flow; 9–12 sizing and positioning; 21–23 Flexbox; 24–25 Grid; 26–27 responsive layout. |
| Responsiveness and mobile | 26–27, with mobile-first media queries, content-driven breakpoints, reflow, and narrow/wide checks; G1–G2 reinforce fluid sizing. |
| Accessibility | Taught throughout; H1–H2 provide a focused quiz and repair milestone, with reduced-motion work revisited in 28–29. |

Further recommendations, beyond the requested scope:

| Priority | Topic | Proposed placement and check |
|---|---|---|
| Essential | **Overflow and resilient content** | Teach visible, hidden, and auto with long text and the timetable wrapper in levels 9 and 16. Check that clipping does not hide essential information. |
| Recommended | **Forms and input states** | Add an accessible festival registration form quiz and builder after responsive design. Teach labels, control sizing, focus, and disabled states; do not teach CSS as a substitute for form validation. |
| Recommended | **Debugging and developer tools** | Throughout, model inspecting matched rules, computed dimensions, and small changes. End with a mixed debugging challenge that revisits earlier ideas. |
| Later / optional | **Sticky/fixed positioning, stacking, and `z-index`** | Follow basic positioning and scrolling; demonstrate stacking with a contained badge/header rather than a property catalog. |
| Later / optional | **Advanced gradients and variables in more depth** | Extend the visual-design milestones after core layout is secure. |
| Later / optional | **Float, advanced 3D effects, advanced filters and masks, counters, advanced selectors, and advanced Grid** | Offer as exploration or reference, not prerequisites for a beginner's first complete site. |

Keep the cascade and normal-flow levels in their specified positions rather than treating them as prior knowledge.

## 6. Technical and assessment constraints

- **Current builder scoring is visual.** References and masks cover changed pixels; a weighted visual/budget score does not prove a specific selector, generated content, semantic structure, keyboard behavior, or animation. Include decoys, explicit manual checks, and author review. Do not promise automatic syntax or accessibility validation unless separately designed and implemented.
- **Builder environment differs from browser defaults.** It supplies `box-sizing: border-box` and a `flow-root` body; explain these when they affect an exercise. Confirm screenshots, masks, fonts, image assets, and changed pixels at every configured viewport.
- **Runner is real browser layout plus game rules.** Check actual `system.css`, tile markup, collision behavior, and game-object rules. Prototype each proposed interaction before promising it is playable; in particular, verify collapse inside a normal-flow nested context and absolute-positioned collision geometry.
- **Scoring and restrictions:** Confirm a correct starter fails and an intended solution reaches the portal, collects required gems, and meets the whole-source budget. Test plausible shortcuts and legitimate alternatives. Restrict only what is needed and explain game-specific restrictions separately from CSS rules.
- **Decks:** Tutorial examples show real web components and prediction/answer feedback; Objective decks show the actual mission and hints in order: where to look → what differs → what to try → how to verify → how to simplify. Keep slides readable at the game's 640 × 640 logical size and narrow previews.
- **Quiz and builder references:** Questions should have unambiguous context, correct explained answers, and worked examples. Builder screenshots cannot validate dynamic states; test focus, scroll, animation, and reduced motion in a live browser.
- **Publishing:** Create actual localized content and register new levels only after a design is approved. Use the existing schemas, metadata, source conventions, and stable IDs described in [the Gem Runner specification](games/gem-runner.md).

## 7. Definition of done for implementation

For each topic:

1. All prerequisites are explicitly taught before use; each objective is practiced and assessed.
2. The quiz gives clear feedback and a retry path; the project application has a complete independent starting snapshot and an accessible reference.
3. Every runner starter fails for the taught reason; the intended solution passes in the real game and shortcuts have been checked.
4. Every builder reference is reproducible at every configured viewport; visual scoring limitations and manual checks are documented.
5. The Tutorial and Objective agree with the starter, solution, controls, restrictions, and budget; examples show HTML, CSS, and results.
6. A learner using only prior course material can explain and solve the challenge without hidden knowledge.
7. Check keyboard focus, narrow and wide layouts, zoom, contrast, overflow, and reduced motion where relevant. Register and localize the level only after these checks pass.
