import { it, assert } from "skillpies-testing";
import { container } from "dom-testing";

it("keeps the upper opening while making both lower panels and the step usable", () => {
  const drop = container.querySelector(".drop-panel");
  const left = container.querySelector("#landing-left");
  const right = container.querySelector("#landing-right");
  const portal = container.querySelector("#portal");
  const gem = container.querySelector(".crossing-gem");
  assert.exists(drop);
  assert.exists(left);
  assert.exists(right);
  assert.exists(portal);
  assert.exists(gem);
  if (!drop || !left || !right || !portal || !gem) return;

  const view = drop.ownerDocument.defaultView!;
  const hasTop = (element: Element) => {
    const style = view.getComputedStyle(element);
    return style.borderTopStyle === "solid" && parseFloat(style.borderTopWidth) > 0;
  };
  assert.equal(hasTop(drop), false);
  assert.equal(view.getComputedStyle(drop).borderLeftStyle === "solid", false);
  assert.equal(hasTop(left), true);
  assert.equal(hasTop(right), true);
  const step = view.getComputedStyle(right);
  assert.equal(step.borderLeftStyle, "solid");
  assert.equal(parseFloat(step.borderLeftWidth) > 0, true);

  const first = left.getBoundingClientRect();
  const second = right.getBoundingClientRect();
  const exit = portal.getBoundingClientRect();
  const opening = drop.getBoundingClientRect();
  const pickup = gem.getBoundingClientRect();
  assert.equal(first.left, opening.left);
  assert.equal(pickup.left >= opening.left && pickup.right <= opening.right, true);
  assert.equal(pickup.top, opening.bottom);
  assert.equal(pickup.bottom, first.top);
  assert.equal(first.right, second.left);
  assert.equal(first.top - second.top, 20);
  assert.equal(second.right, exit.left);
  assert.equal(second.top, exit.top);
});
