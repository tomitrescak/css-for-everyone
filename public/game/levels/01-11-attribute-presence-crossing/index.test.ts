import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports every marked bridge without styling the unmarked panel", () => {
  const bridges = container.querySelectorAll<HTMLElement>(".block[data-route]");
  const decoy = container.querySelector<HTMLElement>(".route-decoy");
  assert.equal(bridges.length, 3);
  assert.exists(decoy);
  if (bridges.length !== 3 || !decoy) return;

  assert.equal(bridges[0].getAttribute("data-route"), "");
  assert.equal(bridges[1].getAttribute("data-route"), "east");
  assert.equal(bridges[2].getAttribute("data-route"), "west");
  assert.equal(decoy.hasAttribute("data-route"), false);
  const view = decoy.ownerDocument.defaultView!;
  bridges.forEach((bridge) => {
    const style = view.getComputedStyle(bridge);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  });
  const panelStyle = view.getComputedStyle(decoy);
  assert.equal(panelStyle.borderTopStyle, "dashed");
  assert.equal(panelStyle.borderTopWidth, "3px");
  assert.equal(panelStyle.borderTopColor, "rgb(37, 29, 75)");
});
