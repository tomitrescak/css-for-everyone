import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("supports all bridges and styles the unrelated panel", () => {
  const bridges = container.querySelectorAll<HTMLElement>(".bridge-one, .bridge-two, .bridge-three");
  const panel = container.querySelector<HTMLElement>(".decoy");
  assert.equal(bridges.length, 3);
  assert.exists(panel);
  if (bridges.length !== 3 || !panel) return;

  const view = panel.ownerDocument.defaultView!;
  [...bridges, panel].forEach((element) => {
    const style = view.getComputedStyle(element);
    assert.equal(style.borderTopStyle, "solid");
    assert.equal(style.borderTopWidth, "3px");
    assert.equal(style.borderTopColor, "rgb(255, 226, 122)");
  });
  const root = container.querySelector<HTMLElement>("main.level");
  assert.exists(root);
  if (root) assert.equal(view.getComputedStyle(root).borderTopStyle, "none");
});
