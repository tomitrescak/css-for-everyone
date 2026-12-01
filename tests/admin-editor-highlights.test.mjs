import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier))
      specifier += ".ts";
    return nextResolve(specifier, context);
  },
});

const { cssSelectorAtOffset } =
  await import("../app/admin-editor-highlights.ts");

test("returns the selector list under the CSS cursor", () => {
  const css = "/* .ignored { } */\n.card, .tile:hover { color: red; }";
  assert.equal(
    cssSelectorAtOffset(css, css.indexOf(".tile") + 2),
    ".card, .tile:hover",
  );
});

test("finds selectors nested in grouping at-rules", () => {
  const css =
    "@media (min-width: 20rem) { @supports (display: grid) { .card { display: grid; } } }";
  assert.equal(cssSelectorAtOffset(css, css.indexOf(".card") + 2), ".card");
});

test("does not return a selector while the cursor is in declarations", () => {
  const css = ".card { color: red; background: blue; }";
  assert.equal(cssSelectorAtOffset(css, css.indexOf("color") + 2), null);
});

test("ignores braces inside quoted selector values", () => {
  const css = '[data-label="{ .fake }"] { color: red; } .real { color: blue; }';
  assert.equal(
    cssSelectorAtOffset(css, css.indexOf(".fake") + 2),
    '[data-label="{ .fake }"]',
  );
  assert.equal(cssSelectorAtOffset(css, css.indexOf(".real") + 2), ".real");
});
