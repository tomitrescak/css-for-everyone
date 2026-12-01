import assert from "node:assert/strict";
import test from "node:test";
import { getStairHopOffset, getStepSurface, playerReachedPortalGround, STAIR_HOP_SECONDS } from "../app/game-engine.ts";
import { normalizeSelfClosingTileShorthand } from "../app/expand-level-tiles.ts";

const obstacle = (y, style = "solid", width = 3) => ({
  borders: { top: { style, width } },
  edges: { top: { start: { x: 40, y }, end: { x: 80, y } } },
  tags: new Set(),
});

test("the runner can step onto rises from 1 through 20 pixels, from either edge", () => {
  assert.equal(getStepSurface(obstacle(99), 100, 25), 99);
  assert.equal(getStepSurface(obstacle(80), 100, 95), 80);
  assert.equal(getStepSurface(obstacle(79.9), 100, 40), null);
});

test("zero rise, drops, and tops without runnable borders are not stairs", () => {
  assert.equal(getStepSurface(obstacle(100), 100, 50), null);
  assert.equal(getStepSurface(obstacle(105), 100, 50), null);
  assert.equal(getStepSurface(obstacle(90, "dashed"), 100, 50), null);
  assert.equal(getStepSurface(obstacle(90, "solid", 0), 100, 50), null);
});

test("the stair hop stays low and eases into the landing", () => {
  for (const rise of [1, 20]) {
    const offsetAt = (progress) => getStairHopOffset(rise, progress * STAIR_HOP_SECONDS);
    assert.equal(offsetAt(0), rise);
    assert.ok(offsetAt(0.25) < rise);
    const apex = Math.min(...Array.from({ length: 101 }, (_, i) => offsetAt(i / 100)));
    assert.ok(apex < -1 && apex >= -4.5);
    assert.ok(offsetAt(0.9) < 0 && offsetAt(0.9) >= -0.3);
    assert.equal(offsetAt(1), 0);
    assert.equal(offsetAt(2), 0);
  }
});

test("a portal win requires ground contact strictly within 15px of its center", () => {
  const portal = { left: 200, right: 280 };
  assert.equal(playerReachedPortalGround(portal, 240, false), false);
  for (const x of [200, 225, 255, 280]) {
    assert.equal(playerReachedPortalGround(portal, x, true), false);
  }
  for (const x of [225.1, 240, 254.9]) {
    assert.equal(playerReachedPortalGround(portal, x, true), true);
  }
});

test("self-closing endpoint blocks do not swallow neighboring ground", () => {
  const source = '<div class="tile h"><div id="start" class="block ground" /></div>'
    + '<div class="tile"><div class="block ground" id="portal" /><div class="block ground"></div></div>';
  assert.equal(normalizeSelfClosingTileShorthand(source),
    '<div class="tile h"><div id="start" class="block ground"></div></div>'
    + '<div class="tile"><div class="block ground" id="portal"></div><div class="block ground"></div></div>');
});

test("self-closing gem elements do not swallow their neighbors", () => {
  const source = '<div class="gem" /><div class="gem block ground xl" /><div class="block"></div>';
  assert.equal(normalizeSelfClosingTileShorthand(source),
    '<div class="gem"></div><div class="gem block ground xl"></div><div class="block"></div>');
});
