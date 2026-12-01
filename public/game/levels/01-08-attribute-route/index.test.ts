import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports both bridges without changing the scenery border", () => {
  const bridges = container.querySelectorAll<HTMLElement>('[data-route="bridge"]');
  const scenery = container.querySelector<HTMLElement>('[data-route="scenery"]');
  const decoys = container.querySelectorAll<HTMLElement>(".route-decoy");
  const level = container.querySelector<HTMLElement>("main.level");
  assert.equal(bridges.length, 2);
  assert.exists(scenery);
  assert.equal(decoys.length, 2);
  assert.exists(level);
  if (bridges.length !== 2 || !scenery || decoys.length !== 2 || !level) return;

  const view = scenery.ownerDocument.defaultView!;
  bridges.forEach((bridge) => {
    const style = view.getComputedStyle(bridge);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  });
  decoys.forEach((decoy) => {
    const style = view.getComputedStyle(decoy);
    assert.equal(style.borderTopStyle, "dashed");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(37, 29, 75)");
  });
  const style = view.getComputedStyle(scenery);
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    assert.equal(style[`border${side}Style`], "solid");
    assert.equal(style[`border${side}Width`], "3px");
    assert.equal(style[`border${side}Color`], "rgb(37, 29, 75)");
  }
  assert.equal(view.getComputedStyle(level).borderTopWidth, "0px");
});
