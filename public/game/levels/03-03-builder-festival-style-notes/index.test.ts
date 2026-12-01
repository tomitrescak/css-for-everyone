import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("gives both notice cards the shared warm fill", () => {
  const cards = container.querySelectorAll<HTMLElement>(".notice-card");
  assert.equal(cards.length, 2);
  const view = container.ownerDocument.defaultView!;
  for (const card of cards) {
    assert.equal(view.getComputedStyle(card).backgroundColor, "rgb(255, 241, 210)");
  }
});

it("keeps every named festival text item visible and unchanged from the starter", () => {
  const main = container.querySelector<HTMLElement>("main.level");
  const cards = container.querySelectorAll<HTMLElement>(".notice-card");
  assert.equal(main !== null, true);
  assert.equal(cards.length, 2);

  const doc = container.ownerDocument;
  const view = doc.defaultView!;
  const check = (condition: boolean, reason: string) => {
    if (!condition) throw new Error(reason);
    assert.equal(condition, true);
  };
  const exactText = (
    element: HTMLElement | null,
    expected: string,
    expectedColor: string,
    expectedFontSize: string,
  ) => {
    check(element !== null, `Missing required festival text: ${expected}`);
    check(
      element!.textContent?.replace(/\s+/g, " ").trim() === expected,
      `Festival text does not match the required copy: ${expected}`,
    );
    const walker = doc.createTreeWalker(element!, view.NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (!node.textContent?.trim()) continue;
      const parent = node.parentElement!;
      const style = view.getComputedStyle(parent);
      check(style.color === expectedColor, `Text color changed from the starter: ${node.textContent?.trim()}`);
      check(style.fontSize === expectedFontSize, `Text size changed from the starter: ${node.textContent?.trim()}`);

      const ancestors: HTMLElement[] = [];
      for (let current: HTMLElement | null = parent; current; current = current.parentElement) {
        ancestors.push(current);
        const ancestorStyle = view.getComputedStyle(current);
        check(ancestorStyle.display !== "none", "A required text ancestor is display:none.");
        check(ancestorStyle.opacity === "1", "A required text ancestor became transparent.");
      }
      check(style.visibility === "visible", "A required text descendant is not visible.");

      const range = doc.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0);
      check(rects.length > 0, "A required text descendant has no visible text box.");
      for (const rect of rects) {
        check(rect.left >= 0 && rect.top >= 0 &&
          rect.right <= doc.documentElement.clientWidth &&
          rect.bottom <= doc.documentElement.clientHeight,
        "A required text descendant is outside the preview.");
        for (const ancestor of ancestors) {
          const ancestorStyle = view.getComputedStyle(ancestor);
          const box = ancestor.getBoundingClientRect();
          if (/^(hidden|clip|scroll|auto)$/.test(ancestorStyle.overflowX)) {
            check(rect.left >= box.left && rect.right <= box.right, "A required text descendant is horizontally clipped.");
          }
          if (/^(hidden|clip|scroll|auto)$/.test(ancestorStyle.overflowY)) {
            check(rect.top >= box.top && rect.bottom <= box.bottom, "A required text descendant is vertically clipped.");
          }
        }
      }
      range.detach();
    }
  };

  exactText(main!.querySelector<HTMLElement>("h1"), "Campus Arts Festival", "rgb(53, 42, 59)", "24px");
  exactText(
    main!.querySelector<HTMLElement>(":scope > p"),
    "Find a creative moment to share with friends and family.",
    "rgb(53, 42, 59)",
    "14px",
  );
  exactText(
    main!.querySelector<HTMLElement>("footer p"),
    "Free entry · Campus Arts Festival",
    "rgb(53, 42, 59)",
    "13px",
  );

  const expectedCards = [
    {
      title: "Printmaking workshop",
      description: "Make a colorful print to take home.",
      time: "Saturday · 10:00 AM",
    },
    {
      title: "Outdoor concert",
      description: "Hear local bands beneath the garden lights.",
      time: "Saturday · 6:30 PM",
    },
  ];

  cards.forEach((card, index) => {
    const expected = expectedCards[index];
    exactText(card.querySelector<HTMLElement>("h2"), expected.title, "rgb(77, 40, 90)", "18px");
    const paragraphs = card.querySelectorAll<HTMLElement>("p");
    assert.equal(paragraphs.length, 2);
    exactText(paragraphs[0], expected.description, "rgb(53, 42, 59)", "16px");
    exactText(
      paragraphs[1].querySelector<HTMLElement>("strong"),
      expected.time,
      "rgb(86, 42, 34)",
      "16px",
    );
  });
});
