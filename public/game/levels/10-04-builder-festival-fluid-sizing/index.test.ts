import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("preserves the festival panel and its text", () => {
  assert.equal(container.querySelectorAll("main article").length, 1);
  assert.equal(container.querySelector("h1")?.textContent?.trim(), "Campus Arts Festival");
  assert.equal(container.querySelector("p")?.textContent?.trim(), "Meet us for music and lanterns.");
});

it("sizes the heading and keeps the panel inside the viewport", () => {
  const doc = container.ownerDocument;
  const view = doc.defaultView!;
  const title = container.querySelector<HTMLElement>(".title")!;
  const panel = container.querySelector<HTMLElement>(".panel")!;
  const width = view.innerWidth;
  const root = parseFloat(view.getComputedStyle(doc.documentElement).fontSize);
  const expected = Math.max(1.5 * root, Math.min(root + width * 0.02, 3 * root));
  assert.equal(Math.abs(parseFloat(view.getComputedStyle(title).fontSize) - expected) < 0.05, true);
  const box = panel.getBoundingClientRect();
  assert.equal(box.width <= 600.05, true);
  assert.equal(box.left >= 0 && box.right <= width, true);
  assert.equal(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, true);
  assert.equal(view.getComputedStyle(title).visibility, "visible");
});
