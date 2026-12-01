import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

function card(name: string) {
  const cards = container.querySelectorAll<HTMLElement>(`.card-${name}`);
  assert.equal(cards.length, 1);
  return cards[0];
}

function checkBox(element: HTMLElement, top: number, background: string) {
  const view = element.ownerDocument.defaultView!;
  const style = view.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  assert.equal(style.display !== "none", true);
  assert.equal(style.visibility, "visible");
  assert.equal(style.backgroundColor, background);
  assert.equal(rect.width, 320);
  assert.equal(rect.height, 100);
  const parent = element.parentElement!.getBoundingClientRect();
  assert.equal(rect.left - parent.left, 12);
  assert.equal(rect.top - parent.top, top);
}

function checkBorder(element: HTMLElement, side: "Top" | "Right" | "Bottom" | "Left", width: string, style: string, color: string) {
  const computed = element.ownerDocument.defaultView!.getComputedStyle(element);
  assert.equal(computed[`border${side}Width`], width);
  assert.equal(computed[`border${side}Style`], style);
  if (style !== "none") assert.equal(computed[`border${side}Color`], color);
}

it("renders Sun with its orange fill and four black borders", () => {
  const sun = card("sun");
  checkBox(sun, 12, "rgb(255, 140, 0)");
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    checkBorder(sun, side, "12px", "solid", "rgb(0, 0, 0)");
  }
});

it("renders Mint with its green fill and four dashed blue borders", () => {
  const mint = card("mint");
  checkBox(mint, 124, "rgb(82, 178, 115)");
  for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
    checkBorder(mint, side, "16px", "dashed", "rgb(23, 61, 120)");
  }
});

it("renders Sky with its blue fill and only a navy bottom border", () => {
  const sky = card("sky");
  checkBox(sky, 236, "rgb(100, 149, 237)");
  for (const side of ["Top", "Right", "Left"] as const) {
    checkBorder(sky, side, "0px", "none", "");
  }
  checkBorder(sky, "Bottom", "20px", "solid", "rgb(0, 0, 128)");
});
