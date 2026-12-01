import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("places the lower block 40px below the upper block by collapsing their margins", () => {
  const upper = container.querySelector<HTMLElement>(".upper");
  const lower = container.querySelector<HTMLElement>(".lower");
  assert.exists(upper);
  assert.exists(lower);
  if (!upper || !lower) return;

  const view = container.ownerDocument.defaultView!;
  const upperMargin = parseFloat(view.getComputedStyle(upper).marginBottom);
  const lowerMargin = parseFloat(view.getComputedStyle(lower).marginTop);
  const gap = lower.getBoundingClientRect().top - upper.getBoundingClientRect().bottom;
  assert.equal(upperMargin, 20);
  assert.equal(lowerMargin, 40);
  // The admin preview's CSS zoom can round rendered border positions.
  assert.equal(Math.abs(gap - 40) < 0.05, true);
});
