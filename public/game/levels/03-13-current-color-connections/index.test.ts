import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("reuses each endpoint's color and pairs the start uniquely with the solid gem end", () => {
  const endpoints = Array.from(container.querySelectorAll<HTMLElement>(".block.teleport"));
  const start = container.querySelector<HTMLElement>(".teleport.start")!;
  const ends = endpoints.filter((endpoint) => endpoint.classList.contains("end"));
  const gemEnd = ends.find((endpoint) => endpoint.classList.contains("gem"))!;
  assert.equal(endpoints.length, 4);
  assert.equal(ends.length, 3);
  assert.exists(start);
  assert.exists(gemEnd);

  const view = start.ownerDocument.defaultView!;
  const style = (element: HTMLElement) => view.getComputedStyle(element);
  for (const endpoint of endpoints) {
    assert.equal(endpoint.hasAttribute("data-color"), false);
    assert.equal(style(endpoint).backgroundColor !== "rgba(0, 0, 0, 0)", true);
    assert.equal(style(endpoint).backgroundColor, style(endpoint).color);
  }
  assert.equal(ends.filter((end) => style(end).backgroundColor === style(start).backgroundColor).length, 1);
  assert.equal(style(gemEnd).backgroundColor, style(start).backgroundColor);
  assert.equal(gemEnd.classList.contains("ground"), true);
  assert.equal(style(gemEnd).borderTopStyle, "solid");
  assert.equal(Number.parseFloat(style(gemEnd).borderTopWidth) > 0, true);

  const parent = start.parentElement!;
  const previous = parent.style.color;
  try {
    parent.style.color = "rgb(12, 34, 56)";
    assert.equal(style(start).color, "rgb(12, 34, 56)");
    assert.equal(style(start).backgroundColor, style(start).color);
  } finally {
    parent.style.color = previous;
  }
});
