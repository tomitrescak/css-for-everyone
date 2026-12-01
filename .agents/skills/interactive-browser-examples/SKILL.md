---
name: interactive-browser-examples
description: Create or revise self-contained interactive HTML, CSS, and JavaScript teaching examples that run directly in a browser. Use for course demos, playgrounds, and exercises; do not use for full application architecture.
---

# Interactive Browser Examples

Build examples with three readable runtime files—`index.html`, `styles.css`, and `script.js`—that learners can keep in one folder and open directly in a modern browser, without installing packages, starting a server, or accessing a network. Accompany every exercise containing learner activity with relevant browser tests in a separate `.test.ts` file.

## Use the reference implementation

Before creating the first example in a task, read and run the [custom property playground](references/custom-property-playground/index.html), including its adjacent `styles.css` and `script.js`. Treat it as a structural reference, not a design that every example must copy. It demonstrates correct file linking, accessible controls, immediate visual feedback, reset behavior, and visible state output.

## Keep each example self-contained

Every example directory must contain exactly these three core files:

- `index.html` with complete document metadata, semantic markup, brief on-page instructions, a stylesheet link to `styles.css`, and a deferred script reference to `script.js`.
- `styles.css` with all presentation and state styling.
- `script.js` with the minimal behavior required for the interaction.

Keep any additional local assets inside the same example directory. Prefer inline SVG, CSS-generated decoration, or data URLs when that keeps the example clearer. Do not use inline `<style>` or inline event handlers, and do not place teaching behavior in an inline `<script>`.

Do not use CDNs, remote fonts, APIs, package imports, build tools, or files from another lesson in the runtime files. The example is self-contained at the directory level: copying its folder must preserve everything needed to run it. Test files use the testing environment's imports below and must not be loaded by `index.html`.

## Integrate examples into lesson text

Keep the implementation in its external example directory, but reference `index.html` at the exact position where the course renderer should embed it. Lesson prose must address the example as part of the current reading flow: “In the example below…”, “Try the playground below…”, or equivalent. Do not instruct learners to open the example, browse to its directory, or switch away from the lesson.

The relative link remains a fallback and an embed source, not the primary learner journey. Put any prediction prompt before the embedded reference and the corresponding observation or explanation immediately after it.

## Make interaction instructional

Connect each control to the CSS concept being taught and update the result immediately. Expose the relevant state on the page so learners can relate an input to the resulting CSS value or class. Prefer native controls and CSS states; use the least JavaScript that makes the relationship observable.

Do not count passive animation, hover-only decoration, or a button with no conceptual effect as interactivity. The learner should be able to make at least one meaningful change, predict its effect, and restore the starting state.

Keep the teaching mechanism visible in readable source. Avoid abstractions, generated markup, or helpers that obscure the HTML/CSS/JavaScript relationship.

## Preserve browser and accessibility behavior

- Use labels for controls, buttons for actions, and live regions only for changes that merit announcement.
- Support keyboard operation and visible focus without recreating native control behavior.
- Keep the example usable at narrow widths and browser zoom.
- Respect reduced-motion preferences when motion is present.
- Avoid unsafe dynamic HTML; prefer `textContent`, DOM properties, and validated values.

## Test learner activities

If an exercise contains user activity (operating controls, editing CSS, repairing code, or completing a project), it must have relevant browser tests. Always use the `.test.ts` suffix, normally `index.test.ts` beside `index.html`. Include tests with starter exercises and reference solutions; completion tests may intentionally fail on an unfinished starter and must pass on the solution.

Read [browser testing examples and API notes](references/testing/browser-tests.md) before writing tests. The supplied implementations are [dom-testing.cjs](references/testing/dom-testing.cjs) and [skillpies-testing.cjs](references/testing/skillpies-testing.cjs). Import their APIs by module name:

```ts
import { it, assert } from 'skillpies-testing';
import { click, getByLabelText, getByText } from 'dom-testing';
```

Test the learner's action and its observable result, not just the existence of controls or a CSS class. For example, verify that changing a color updates computed color and displayed code, disabling a stylesheet retains the content while changing its presentation, or repairing a declaration changes color while valid alignment survives. Cover reset or reversal, selector scope, and relevant boundary values. For code-editing activities, assert the brief's browser-visible completion criteria without requiring one exact implementation.

Use only exports supported by the supplied helpers. Establish the starting state inside each test and restore mutations with `try/finally`; the supplied lifecycle hooks do not execute callbacks. Use the preview element's `ownerDocument.defaultView` for computed styles, events, and animation frames. Await rendering or transitions before checking their result.

## Verify

Run the `.test.ts` files in the browser testing environment against the corresponding example. These imports are supplied by the host, not standalone browser modules or assumed npm dependencies. Report executed results separately from unrun tests or intentionally failing starter checks.

Open the file directly with a browser when browser tooling is available. Exercise every control, reset the example, reload the page, and check a narrow viewport. Confirm that the console is free of errors and that no network request is required for essential behavior.

If rendering tools are unavailable, validate the document with the project's existing checks and report the direct-browser interactions that still need manual verification.
