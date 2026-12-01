import assert from "node:assert/strict";
import test from "node:test";
import { pickupBoxesOverlap } from "../app/game-engine.ts";
import { expandLevelTiles } from "../app/expand-level-tiles.ts";

test("gem pickup uses the visible artwork box, including while airborne", () => {
  const object = {
    left: 100, top: 200, right: 150, bottom: 260,
    element: {
      getBoundingClientRect: () => ({ left: 400, top: 500 }),
      querySelector: () => ({
        getBoundingClientRect: () => ({
          left: 410, top: 510, right: 440, bottom: 540,
        }),
      }),
    },
  };
  assert.equal(pickupBoxesOverlap({ left: 90, top: 180, right: 111, bottom: 220 }, object), true);
  assert.equal(pickupBoxesOverlap({ left: 90, top: 150, right: 130, bottom: 210 }, object), false);
  assert.equal(pickupBoxesOverlap({ left: 90, top: 210, right: 110, bottom: 240 }, object), false);
});

test("custom pickups without generated artwork use their own bounds", () => {
  const object = {
    left: 100, top: 200, right: 150, bottom: 240,
    element: { querySelector: () => null },
  };
  assert.equal(pickupBoxesOverlap({ left: 80, top: 180, right: 101, bottom: 201 }, object), true);
  assert.equal(pickupBoxesOverlap({ left: 80, top: 150, right: 120, bottom: 200 }, object), false);
});

test("a gem above a ground block is collected using its artwork, not the block", () => {
  const object = {
    left: 100, top: 200, right: 210, bottom: 220,
    element: {
      getBoundingClientRect: () => ({ left: 400, top: 500 }),
      querySelector: () => ({
        getBoundingClientRect: () => ({
          left: 440, top: 470, right: 470, bottom: 500,
        }),
      }),
    },
  };
  assert.equal(pickupBoxesOverlap({ left: 140, top: 170, right: 170, bottom: 200 }, object), true);
  assert.equal(pickupBoxesOverlap({ left: 100, top: 201, right: 140, bottom: 220 }, object), false);
});

test("gem artwork is added once without replacing existing block content", () => {
  const content = { nodeType: 3, textContent: "Platform" };
  let insertions = 0;
  const gem = {
    childNodes: [content],
    dataset: {},
    classList: { contains: (name) => ["gem", "block"].includes(name) },
    querySelector: () => gem.art ?? null,
    insertAdjacentHTML: (_position, html) => { insertions++; gem.art = html; },
  };
  const root = {
    querySelectorAll: (selector) => selector.startsWith(".gem") ? [gem] : [],
  };
  expandLevelTiles(root);
  assert.match(gem.art, /class="pickup"/);
  assert.equal(gem.dataset.runnerGemOverlay, "true");
  assert.deepEqual(gem.childNodes, [content]);
  expandLevelTiles(root);
  assert.equal(insertions, 1);
});
