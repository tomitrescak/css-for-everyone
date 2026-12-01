import assert from "node:assert/strict";
import test from "node:test";
import { moveLevel, nextVisibleLevel } from "../app/level-order.ts";

const levels = [
  { levelId: "a", worldId: "selectors", worldName: "Selectors", title: "A", shortDescription: "" },
  { levelId: "b", worldId: "selectors", worldName: "Selectors", title: "B", shortDescription: "" },
  { levelId: "c", worldId: "selectors", worldName: "Selectors", title: "C", shortDescription: "" },
  { levelId: "d", worldId: "other", worldName: "Other", title: "D", shortDescription: "" },
];
const ids = (entries) => entries.map((entry) => entry.levelId);

test("finds the next navigable level in the campaign rather than just the loaded level", () => {
  const campaign = [levels[0], { ...levels[1], hidden: true }, levels[2], levels[3]];
  assert.equal(nextVisibleLevel(campaign, "a")?.levelId, "c");
  assert.equal(nextVisibleLevel(campaign, "d"), undefined);
  assert.equal(nextVisibleLevel(campaign, "b"), undefined);
});

test("moves a level before or after a target without changing the original", () => {
  assert.deepEqual(ids(moveLevel(levels, "a", "selectors", "c", "after", "selectors")), ["b", "c", "a", "d"]);
  assert.deepEqual(ids(moveLevel(levels, "c", "selectors", "a", "before", "selectors")), ["c", "a", "b", "d"]);
  assert.deepEqual(ids(levels), ["a", "b", "c", "d"]);
});

test("appends to a target world and rejects missing or mismatched targets", () => {
  const moved = moveLevel(levels, "a", "other", null, "after", "selectors", "Other");
  assert.deepEqual(ids(moved), ["b", "c", "d", "a"]);
  assert.equal(moved[3].worldId, "other");
  assert.equal(moved[3].worldName, "Other");
  assert.equal(moveLevel(levels, "a", "other", "b", "after", "selectors"), levels);
  assert.equal(moveLevel(levels, "a", "other", "missing", "after", "selectors"), levels);
  assert.equal(moveLevel(levels, "a", "selectors", "a", "after", "selectors"), levels);
});
