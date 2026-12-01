import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("gives the featured and regular titles their separate colors", () => {
  const page = container.querySelector<HTMLElement>(".festival-page");
  const cards = container.querySelectorAll<HTMLElement>(".event-card");
  assert.equal(page !== null, true);
  assert.equal(cards.length, 2);

  const view = container.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(cards[0].querySelector("h2")!).color, "rgb(182, 75, 56)");
  assert.equal(view.getComputedStyle(cards[1].querySelector("h2")!).color, "rgb(95, 59, 121)");
});

it("keeps body text readable through inherited page color", () => {
  const page = container.querySelector<HTMLElement>(".festival-page");
  assert.equal(page !== null, true);
  const view = container.ownerDocument.defaultView!;
  const expectedColor = "rgb(48, 36, 59)";
  assert.equal(view.getComputedStyle(page!).color, expectedColor);
  for (const paragraph of container.querySelectorAll<HTMLElement>(".event-card p")) {
    assert.equal(view.getComputedStyle(paragraph).color, expectedColor);
  }
});

it("removes unnecessary importance from the solution", () => {
  const rules = Array.from(container.ownerDocument.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules));
  assert.equal(rules.some((rule) => rule.cssText.includes("!important")), false);
});
