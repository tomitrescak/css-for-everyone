import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("supports the pictured crossing with a solid top border", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const image = bridge?.querySelector<HTMLImageElement>("img");
  const start = container.querySelector<HTMLElement>("#start");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(bridge);
  assert.exists(image);
  assert.exists(start);
  assert.exists(gem);
  assert.exists(portal);
  if (!bridge || !image || !start || !gem || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const border = view.getComputedStyle(bridge);
  assert.equal(image.complete && image.naturalWidth > 0, true);
  assert.equal(border.borderTopStyle, "solid");
  assert.equal(parseFloat(border.borderTopWidth) > 0, true);
  assert.equal(view.getComputedStyle(start).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(gem).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(portal).borderTopStyle, "solid");
  assert.equal(Math.abs(start.getBoundingClientRect().right - bridge.getBoundingClientRect().left) < 2, true);
  assert.equal(Math.abs(bridge.getBoundingClientRect().right - gem.getBoundingClientRect().left) < 2, true);
});

it("allows only the intended border repair", async () => {
  const response = await fetch("/game/levels/08-02-painted-gap/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [".bridge { }", ".bridge { border-top: 3px solid #251d4b; }"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".bridge { filter: grayscale(100%); }",
    ".bridge { border-top: 1px solid red; }",
    ".block { border-top: 3px solid #251d4b; }",
    "@media all { .bridge { border-top: 3px solid #251d4b; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
