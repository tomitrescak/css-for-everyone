import assert from "node:assert/strict";
import test from "node:test";
import { calculateRunnerScore, findBudgetViolations, measureLearnerBudget, scoreLearnerBudget } from "../app/game-rules.ts";

test("runner scores prioritize gems over budget and time and round partial gem scores down", () => {
  assert.deepEqual(calculateRunnerScore(80, 60, 2, 3), { total: 69, gemsScore: 66 });
});

test("gem-free levels omit the gem bonus and normalize by the remaining weights", () => {
  assert.deepEqual(calculateRunnerScore(80, 60, 0, 0), { total: 73, gemsScore: null });
});

test("missing every gem does not remove the gem category", () => {
  assert.deepEqual(calculateRunnerScore(100, 100, 0, 2), { total: 43, gemsScore: 0 });
});

test("read-only editors are omitted rather than averaged in as a perfect score", () => {
  assert.equal(scoreLearnerBudget({ html: null, css: { spent: 12, budget: 10 } }), 80);
  assert.equal(scoreLearnerBudget({ html: { spent: 1, budget: 0 }, css: null }), 0);
});

test("when both editors are read-only the budget category has no weight", () => {
  const source = { html: "<div></div>", css: "div { color: red }" };
  const level = { initial: source, scoring: { htmlBudget: 0, cssBudget: 0 }, restrictions: { readonlyHtml: true, readonlyCss: true } };
  const usage = measureLearnerBudget(level, source);
  assert.deepEqual(usage, { html: null, css: null });
  assert.deepEqual(findBudgetViolations(level, source), []);
  const score = scoreLearnerBudget(usage);
  assert.equal(score, null);
  assert.deepEqual(calculateRunnerScore(score, 60, 0, 0), { total: 60, gemsScore: null });
  assert.deepEqual(calculateRunnerScore(score, 60, 1, 2), { total: 52, gemsScore: 50 });
});
