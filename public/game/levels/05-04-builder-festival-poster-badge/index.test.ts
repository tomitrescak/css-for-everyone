import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps the complete poster and picture placeholder", () => {
  assert.equal(container.querySelector("h1")?.textContent?.trim(), "Campus Arts Festival");
  assert.equal(container.querySelector(".badge")?.textContent?.trim(), "Art Day");
  assert.equal(container.querySelector(".picture")?.getAttribute("role"), "img");
  assert.equal(container.querySelector(".picture")?.getAttribute("aria-label"), "Festival picture placeholder");
});

it("anchors the badge inside the positioned poster without covering the title", () => {
  const poster = container.querySelector<HTMLElement>(".poster")!;
  const badge = container.querySelector<HTMLElement>(".badge")!;
  const title = container.querySelector<HTMLElement>("h1")!;
  const view = container.ownerDocument.defaultView!;
  const posterStyle = view.getComputedStyle(poster);
  const badgeStyle = view.getComputedStyle(badge);
  const p = poster.getBoundingClientRect();
  const b = badge.getBoundingClientRect();
  const t = title.getBoundingClientRect();
  assert.equal(posterStyle.position, "relative");
  assert.equal(badgeStyle.position, "absolute");
  assert.equal(badge.offsetParent, poster);
  assert.equal(badgeStyle.top, "16px");
  assert.equal(badgeStyle.right, "16px");
  assert.equal(Math.abs(b.top - p.top - 18) < 0.1, true);
  assert.equal(Math.abs(p.right - b.right - 18) < 0.1, true);
  assert.equal(b.bottom <= t.top, true);
  assert.equal(p.right <= container.ownerDocument.documentElement.clientWidth, true);
});
