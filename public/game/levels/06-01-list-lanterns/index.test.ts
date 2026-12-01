import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps the nested and outside landings distinct from the direct landing", () => {
  const list = container.querySelector<HTMLElement>("ul.lanterns");
  const start = container.querySelector<HTMLElement>(".teleport.start.launch");
  const direct = list?.querySelector<HTMLElement>(":scope > li.landing");
  const nested = list?.querySelector<HTMLElement>(".holder > ul > li.landing");
  const outside = container.querySelector<HTMLElement>(".outside.landing");
  assert.exists(list);
  assert.exists(start);
  assert.exists(direct);
  assert.exists(nested);
  assert.exists(outside);
  if (!list || !start || !direct || !nested || !outside) return;

  assert.equal(list.querySelectorAll(":scope > li.landing").length, 1);
  assert.equal(list.querySelectorAll(".landing").length, 2);
  assert.equal(list.contains(outside), false);
  const view = start.ownerDocument.defaultView!;
  const color = (element: HTMLElement) => view.getComputedStyle(element).backgroundColor;
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  assert.equal(start.hasAttribute("data-color"), false);
  assert.equal(ends.every((end) => !end.hasAttribute("data-color")), true);
  assert.equal(ends.filter((end) => color(end) === color(start)).length, 1);
  assert.equal(color(direct), color(start));
  assert.equal(color(nested) === color(start), false);
  assert.equal(color(outside) === color(start), false);
  assert.equal(direct.classList.contains("gem"), true);
  assert.equal(direct.classList.contains("ground"), true);
  const style = view.getComputedStyle(direct);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(Number.parseFloat(style.borderTopWidth) > 0, true);
});
