import assert from "node:assert/strict";
import test from "node:test";
import { remainingLivesAfterHazard, spikeBoxesOverlap } from "../app/game-engine.ts";

const spike = { left: 100, top: 100, right: 140, bottom: 140 };

test("spikes trigger on overlap after 5px safe margins at both horizontal ends", () => {
  assert.equal(
    spikeBoxesOverlap(
      { left: 60, top: 100, right: 105, bottom: 120 },
      spike,
    ),
    false,
  );
  assert.equal(
    spikeBoxesOverlap(
      { left: 60, top: 100, right: 106, bottom: 120 },
      spike,
    ),
    true,
  );
  assert.equal(
    spikeBoxesOverlap(
      { left: 135, top: 100, right: 180, bottom: 120 },
      spike,
    ),
    false,
  );
  assert.equal(
    spikeBoxesOverlap(
      { left: 134, top: 100, right: 180, bottom: 120 },
      spike,
    ),
    true,
  );
  assert.equal(
    spikeBoxesOverlap(
      { left: 100, top: 140, right: 120, bottom: 160 },
      spike,
    ),
    false,
  );
  assert.equal(
    spikeBoxesOverlap(
      { left: 0, top: 100, right: 20, bottom: 120 },
      { left: 0, top: 100, right: 10, bottom: 140 },
    ),
    false,
  );
});

test("spikes remove all remaining lives while other hazards use configured damage", () => {
  assert.equal(remainingLivesAfterHazard(3, 1, true), 0);
  assert.equal(remainingLivesAfterHazard(2, 4, true), 0);
  assert.equal(remainingLivesAfterHazard(3, 1, false), 2);
  assert.equal(remainingLivesAfterHazard(1, 1, false), 0);
});
