import assert from "node:assert/strict";
import test from "node:test";
import { findTeleportDestination, teleportPlayerTo } from "../app/game-engine.ts";

function teleportObject({ id, tags, color, backgroundColor = "transparent", left = 0, top = 200, right = 60, bottom = 220 }) {
  const edge = (start, end) => ({ start, end });
  const topLeft = { x: left, y: top };
  const topRight = { x: right, y: top };
  const bottomLeft = { x: left, y: bottom };
  const bottomRight = { x: right, y: bottom };
  return {
    element: {},
    id,
    label: `#${id}`,
    tags: new Set(tags),
    left,
    top,
    right,
    bottom,
    borders: {
      top: { style: "solid", width: 3 },
      right: { style: "solid", width: 3 },
      bottom: { style: "solid", width: 3 },
      left: { style: "solid", width: 3 },
    },
    edges: {
      top: edge(topLeft, topRight),
      right: edge(topRight, bottomRight),
      bottom: edge(bottomLeft, bottomRight),
      left: edge(topLeft, bottomLeft),
    },
    backgroundColor,
    parameters: color === undefined ? {} : { color },
  };
}

test("teleport starts pair with exactly one end sharing their color token", () => {
  const start = teleportObject({ id: "source", tags: ["teleport", "start"], color: "Cyan" });
  const end = teleportObject({ id: "destination", tags: ["teleport", "end", "ground"], color: "cyan" });
  const other = teleportObject({ id: "other", tags: ["teleport", "end", "ground"], color: "amber" });

  assert.equal(findTeleportDestination(start, [start, other, end]), end);
  assert.equal(findTeleportDestination(start, [start, other]), null);
  assert.equal(findTeleportDestination(start, [start, end, { ...end, id: "duplicate" }]), null);
});

test("teleport endpoints fall back to matching computed background colors", () => {
  const start = teleportObject({ id: "source", tags: ["teleport", "start"], backgroundColor: "rgb(105, 63, 161)" });
  const end = teleportObject({ id: "destination", tags: ["teleport", "end", "ground"], backgroundColor: "rgb(105, 63, 161)" });
  const other = teleportObject({ id: "other", tags: ["teleport", "end", "ground"], backgroundColor: "rgb(20, 40, 60)" });
  assert.equal(findTeleportDestination(start, [start, other, end]), end);
  assert.equal(findTeleportDestination(start, [start, end, { ...end, id: "duplicate" }]), null);
});

test("teleport pairing rejects transparent colors and does not mix token and background keys", () => {
  const transparent = teleportObject({ id: "source", tags: ["teleport", "start"], backgroundColor: "rgba(0, 0, 0, 0)" });
  const transparentEnd = teleportObject({ id: "destination", tags: ["teleport", "end", "ground"], backgroundColor: "transparent" });
  const tokenStart = teleportObject({ id: "token-source", tags: ["teleport", "start"], color: "violet", backgroundColor: "rgb(105, 63, 161)" });
  const backgroundEnd = teleportObject({ id: "background-destination", tags: ["teleport", "end", "ground"], backgroundColor: "rgb(105, 63, 161)" });
  const tokenEnd = teleportObject({ id: "token-destination", tags: ["teleport", "end", "ground"], color: "VIOLET", backgroundColor: "rgb(20, 40, 60)" });

  assert.equal(findTeleportDestination(transparent, [transparent, transparentEnd]), null);
  assert.equal(findTeleportDestination(tokenStart, [tokenStart, backgroundEnd]), null);
  assert.equal(findTeleportDestination(tokenStart, [tokenStart, backgroundEnd, tokenEnd]), tokenEnd);
});

test("teleport transfer centers the player on the destination and clears vertical motion", () => {
  const destination = teleportObject({
    id: "destination",
    tags: ["teleport", "end", "ground"],
    color: "cyan",
    left: 200,
    top: 180,
    right: 260,
    bottom: 200,
  });
  const physics = {
    x: 90,
    y: 120,
    vy: -240,
    direction: -1,
    grounded: false,
    launched: true,
    speedScale: 1.4,
    stairHop: { startOffset: 8, elapsed: 0.1 },
  };

  assert.equal(teleportPlayerTo(physics, destination, 40, 60), true);
  assert.deepEqual(physics, {
    x: 210,
    y: 120,
    vy: 0,
    direction: -1,
    grounded: true,
    launched: false,
    speedScale: 1.4,
    stairHop: undefined,
  });
});

test("teleport transfer rejects endpoints without a solid ground top", () => {
  const destination = teleportObject({ id: "unsupported", tags: ["teleport", "end"], color: "cyan" });
  const physics = { x: 90, y: 120, vy: 0, direction: 1, grounded: false, launched: false, speedScale: 1 };

  assert.equal(teleportPlayerTo(physics, destination, 40, 60), false);
  assert.deepEqual(physics, { x: 90, y: 120, vy: 0, direction: 1, grounded: false, launched: false, speedScale: 1 });
});
