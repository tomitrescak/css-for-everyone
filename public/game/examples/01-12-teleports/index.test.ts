import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

const colorOf = (element: Element) =>
  element.ownerDocument.defaultView!.getComputedStyle(element).backgroundColor;

it("gives every teleport start and end a visible background color", () => {
  const teleports = Array.from(container.querySelectorAll<HTMLElement>(".teleport"));
  assert.equal(teleports.length, 4);
  for (const teleport of teleports) {
    assert.equal(teleport.hasAttribute("data-color"), false);
    assert.equal(colorOf(teleport) !== "rgba(0, 0, 0, 0)", true);
  }
});

it("pairs each start with exactly one end of the same background color", () => {
  const starts = Array.from(container.querySelectorAll<HTMLElement>(".teleport.start"));
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  assert.equal(starts.length, 2);
  assert.equal(ends.length, 2);
  assert.equal(colorOf(starts[0]) !== colorOf(starts[1]), true);
  for (const start of starts) {
    assert.equal(ends.filter((end) => colorOf(end) === colorOf(start)).length, 1);
  }
});

it("makes every end a walkable ground block", () => {
  for (const end of container.querySelectorAll<HTMLElement>(".teleport.end")) {
    assert.equal(end.classList.contains("ground"), true);
  }
});
