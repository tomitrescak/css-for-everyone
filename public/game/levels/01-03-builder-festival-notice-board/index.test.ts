import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("colors both paragraphs without coloring the heading or notices", () => {
  const paragraphs = container.querySelectorAll("p");
  assert.equal(paragraphs.length, 2);
  const view = container.ownerDocument.defaultView!;
  for (const paragraph of paragraphs) {
    assert.equal(view.getComputedStyle(paragraph).color, "rgb(35, 76, 96)");
  }
  const heading = container.querySelector("h1")!;
  assert.equal(view.getComputedStyle(heading).color, "rgb(0, 0, 0)");
  const notices = container.querySelectorAll("main.level > div:not([class])");
  assert.equal(notices.length, 2);
  for (const notice of notices) {
    assert.equal(view.getComputedStyle(notice).color, "rgb(0, 0, 0)");
  }
  for (const card of container.querySelectorAll(".event-card")) {
    assert.equal(view.getComputedStyle(card).color, "rgb(0, 0, 0)");
  }
});

it("fills both event cards but not the notices", () => {
  const cards = container.querySelectorAll(".event-card");
  assert.equal(cards.length, 2);
  const view = container.ownerDocument.defaultView!;
  for (const card of cards) {
    assert.equal(view.getComputedStyle(card).backgroundColor, "rgb(228, 215, 244)");
  }
  const notices = container.querySelectorAll("main.level > div:not([class])");
  assert.equal(notices.length, 2);
  for (const notice of notices) {
    assert.equal(view.getComputedStyle(notice).backgroundColor, "rgba(0, 0, 0, 0)");
  }
  assert.equal(view.getComputedStyle(container.querySelector("h1")!).backgroundColor, "rgba(0, 0, 0, 0)");
  for (const paragraph of container.querySelectorAll("p")) {
    assert.equal(view.getComputedStyle(paragraph).backgroundColor, "rgba(0, 0, 0, 0)");
  }
});

it("borders only the featured event", () => {
  const view = container.ownerDocument.defaultView!;
  const cards = container.querySelectorAll(".event-card");
  const featured = container.querySelector("#featured-event")!;
  assert.equal(featured, cards[1]);
  assert.equal(cards[0].classList.contains("featured"), true);
  assert.equal(cards[1].classList.contains("featured"), true);
  const border = view.getComputedStyle(featured);
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    assert.equal(border[`border${side}Width`], "4px");
    assert.equal(border[`border${side}Style`], "solid");
    assert.equal(border[`border${side}Color`], "rgb(107, 43, 114)");
  }
  const first = view.getComputedStyle(cards[0]);
  const notices = container.querySelectorAll("main.level > div:not([class])");
  assert.equal(notices.length, 2);
  const heading = view.getComputedStyle(container.querySelector("h1")!);
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    assert.equal(first[`border${side}Style`], "none");
    for (const notice of notices) {
      assert.equal(view.getComputedStyle(notice)[`border${side}Style`], "none");
    }
    for (const paragraph of container.querySelectorAll("p")) {
      assert.equal(view.getComputedStyle(paragraph)[`border${side}Style`], "none");
    }
    assert.equal(heading[`border${side}Style`], "none");
  }
});
