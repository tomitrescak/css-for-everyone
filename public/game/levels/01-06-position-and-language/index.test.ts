import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";

it("keeps the mixed sibling order and places position decoys beside the intended gaps", () => {
  const header = container.querySelector("header")!;
  const footer = container.querySelector("footer")!;
  const section = container.querySelector("section")!;
  const aside = container.querySelector("aside")!;
  const nav = container.querySelector("nav")!;

  assert.deepEqual(Array.from(header.children).map((child) => child.tagName.toLowerCase()), ["b", "b", "b", "b", "b", "i", "span", "u", "u", "u"]);
  assert.deepEqual(Array.from(footer.children).map((child) => child.tagName.toLowerCase()), ["i", "i", "i", "i"]);
  assert.deepEqual(Array.from(section.children).map((child) => child.tagName.toLowerCase()), ["u", "u", "b", "u", "u", "u"]);
  assert.deepEqual(Array.from(aside.children).map((child) => child.tagName.toLowerCase()), ["s", "b", "s", "s", "s", "s", "s", "s"]);
  assert.deepEqual(Array.from(nav.children).map((child) => child.tagName.toLowerCase()), ["em", "em", "em", "em"]);

  assert.equal(header.children[0].classList.contains("ground"), false);
  assert.equal(header.children[1].querySelector(".gem")?.getAttribute("alt"), "Gem 1");
  assert.equal(header.children[3].classList.contains("wall"), true);
  assert.equal(header.children[5].classList.contains("wall"), true);
  assert.equal(footer.children[3].classList.contains("ground"), false);
  assert.equal(footer.children[3].querySelector(".gem")?.getAttribute("alt"), "Gem 2");
  assert.equal(section.children[3].querySelector(".gem")?.getAttribute("alt"), "Gem 3");
  assert.equal(section.children[2].classList.contains("block"), true);
  assert.equal(section.children[4].classList.contains("wall"), true);
  assert.equal(section.children[5].classList.contains("wall"), true);
  assert.equal(aside.children[1].classList.contains("wall"), true);
  assert.equal(aside.children[4].querySelector(".gem")?.getAttribute("alt"), "Gem 4");
  assert.equal(aside.children[7].classList.contains("wall"), true);
});

it("separates child-position matches from type-position, adjacency, and last-type decoys", () => {
  assert.equal(container.querySelector("u:nth-child(4)")?.querySelector(".gem")?.getAttribute("alt"), "Gem 3");
  assert.equal(container.querySelector("section u:nth-of-type(4)")?.classList.contains("wall"), true);
  assert.equal(container.querySelector("header u:nth-of-type(3)")?.classList.contains("wall"), true);
  assert.equal(container.querySelector("section u:nth-of-type(3)")?.querySelector(".gem")?.getAttribute("alt"), "Gem 3");
  assert.deepEqual(
    Array.from(container.querySelectorAll("u:nth-child(even)")).map((element) => element.classList.contains("wall")),
    [false, true, false, false, true],
  );
  assert.deepEqual(
    Array.from(container.querySelectorAll("s:nth-child(odd)")).map((element) => element.classList.contains("ground")),
    [false, false, false, false],
  );
  assert.equal(container.querySelectorAll("aside s:nth-of-type(odd).wall").length, 1);
  assert.equal(container.querySelectorAll("aside s:nth-of-type(-n+5)").length, 5);
  assert.equal(container.querySelectorAll("aside s:nth-of-type(-n+5):not(.ground)").length, 3);
  assert.equal(container.querySelectorAll("aside s:nth-child(even).wall").length, 1);
  assert.deepEqual(
    Array.from(container.querySelectorAll("header b:has(+ b)")).map((element) => element.classList.contains("wall")),
    [false, false, false, true],
  );
  assert.equal(container.querySelector("header i:last-child"), null);
  assert.equal(container.querySelector("header i:last-of-type")?.classList.contains("wall"), true);
  assert.equal(container.querySelector("footer i:last-child")?.querySelector(".gem")?.getAttribute("alt"), "Gem 2");
  assert.equal(container.querySelector("footer i:last-of-type")?.querySelector(".gem")?.getAttribute("alt"), "Gem 2");
  assert.equal(container.querySelector("b:first-child")?.tagName.toLowerCase(), "b");
  assert.equal(container.querySelector("section b:first-of-type")?.classList.contains("wall"), true);
  assert.equal(container.querySelectorAll(".block.wall").length, 3);
  assert.deepEqual(
    Array.from(container.querySelectorAll(".wall")).map((wall) => wall.querySelectorAll(":scope > img").length),
    Array(container.querySelectorAll(".wall").length).fill(0),
  );
  assert.equal(container.querySelectorAll(":has(> img)").length, 5);
  assert.equal(container.querySelectorAll(":has(> img).wall").length, 0);
});

it("demonstrates inherited French, the fr-CA variant, and a non-arithmetic English barrier", () => {
  const nav = container.querySelector("nav")!;
  const panels = Array.from(nav.children);
  assert.equal(nav.getAttribute("lang"), "fr");
  assert.equal(panels[0].hasAttribute("lang"), false);
  assert.equal(panels[1].getAttribute("lang"), "fr-CA");
  assert.equal(panels[1].querySelector(".gem")?.getAttribute("alt"), "Gem 5");
  assert.equal(panels[2].getAttribute("lang"), "en");
  assert.equal(panels[2].classList.contains("wall"), true);
  assert.equal(panels[3].hasAttribute("lang"), false);
  assert.deepEqual(
    Array.from(container.querySelectorAll("em:lang(fr)")).map((element) => element.classList.contains("wall")),
    [false, false, false],
  );
  assert.equal(container.querySelector("em:lang(fr-CA)")?.querySelector(".gem")?.getAttribute("alt"), "Gem 5");
  assert.equal(container.querySelectorAll("em:nth-child(odd), em:nth-child(-n+3)").length, 3);
  assert.equal(container.querySelectorAll("em:nth-child(odd).wall").length, 1);
});

it("has nine unbordered required gap panels plus the wide first header panel", () => {
  const gaps = Array.from(container.querySelectorAll("footer > i, section > u, aside > s, nav > em")).filter(
    (element) => element.classList.contains("block") && !element.classList.contains("ground"),
  );
  // system.css gives these panels a 150px --block-width so they cannot be jumped.
  assert.equal(gaps.length, 1 + 1 + 4 + 3);
  assert.equal(container.querySelectorAll("header > b.block:not(.ground):not(.wall)").length, 1);
});

it("has five gems, ten striped barriers, four solid connectors, and both endpoints", () => {
  assert.equal(container.querySelectorAll(".gem").length, 5);
  assert.equal(container.querySelectorAll(".wall").length, 10);
  assert.equal(container.querySelectorAll("main.level > .ground.m").length, 4);
  assert.equal(container.querySelector("#start")?.classList.contains("ground"), true);
  assert.equal(container.querySelector("#portal")?.classList.contains("ground"), true);
});
