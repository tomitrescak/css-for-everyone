import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("pairs the start uniquely with the solid gem destination by background color", () => {
  const starts = container.querySelectorAll<HTMLElement>(".teleport.start");
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  assert.equal(starts.length, 1);
  assert.equal(ends.length, 2);
  const start = starts[0];
  const gemEnd = ends.find((end) => end.classList.contains("gem"))!;
  assert.exists(start);
  assert.exists(gemEnd);

  const view = start.ownerDocument.defaultView!;
  const color = (element: HTMLElement) => view.getComputedStyle(element).backgroundColor;
  for (const endpoint of [start, ...ends]) {
    assert.equal(endpoint.hasAttribute("data-color"), false);
  }
  assert.equal(color(start) !== "rgba(0, 0, 0, 0)", true);
  assert.equal(ends.filter((end) => color(end) === color(start)).length, 1);
  assert.equal(color(start), color(gemEnd));
  assert.equal(gemEnd.classList.contains("ground"), true);
  const style = view.getComputedStyle(gemEnd);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(style.borderTopWidth) > 0, true);
});
