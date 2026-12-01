import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

// This checks the rendered route, not whether the learner repaired a comment.
it("restores the bridge while leaving the striped panel dashed", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const barrier = container.querySelector<HTMLElement>(".cave-barrier");
  const level = container.querySelector<HTMLElement>("main.level");
  assert.exists(bridge);
  assert.exists(barrier);
  assert.exists(level);
  if (!bridge || !barrier || !level) return;

  const view = bridge.ownerDocument.defaultView!;
  const style = view.getComputedStyle(bridge);
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    assert.equal(style[`border${side}Style`], "solid");
    assert.equal(Math.abs(Number.parseFloat(style[`border${side}Width`]) - 3) < 0.1, true);
    assert.equal(style[`border${side}Color`], "rgb(37, 29, 75)");
  }
  assert.equal(view.getComputedStyle(barrier).borderLeftStyle, "dashed");
  assert.equal(view.getComputedStyle(level).borderTopWidth, "0px");
});
