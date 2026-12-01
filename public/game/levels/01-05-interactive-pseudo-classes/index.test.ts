import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

const colorOf = (element: Element) =>
  element.ownerDocument.defaultView!.getComputedStyle(element).backgroundColor;

it("closes both gates with a red stopping block until they are hovered", () => {
  const gates = Array.from(container.querySelectorAll<HTMLElement>(".gate"));
  assert.equal(gates.length, 2);
  assert.equal(container.querySelectorAll(".trap .spike").length, 2);
  for (const gate of gates) {
    assert.equal(gate.classList.contains("ground"), true);
    assert.equal(colorOf(gate), "rgb(223, 57, 69)");
  }
});

it("keeps the high teleport focusable and matched to the exit pad until it is focused", () => {
  const teleport = container.querySelector<HTMLElement>(".teleport.start.tele-high")!;
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  assert.equal(teleport.tabIndex, 0);
  assert.equal(ends.length, 3);
  assert.equal(ends.filter((end) => colorOf(end) === colorOf(teleport)).length, 1);
  assert.equal(
    colorOf(container.querySelector(".pad-far")!),
    colorOf(teleport),
  );
});

it("gives the lower teleport a different pair than the high teleport", () => {
  const high = container.querySelector<HTMLElement>(".tele-high")!;
  const low = container.querySelector<HTMLElement>(".tele-low")!;
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  assert.equal(colorOf(high) !== colorOf(low), true);
  assert.equal(ends.filter((end) => colorOf(end) === colorOf(low)).length, 1);
  assert.equal(colorOf(container.querySelector(".pad-first")!), colorOf(low));
});

it("places one gem in the lower row", () => {
  const gems = container.querySelectorAll(".gem");
  assert.equal(gems.length, 1);
  assert.equal(gems[0].closest(".level-2"), null);
});
