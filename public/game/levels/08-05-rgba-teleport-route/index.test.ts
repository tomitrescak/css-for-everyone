import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("matches the nontransparent gem destination, including alpha", () => {
  const start = container.querySelector<HTMLElement>(".teleport.start");
  const ends = Array.from(container.querySelectorAll<HTMLElement>(".teleport.end"));
  const gemEnd = ends.find((end) => end.classList.contains("gem"));
  assert.exists(start);
  assert.exists(gemEnd);
  assert.equal(ends.length, 2);
  if (!start || !gemEnd) return;
  const view = container.ownerDocument.defaultView!;
  const color = (element: HTMLElement) => view.getComputedStyle(element).backgroundColor;
  for (const endpoint of [start, ...ends]) assert.equal(endpoint.hasAttribute("data-color"), false);
  assert.equal(color(start), "rgba(32, 112, 180, 0.5)");
  assert.equal(color(gemEnd), color(start));
  assert.equal(ends.filter((end) => color(end) === color(start)).length, 1);
  assert.equal(view.getComputedStyle(gemEnd).borderTopStyle, "solid");
  assert.equal(Number.parseFloat(view.getComputedStyle(gemEnd).borderTopWidth) > 0, true);
});

it("allows only the intended selector and three specified alpha values", async () => {
  const response = await fetch("/game/levels/08-05-rgba-teleport-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const alpha of ["1", "0.5", "0.25"]) {
    const css = `.block.teleport.launch { background-color: rgba(32, 112, 180, ${alpha}); }`;
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".block.teleport.launch { background-color: rgba(32, 112, 180, 0); }",
    ".block.teleport.launch { background-color: rgba(32, 112, 180, 0.5) !important; }",
    ".teleport.end { background-color: rgba(32, 112, 180, 0.5); }",
    ".block.teleport.launch { opacity: 0.5; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
