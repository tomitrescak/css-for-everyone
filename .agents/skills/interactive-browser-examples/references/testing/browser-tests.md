# Browser tests for learner activities

Keep `index.test.ts` beside the exercise's `index.html`. Tests run after the preview loads in the host testing environment. They are not script tags in the exercise and do not add runtime dependencies for learners. `skillpies-testing.cjs` and `dom-testing.cjs` register host module factories; they are not ordinary CommonJS exports despite their suffixes.

```ts
import { it, assert, expect } from 'skillpies-testing';
import { click, getByLabelText, container } from 'dom-testing';
```

Read the implementations before using additional exports:

- [skillpies-testing.cjs](skillpies-testing.cjs): `it`/`test`, `describe`, `assert.equal`, `assert.contains`, `assert.exists`, and a small `expect` API. All lifecycle hooks are no-ops; put setup and cleanup in each test.
- [dom-testing.cjs](dom-testing.cjs): label/text queries and a `container` for native selector queries, `click`, `select`, `type`, `clear`, and asynchronous find helpers. Queries automatically target the Output/Web Preview iframe when present. Role queries only match explicit `role` attributes, not implicit HTML roles.

## Example: a control changes rendered CSS

This test fits the skill's [custom-property playground](../custom-property-playground/index.html). The complete [index.test.ts](../custom-property-playground/index.test.ts) also checks color, radius limits, displayed values, and reset.

```ts
import { it, assert } from 'skillpies-testing';
import { click, getByText, container } from 'dom-testing';

it('updates the radius value and the rendered card', async () => {
  const slider = container.querySelector('#radius');
  const card = container.querySelector('#preview');
  assert.exists(slider);
  assert.exists(card);
  const view = card.ownerDocument.defaultView;
  const reset = getByText('Reset example');
  const frame = () => new Promise(resolve => view.requestAnimationFrame(resolve));
  await click(reset);
  await frame();
  try {
    slider.value = '0';
    slider.dispatchEvent(new view.Event('input', { bubbles: true }));
    assert.equal(container.querySelector('#css-radius-output').textContent, '0px');
    // The card transitions: wait for the browser's result, with a bounded deadline.
    const deadline = Date.now() + 2000;
    while (view.getComputedStyle(card).borderTopLeftRadius !== '0px' && Date.now() < deadline) {
      await frame();
    }
    assert.equal(view.getComputedStyle(card).borderTopLeftRadius, '0px');
  } finally {
    await click(reset);
    await frame();
  }
});
```

For range and color inputs, assign a complete valid value and dispatch a bubbling `input` event. The `type` helper appends characters and is intended for text inputs. `select` emits only `change`; if the exercise responds to `input`, dispatch that event explicitly as a native selection would. `click` dispatches a synthetic click; it does not prove physical pointer or keyboard operation. Check keyboard behavior with real browser automation separately.

## Example: a learner edits CSS

For a brief requiring a purple heading, test the browser result without dictating the selector or stylesheet formatting:

```ts
import { it, assert } from 'skillpies-testing';
import { container } from 'dom-testing';

it('gives the festival heading the required purple color', () => {
  const heading = container.querySelector('h1');
  assert.exists(heading);
  assert.equal(
    heading.ownerDocument.defaultView.getComputedStyle(heading).color,
    'rgb(109, 40, 217)',
  );
});
```

Copy completion tests into both starter and solution directories. Expect incomplete starters to fail unmet criteria and verify the solution passes. Keep criteria that need human judgment (for example, an optional alternative visual treatment) as manual checks instead of enforcing an arbitrary implementation. Browser reload, keyboard traversal, narrow layouts, and developer-tool diagnostics may require additional host/browser automation; report what was actually run.

## Running outside the course host

The optional [local runner](../../scripts/run-browser-tests.mjs) loads these exact helper factories in Chromium and resolves the two host imports without changing the exercise HTML. It requires an available Playwright installation and Chromium; these are authoring tools, not exercise dependencies.

```sh
node .agents/skills/interactive-browser-examples/scripts/run-browser-tests.mjs lessons/02-style-the-campus/examples/01-paint-lab/index.test.ts
```

If Playwright is installed outside normal Node resolution, set `CSS_TEST_PLAYWRIGHT` to its absolute `index.mjs` path. Set `CSS_TEST_BROWSER` to an existing Chrome/Chromium executable if needed. The runner requires Node with `stripTypeScriptTypes` support (Node 22.13+). The runner uses a fresh page per test and checks both 1280px and 375px viewports. Pass multiple test paths to run a batch. Starter completion failures remain failures and are never silently marked as passes.
