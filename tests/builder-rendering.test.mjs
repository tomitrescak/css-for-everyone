import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier)) specifier += ".ts";
    return nextResolve(specifier, context);
  },
});

const { builderBoxModelRings, builderHoverSelector, builderMarquee, builderPreviewPoint, builderSnapPoint, createBuilderMaskPixels, scoreBuilderPixels } = await import("../app/builder-rendering.ts");
const pixels = (width, height, values) => ({ width, height, data: new Uint8ClampedArray(values) });

test("the mask selects only pixels changed between initial and solution", () => {
  const initial = pixels(3, 1, [255, 255, 255, 255, 0, 0, 0, 255, 12, 12, 12, 255]);
  const solution = pixels(3, 1, [255, 255, 255, 255, 255, 0, 0, 255, 12, 12, 12, 254]);
  const mask = createBuilderMaskPixels(initial, solution);
  assert.deepEqual([...mask.data], [0, 0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255]);

  const actual = pixels(3, 1, [0, 0, 0, 255, 0, 0, 0, 255, 12, 12, 12, 254]);
  assert.equal(scoreBuilderPixels(solution, actual, mask), 87.5);
  actual.data.set(solution.data.slice(4), 4);
  assert.equal(scoreBuilderPixels(solution, actual, mask), 100);
});

test("empty or mismatched masks and unchanged designs cannot produce a score", () => {
  const one = pixels(1, 1, [0, 0, 0, 255]);
  const emptyMask = pixels(1, 1, [0, 0, 0, 0]);
  const wrongSize = pixels(2, 1, [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.throws(() => createBuilderMaskPixels(one, one), /no changed pixels/);
  assert.throws(() => createBuilderMaskPixels(one, wrongSize), /matching.*dimensions/);
  assert.throws(() => scoreBuilderPixels(one, one, emptyMask), /mask has no changed pixels/);
  assert.throws(() => scoreBuilderPixels(one, one, wrongSize), /matching.*dimensions/);
  assert.throws(() => scoreBuilderPixels(one, one, pixels(1, 1, [])), /matching.*dimensions/);
});

test("preview measurements clamp to the viewport and work in either drag direction", () => {
  const viewport = { width: 360, height: 400 };
  const start = builderPreviewPoint(200.2, 300.4, viewport);
  const end = builderPreviewPoint(-20, 500, viewport);
  assert.deepEqual(end, { x: 0, y: 400 });
  assert.deepEqual(builderMarquee(start, end), { left: 0, top: 300.4, width: 200, height: 100 });
  assert.deepEqual(builderMarquee(end, start), builderMarquee(start, end));
});

test("measurements snap to the selected grid inside the viewport", () => {
  const viewport = { width: 364, height: 402 };
  assert.deepEqual(builderSnapPoint({ x: 13.9, y: 401 }, 8, viewport), { x: 16, y: 400 });
  assert.deepEqual(builderSnapPoint({ x: 364, y: 2 }, 8, viewport), { x: 364, y: 0 });
  assert.deepEqual(builderSnapPoint({ x: 13.9, y: 5 }, 0, viewport), { x: 13.9, y: 5 });
});

test("box model rings surround the border box and sit inside its borders", () => {
  const edges = (top, right, bottom, left) => ({ top, right, bottom, left });
  const rings = builderBoxModelRings({ x: 20, y: 30, width: 100, height: 50 }, { margin: edges(10, 5, -4, 8), border: edges(2, 2, 2, 2), padding: edges(4, 6, 4, 6), inline: false });
  assert.deepEqual(rings.margin.outer, { x: 12, y: 20, width: 113, height: 60 });
  assert.deepEqual(rings.padding.outer, { x: 22, y: 32, width: 96, height: 46 });
  assert.deepEqual(rings.padding.inner, { x: 28, y: 36, width: 84, height: 38 });
  const inline = builderBoxModelRings({ x: 0, y: 0, width: 40, height: 20 }, { margin: edges(10, 3, 10, 3), border: edges(0, 0, 0, 0), padding: edges(0, 0, 0, 0), inline: true });
  assert.deepEqual(inline.margin.outer, { x: -3, y: 0, width: 46, height: 20 });
});

test("hover capture replaces hover states without changing selector strings or longer names", () => {
  assert.equal(
    builderHoverSelector(`.card:hover > [title=":hover"]:not(:hover), .hovering, .hover\\:hover`),
    `.card:is(:hover,[data-builder-preview-hover]) > [title=":hover"]:not(:is(:hover,[data-builder-preview-hover])), .hovering, .hover\\:hover`,
  );
});
