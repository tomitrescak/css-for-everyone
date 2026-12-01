import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("removes the generated spikes while keeping the ground solid", () => {
  const block = container.querySelector<HTMLElement>(".block.ground.spikes")!;
  const view = block.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(block, "::before").content, "none");
  const groundStyle = view.getComputedStyle(block);
  assert.equal(groundStyle.borderTopStyle, "solid");
  assert.equal(groundStyle.display, "block");
  assert.equal(groundStyle.position, "relative");
  assert.equal(groundStyle.transform, "none");
  assert.equal(block.getBoundingClientRect().width, 75);
});
