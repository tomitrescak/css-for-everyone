import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps the fixed festival notice semantic and complete", () => {
  const page = container.querySelector("main.festival-page");
  assert.equal(page !== null, true);
  assert.equal(page!.querySelectorAll("article.festival-notice").length, 1);
  assert.equal(page!.querySelector("h1.notice-title")?.textContent?.trim(), "Festival update");
  assert.equal(
    page!.querySelector("p.notice-copy")?.textContent?.trim(),
    "The lantern walk begins at dusk.",
  );
  assert.equal(page!.querySelector("nav[aria-label='Festival information']") !== null, true);

  const links = Array.from(page!.querySelectorAll("nav a"));
  assert.equal(links.length, 2);
  assert.equal(
    links[0].textContent?.trim(),
    "View the festival schedule, performances, and workshop times",
  );
  assert.equal(
    links[1].textContent?.trim(),
    "Read accessibility details, venue routes, and visitor support",
  );
  assert.equal(links.every((link) => !!link.getAttribute("href")), true);
  assert.equal(links.every((link) => link.tabIndex === 0), true);
  assert.equal(links.some((link) => Number(link.getAttribute("tabindex")) > 0), false);
});

it("uses block display for the heading and description", () => {
  const title = container.querySelector<HTMLElement>(".notice-title");
  const copy = container.querySelector<HTMLElement>(".notice-copy");
  assert.equal(title !== null, true);
  assert.equal(copy !== null, true);
  const view = container.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(title!).display, "block");
  assert.equal(view.getComputedStyle(copy!).display, "block");
});

it("keeps all notice text and links rendered and visible", () => {
  const page = container.querySelector<HTMLElement>("main.festival-page");
  assert.equal(page !== null, true);
  const doc = container.ownerDocument;
  const view = doc.defaultView!;
  const text = [
    page!.querySelector("h1"),
    page!.querySelector("p"),
    ...Array.from(page!.querySelectorAll("nav a")),
  ];

  for (const element of text) {
    assert.equal(element !== null, true);
    for (let ancestor: HTMLElement | null = element as HTMLElement; ancestor; ancestor = ancestor.parentElement) {
      const style = view.getComputedStyle(ancestor);
      assert.equal(style.display !== "none", true);
      assert.equal(style.visibility, "visible");
      assert.equal(Number(style.opacity) > 0, true);
    }
    const range = doc.createRange();
    range.selectNodeContents(element!);
    const rects = Array.from(range.getClientRects()).filter(
      (rect) => rect.width > 0 && rect.height > 0,
    );
    assert.equal(rects.length > 0, true);
    for (const rect of rects) {
      assert.equal(rect.left >= 0 && rect.top >= 0, true);
      assert.equal(rect.right <= doc.documentElement.clientWidth, true);
      assert.equal(rect.bottom <= doc.documentElement.clientHeight, true);
      for (let ancestor: HTMLElement | null = element as HTMLElement; ancestor; ancestor = ancestor.parentElement) {
        const style = view.getComputedStyle(ancestor);
        const box = ancestor.getBoundingClientRect();
        if (/^(hidden|clip|scroll|auto)$/.test(style.overflowX)) {
          assert.equal(rect.left >= box.left && rect.right <= box.right, true);
        }
        if (/^(hidden|clip|scroll|auto)$/.test(style.overflowY)) {
          assert.equal(rect.top >= box.top && rect.bottom <= box.bottom, true);
        }
      }
    }
    range.detach();
  }
});

it("leaves the inline links visible in their normal source order", () => {
  const links = Array.from(container.querySelectorAll<HTMLElement>(".festival-notice nav a"));
  assert.equal(links.length, 2);
  const view = container.ownerDocument.defaultView!;
  assert.equal(view.getComputedStyle(links[0]).display, "inline");
  assert.equal(view.getComputedStyle(links[1]).display, "inline");
  const following = view.Node.DOCUMENT_POSITION_FOLLOWING;
  assert.equal(
    links[0].compareDocumentPosition(links[1]) & following,
    following,
  );
});
