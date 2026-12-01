import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

const doc = container.ownerDocument;
const view = doc.defaultView!;
const rows = Array.from(container.querySelectorAll<HTMLTableRowElement>("tbody > tr"));
const rules = () => Array.from(doc.styleSheets).flatMap((sheet) =>
  Array.from(sheet.cssRules).filter((rule): rule is CSSStyleRule => rule.type === 1));

it("styles the header separately and uses child positions for alternating body rows", () => {
  assert.equal(rows.length, 4);
  const expected = ["rgb(237, 229, 250)", "rgb(224, 243, 239)", "rgb(237, 229, 250)", "rgb(224, 243, 239)"];
  rows.forEach((row, i) => assert.equal(view.getComputedStyle(row).backgroundColor, expected[i]));
  const header = container.querySelector("thead tr")!;
  const rowColor = view.getComputedStyle(header).backgroundColor;
  assert.equal(rowColor === "rgba(0, 0, 0, 0)" ?
    view.getComputedStyle(header.parentElement!).backgroundColor : rowColor, "rgb(160, 143, 199)");
  for (const [pattern, indices] of [[/:nth-child\((?:odd|2n\s*\+\s*1)\)/i, [0, 2]], [/:nth-child\((?:even|2n)\)/i, [1, 3]]] as const) {
    assert.equal(rules().some((rule) => pattern.test(rule.selectorText) &&
      rule.style.backgroundColor !== "" &&
      rows.every((row, i) => row.matches(rule.selectorText) === indices.includes(i as never)) &&
      !container.querySelector("thead tr")!.matches(rule.selectorText)), true);
  }
});

it("uses an exact audience value for both family rows and excludes both decoys", () => {
  assert.equal(rows.map((row) => row.getAttribute("data-audience")).join("|"), "family|adult|family evening|family");
  rows.forEach((row, i) => {
    const cell = row.querySelector("td")!;
    assert.equal(view.getComputedStyle(cell).color, i === 0 || i === 3 ? "rgb(100, 35, 110)" : "rgb(36, 33, 59)");
    assert.equal(view.getComputedStyle(cell).fontWeight, i === 0 || i === 3 ? "700" : "400");
  });
  assert.equal(rules().some((rule) => /\[data-audience\s*=\s*["']family["']\]/i.test(rule.selectorText) &&
    rule.style.color !== "" && rule.style.fontWeight !== "" &&
    rows.every((row, i) => row.matches(rule.selectorText) === (i === 0 || i === 3))), true);
});

it("generates heading decorations before and after without changing its text", () => {
  const heading = container.querySelector("h1")!;
  assert.equal(heading.textContent, "Festival Schedule");
  assert.equal(view.getComputedStyle(heading, "::before").content, '"★ "');
  assert.equal(view.getComputedStyle(heading, "::after").content, '" ✦"');
  assert.equal(rules().some((rule) => /::?before\b/i.test(rule.selectorText) && rule.style.content !== ""), true);
  assert.equal(rules().some((rule) => /::?after\b/i.test(rule.selectorText) && rule.style.content !== ""), true);
});
