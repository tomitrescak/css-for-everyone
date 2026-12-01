import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("fills the 240px parent and reaches the raised landing", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const slot = container.querySelector<HTMLElement>(".slot");
  const bridge = container.querySelector<HTMLElement>("#bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, slot, bridge, landing, portal]) assert.exists(element);
  if (!start || !slot || !bridge || !landing || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const near = (a: number, b: number) => Math.abs(a - b) < 2;
  const parent = slot.getBoundingClientRect();
  const child = bridge.getBoundingClientRect();
  const startRect = start.getBoundingClientRect();
  const landingRect = landing.getBoundingClientRect();
  const portalRect = portal.getBoundingClientRect();
  assert.equal(near(parent.width, 240), true);
  assert.equal(near(child.width, parent.width), true);
  assert.equal(near(child.left, parent.left), true);
  assert.equal(near(child.right, parent.right), true);
  assert.equal(near(startRect.right, child.left), true);
  assert.equal(near(parent.right, landingRect.left), true);
  assert.equal(near(startRect.top - landingRect.top, 20), true);
  assert.equal(near(landingRect.right, portalRect.left), true);
  assert.equal(near(landingRect.top, portalRect.top), true);
  assert.equal(landing.classList.contains("gem"), true);
  assert.equal(view.getComputedStyle(bridge).boxSizing, "border-box");
  for (const element of [start, bridge, landing, portal]) {
    assert.equal(view.getComputedStyle(element).borderTopStyle, "solid");
  }
});

it("accepts only the designated selectors and percentage widths", async () => {
  const response = await fetch("/game/levels/05-05-percentage-platform/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { width: 50%; }",
    ".bridge { width: 75%; }",
    ".bridge { width: 100%; }",
    ".bridge { width: 100.0%; }",
    "#bridge { width: 100%; }",
    "#bridge { width: 100.0%; }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".bridge { width: 240px; }",
    ".bridge { width: 100% !important; }",
    ".slot { width: 100%; }",
    ".bridge { left: 0; }",
    "@media all { .bridge { width: 100%; } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});
