import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("fits the solid bridge between the two 16px parent edges", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const slot = container.querySelector<HTMLElement>(".slot");
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, slot, bridge, landing, portal]) assert.exists(element);
  if (!start || !slot || !bridge || !landing || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const near = (a: number, b: number) => Math.abs(a - b) < 2;
  const parentRect = slot.getBoundingClientRect();
  const bridgeRect = bridge.getBoundingClientRect();
  const startRect = start.getBoundingClientRect();
  const landingRect = landing.getBoundingClientRect();
  const portalRect = portal.getBoundingClientRect();
  assert.equal(near(parentRect.width, 300), true);
  assert.equal(near(bridgeRect.width, 268), true);
  assert.equal(near(bridgeRect.left - parentRect.left, 16), true);
  assert.equal(near(parentRect.right - bridgeRect.right, 16), true);
  assert.equal(near(startRect.right, bridgeRect.left), true);
  assert.equal(near(bridgeRect.right, landingRect.left), true);
  assert.equal(near(landingRect.right, portalRect.left), true);
  assert.equal(landing.classList.contains("gem"), true);
  assert.equal(view.getComputedStyle(bridge).boxSizing, "border-box");
  for (const element of [start, bridge, landing, portal]) {
    assert.equal(view.getComputedStyle(element).borderTopStyle, "solid");
    assert.equal(near(element.getBoundingClientRect().top, startRect.top), true);
  }
});

it("accepts only the designated selector and width declarations", async () => {
  const response = await fetch("/game/levels/10-02-calculator-causeway/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { width: 100px; }",
    ".bridge { width: calc(100% - 32px); }",
    ".bridge { width: calc(100% - 16px - 16px); }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".bridge { width: 268px; }",
    ".bridge { width: calc(100%-32px); }",
    ".bridge { width: calc(100% - 32px) !important; }",
    ".bridge { left: 0; }",
    "#bridge { width: calc(100% - 32px); }",
    "@media all { .bridge { width: calc(100% - 32px); } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});
