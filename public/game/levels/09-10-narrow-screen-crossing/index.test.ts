import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("constrains the panel and joins the bridge to the gem landing", () => {
  const route = container.querySelector<HTMLElement>(".route");
  const panel = container.querySelector<HTMLElement>(".panel");
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(route);
  assert.exists(panel);
  assert.exists(bridge);
  assert.exists(landing);
  assert.exists(portal);
  if (!route || !panel || !bridge || !landing || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const tolerance = 2;
  assert.equal(panel.parentElement, route);
  assert.equal(view.getComputedStyle(panel).display, "inline-block");
  assert.equal(Math.abs(panel.getBoundingClientRect().width - 90) < tolerance, true);
  assert.equal(Math.abs(route.getBoundingClientRect().width - 90) < tolerance, true);
  assert.equal(Math.abs(bridge.getBoundingClientRect().right - landing.getBoundingClientRect().left) < tolerance, true);
  assert.equal(Math.abs(landing.getBoundingClientRect().right - portal.getBoundingClientRect().left) < tolerance, true);
  assert.equal(view.getComputedStyle(bridge).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
  assert.equal(landing.classList.contains("gem"), true);
});

it("allows only the designated panel and maximum widths", async () => {
  const response = await fetch("/game/levels/09-10-narrow-screen-crossing/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const css of [
    ".panel { max-width: none; }",
    ".panel { max-width: 100%; }",
    ".panel { max-width: 90px; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".panel { width: 90px; }",
    ".panel { max-width: 0; }",
    ".bridge { max-width: 100%; }",
    ".panel { max-width: 100% !important; }",
    "@media all { .panel { max-width: 100%; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
