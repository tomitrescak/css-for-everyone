import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("raises the solid bridge end within stepping reach of the gem landing", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const landing = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, bridge, landing, portal]) assert.exists(element);
  if (!start || !bridge || !landing || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(bridge);
  const matrix = new view.DOMMatrix(style.transform);
  const startRect = start.getBoundingClientRect();
  const bridgeRect = bridge.getBoundingClientRect();
  const landingRect = landing.getBoundingClientRect();
  const portalRect = portal.getBoundingClientRect();
  const endX = bridgeRect.left + bridge.offsetWidth * matrix.a;
  const endY = bridgeRect.top;
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(matrix.b < 0, true);
  assert.equal(Math.abs(startRect.right - bridgeRect.left) < 2, true);
  assert.equal(Math.abs(startRect.top - (endY - bridge.offsetWidth * matrix.b)) < 2, true);
  assert.equal(Math.abs(landingRect.left - endX) < 5, true);
  assert.equal(endY - landingRect.top >= 0 && endY - landingRect.top <= 20, true);
  assert.equal(Math.abs(landingRect.right - portalRect.left) < 2, true);
});

it("accepts only the designated selector and rotation values", async () => {
  const response = await fetch("/game/levels/10-10-tilted-trail/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { transform: rotate(-3deg); }",
    ".bridge { transform: rotate(-8deg); }",
    ".bridge { transform: rotate(-10deg); }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".bridge { transform: rotate(-45deg); }",
    ".bridge { transform: translateY(-20px); }",
    ".bridge { transform: rotate(-10deg) !important; }",
    ".bridge { width: 220px; }",
    "#bridge { transform: rotate(-10deg); }",
    "@media all { .bridge { transform: rotate(-10deg); } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});
