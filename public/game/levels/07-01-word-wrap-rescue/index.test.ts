import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("wraps the complete label and brings the normal-flow landing to the bridge", () => {
  const carrier = container.querySelector<HTMLElement>(".carrier");
  const route = container.querySelector<HTMLElement>(".route");
  const label = container.querySelector<HTMLElement>(".label");
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const landing = container.querySelector<HTMLElement>("#landing");
  assert.exists(carrier);
  assert.exists(route);
  assert.exists(label);
  assert.exists(bridge);
  assert.exists(landing);
  if (!carrier || !route || !label || !bridge || !landing) return;

  const view = container.ownerDocument.defaultView!;
  const carrierStyle = view.getComputedStyle(carrier);
  const labelStyle = view.getComputedStyle(label);
  const carrierRect = carrier.getBoundingClientRect();
  const routeRect = route.getBoundingClientRect();
  const bridgeRect = bridge.getBoundingClientRect();
  const landingRect = landing.getBoundingClientRect();
  const tolerance = 3 / (view.devicePixelRatio || 1) + 0.1;
  assert.equal(carrier.parentElement, route);
  assert.equal(carrierStyle.display, "inline-block");
  assert.equal(labelStyle.whiteSpace, "normal");
  assert.equal(labelStyle.overflowWrap, "anywhere");
  assert.equal(label.textContent?.trim(), "SupercalifragilisticexpialidociousFestival");
  assert.equal(label.scrollWidth <= label.clientWidth + 1, true);
  assert.equal(label.scrollHeight > parseFloat(labelStyle.lineHeight), true);
  assert.equal(Math.abs(carrierRect.width - routeRect.width) <= tolerance, true);
  assert.equal(Math.abs(bridgeRect.right - landingRect.left) <= tolerance, true);
  assert.equal(Math.abs(landingRect.left - routeRect.right) <= tolerance, true);
  assert.equal(view.getComputedStyle(bridge).borderTopStyle, "solid");
  assert.equal(view.getComputedStyle(landing).borderTopStyle, "solid");
});

it("allows only the specified label declarations", async () => {
  const response = await fetch("/game/levels/07-01-word-wrap-rescue/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as CampaignLevel;
  for (const css of [
    ".label { overflow-wrap: normal; }",
    ".label { overflow-wrap: anywhere; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".label { overflow-wrap: break-word; }",
    ".label { overflow: hidden; }",
    ".carrier { overflow-wrap: anywhere; }",
    ".label { overflow-wrap: anywhere !important; }",
    "@media all { .label { overflow-wrap: anywhere; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
