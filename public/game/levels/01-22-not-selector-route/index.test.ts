import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports all patches without turning the decoy into a wall", () => {
  const patches = container.querySelectorAll<HTMLElement>(".patch:not(.decoy)");
  const decoy = container.querySelector<HTMLElement>(".patch.decoy");
  assert.equal(patches.length, 3);
  assert.exists(decoy);
  if (patches.length !== 3 || !decoy) return;

  const view = decoy.ownerDocument.defaultView!;
  for (const patch of patches) {
    const style = view.getComputedStyle(patch);
    assert.equal(style.borderTopStyle, "solid");
    const width = Number.parseFloat(style.borderTopWidth);
    assert.equal(width > 2.5 && width < 3.5, true);
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  }
  assert.equal(view.getComputedStyle(decoy).position, "absolute");
  assert.equal(view.getComputedStyle(decoy).borderLeftStyle, "none");
});
