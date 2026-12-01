import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports both prefix-marked bridges without supporting the decoy", () => {
  const bridges = container.querySelectorAll<HTMLElement>('.block[data-route^="sun-"]');
  const decoy = container.querySelector<HTMLElement>('.route-decoy[data-route="shade"]');
  assert.equal(bridges.length, 2);
  assert.exists(decoy);
  if (bridges.length !== 2 || !decoy) return;

  const view = decoy.ownerDocument.defaultView!;
  bridges.forEach((bridge) => {
    const style = view.getComputedStyle(bridge);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  });
  const style = view.getComputedStyle(decoy);
  assert.equal(style.borderTopStyle, "dashed");
  assert.equal(style.borderTopWidth, "3px");
  assert.equal(style.borderTopColor, "rgb(37, 29, 75)");
});
