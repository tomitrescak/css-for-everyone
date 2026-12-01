import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("places the solid bridge below the full masked hazard bounds", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const hazard = container.querySelector<HTMLElement>(".hazard");
  const warning = container.querySelector<HTMLElement>(".warning");
  const start = container.querySelector<HTMLElement>("#start");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(bridge);
  assert.exists(hazard);
  assert.exists(warning);
  assert.exists(start);
  assert.exists(gem);
  assert.exists(portal);
  if (!bridge || !hazard || !warning || !start || !gem || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const bridgeRect = bridge.getBoundingClientRect();
  const hazardRect = hazard.getBoundingClientRect();
  assert.equal(view.getComputedStyle(bridge).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(bridge).marginBottom, "0px");
  assert.equal(view.getComputedStyle(hazard).maskImage.includes("linear-gradient"), true);
  assert.equal(warning.textContent?.trim(), "DANGER");
  assert.equal(view.getComputedStyle(warning).maskImage, "none");
  assert.equal(Math.abs(bridgeRect.top - 60 - hazardRect.bottom - 26) < 1, true);
  assert.equal(Math.abs(start.getBoundingClientRect().right - bridgeRect.left) < 1, true);
  assert.equal(Math.abs(bridgeRect.right - gem.getBoundingClientRect().left) < 1, true);
  assert.equal(view.getComputedStyle(portal).borderTopStyle, "solid");
});

it("enforces exact bridge margin declarations", async () => {
  const response = await fetch("/game/levels/08-04-invisible-is-not-gone/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { margin-bottom: 60px; }",
    ".bridge { margin-bottom: 0px; }",
    ".bridge { margin-bottom: 0; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".bridge { margin-bottom: var(--missing); }",
    ".bridge { margin-bottom: initial; }",
    ".bridge { margin-bottom: 0px !important; }",
    ".hazard { display: none; }",
    "@media all { .bridge { margin-bottom: 0; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
