import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports both bridges without making the decoy solid", () => {
  const bridges = container.querySelectorAll<HTMLElement>(".west, .east");
  const decoy = container.querySelector<HTMLElement>(".decoy");
  assert.equal(bridges.length, 2);
  assert.exists(decoy);
  if (bridges.length !== 2 || !decoy) return;

  const view = decoy.ownerDocument.defaultView!;
  for (const bridge of bridges) {
    const style = view.getComputedStyle(bridge);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  }
  assert.equal(view.getComputedStyle(decoy).borderLeftStyle, "none");
});
