import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps two local links with matching unique destinations", () => {
  const links = Array.from(container.querySelectorAll<HTMLAnchorElement>(".event-link"));
  assert.equal(links.length, 2);
  for (const link of links) {
    const href = link.getAttribute("href") ?? "";
    assert.equal(href.startsWith("#"), true);
    assert.equal(container.querySelectorAll(`[id="${href.slice(1)}"]`).length, 1);
  }
});

it("applies the requested box and text shadows", () => {
  const view = container.ownerDocument.defaultView!;
  const cards = Array.from(container.querySelectorAll<HTMLElement>(".card"));
  assert.equal(cards.length, 2);
  for (const card of cards) {
    assert.equal(view.getComputedStyle(card).boxShadow, "rgba(0, 0, 0, 0.2) 0px 4px 8px 0px");
  }
  const heading = container.querySelector<HTMLElement>(".spotlight")!;
  assert.equal(view.getComputedStyle(heading).textShadow, "rgba(98, 75, 152, 0.44) 0px 1px 2px");
});
