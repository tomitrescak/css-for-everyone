import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("repairs the bridge while preserving the decorative blur", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const fog = container.querySelector<HTMLImageElement>(".fog");
  const start = container.querySelector<HTMLElement>("#start");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(bridge);
  assert.exists(fog);
  assert.exists(start);
  assert.exists(gem);
  assert.exists(portal);
  if (!bridge || !fog || !start || !gem || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(bridge);
  assert.equal(style.borderTopStyle, "solid");
  assert.equal(parseFloat(style.borderTopWidth) > 0, true);
  assert.equal(view.getComputedStyle(fog).filter, "blur(4px)");
  assert.equal(view.getComputedStyle(fog).pointerEvents, "none");
  assert.equal(fog.complete && fog.naturalWidth > 0, true);
  assert.equal(Math.abs(bridge.getBoundingClientRect().right - gem.getBoundingClientRect().left) < 2, true);
});

it("accepts only the intended repair", async () => {
  const response = await fetch("/game/levels/08-07-foggy-footbridge/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [".bridge { }", ".bridge { border-top: 3px solid #251d4b; }"]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".bridge { filter: blur(0); }",
    ".bridge { border-top: 1px solid red; }",
    ".block { border-top: 3px solid #251d4b; }",
    "@media all { .bridge { border-top: 3px solid #251d4b; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
