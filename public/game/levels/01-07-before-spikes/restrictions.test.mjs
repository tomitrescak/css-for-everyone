import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import YAML from "yaml";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier)) specifier += ".ts";
    return nextResolve(specifier, context);
  },
});

const { findRestrictionIssues } = await import("../../../../app/game-rules.ts");
const level = YAML.parse(await readFile(new URL("./level.yaml", import.meta.url), "utf8"));
const issues = (css) => findRestrictionIssues(level, { html: "", css });

test("bare before selectors and route reordering are restricted", () => {
  for (const selector of ["::before", ":before", "::BEFORE", ":BEFORE"]) {
    assert.ok(issues(`${selector} { content: none; }`).length, selector);
  }
  for (const property of ["order", "ORDER"]) {
    assert.ok(issues(`.spikes { ${property}: 1; }`).some((issue) => issue.message.includes("order")));
  }
});

test("class-based before alternatives remain allowed within the intended budget", async () => {
  assert.equal(level.scoring.cssBudget, 3);
  for (const selector of [
    ".spikes::before",
    ".spikes:before",
    ".block::before",
    ".l::before",
    '[class~="spikes"]::before',
    '.block[class~="spikes"]::before',
    "#start + .spikes::before",
  ]) {
    assert.deepEqual(issues(`${selector} { content: none; }`), [], selector);
  }
  const solution = await readFile(new URL("./solution.css", import.meta.url), "utf8");
  assert.deepEqual(issues(solution), []);
});

test("objective describes each configured selector and property restriction", async () => {
  const objective = await readFile(new URL("./objective.en-US.md", import.meta.url), "utf8");
  assert.equal(level.restrictions.forbiddenSelectors.length, 7);
  assert.equal(level.restrictions.forbiddenProperties.length, 7);
  for (const rule of [...level.restrictions.forbiddenSelectors, ...level.restrictions.forbiddenProperties]) {
    const text = rule === "element" ? "Element selectors" : `\`${rule.replace(/^"|"$/g, "")}\``;
    assert.ok(objective.includes(text), rule);
  }
  assert.ok(objective.indexOf("property changes") < objective.indexOf("Do not use `order`"));
});
