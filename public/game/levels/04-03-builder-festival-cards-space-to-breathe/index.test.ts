import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("preserves the heading and both card texts", () => {
  assert.equal(container.querySelector("h1")?.textContent?.trim(), "Festival cards");
  const cards = Array.from(container.querySelectorAll<HTMLElement>(".card"));
  assert.equal(cards.length, 2);
  assert.equal(cards[0].querySelector("h2")?.textContent?.trim(), "Lantern walk");
  assert.equal(cards[0].querySelector("p")?.textContent?.trim(), "Meet at dusk.");
  assert.equal(cards[1].querySelector("h2")?.textContent?.trim(), "Music garden");
  assert.equal(cards[1].querySelector("p")?.textContent?.trim(), "Bring a picnic.");
});

it("uses the requested inside space, borders and outside gap", () => {
  const cards = Array.from(container.querySelectorAll<HTMLElement>(".card"));
  assert.equal(cards.length, 2);
  const view = container.ownerDocument.defaultView!;
  for (const card of cards) {
    const style = view.getComputedStyle(card);
    for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
      assert.equal(style[`padding${side}`], "16px");
      assert.equal(style[`border${side}Width`], "2px");
      assert.equal(style[`border${side}Style`], "solid");
      assert.equal(style[`border${side}Color`], "rgb(98, 75, 152)");
    }
    const rect = card.getBoundingClientRect();
    for (const text of Array.from(card.querySelectorAll<HTMLElement>("h2, p"))) {
      const inner = text.getBoundingClientRect();
      assert.equal(inner.left >= rect.left + 18 && inner.right <= rect.right - 18, true);
      assert.equal(inner.top >= rect.top + 18 && inner.bottom <= rect.bottom - 18, true);
    }
  }
  assert.equal(cards[1].getBoundingClientRect().top - cards[0].getBoundingClientRect().bottom, 24);
  assert.equal(container.scrollWidth <= container.clientWidth, true);
});
