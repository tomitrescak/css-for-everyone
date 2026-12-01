import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("aligns the absolute solid bridge with both ledges", () => {
  const bridge = container.querySelector<HTMLElement>(".bridge");
  const slot = container.querySelector<HTMLElement>(".slot");
  const start = container.querySelector<HTMLElement>("#start");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(bridge);
  assert.exists(slot);
  assert.exists(start);
  assert.exists(gem);
  assert.exists(portal);
  if (!bridge || !slot || !start || !gem || !portal) return;

  const view = container.ownerDocument.defaultView!;
  const bridgeStyle = view.getComputedStyle(bridge);
  const rect = bridge.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  const startRect = start.getBoundingClientRect();
  const gemRect = gem.getBoundingClientRect();
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  assert.equal(view.getComputedStyle(slot).position, "relative");
  assert.equal(bridgeStyle.position, "absolute");
  assert.equal(bridgeStyle.bottom, "0px");
  assert.equal(bridgeStyle.borderTopStyle, "solid");
  assert.equal(near(rect.bottom, slotRect.bottom), true);
  assert.equal(near(rect.left, startRect.right), true);
  assert.equal(near(rect.right, gemRect.left), true);
  assert.equal(near(rect.top, startRect.top), true);
  assert.equal(near(rect.top, gemRect.top), true);
  assert.equal(view.getComputedStyle(portal).borderTopStyle, "solid");
});

it("enforces the exact bridge selectors and bottom values", async () => {
  const response = await fetch("/game/levels/11-07-backdrop-bridge/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".bridge { bottom: 60px; }",
    ".bridge { bottom: 0px; }",
    ".bridge { bottom: 0; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".bridge { bottom: var(--missing); }",
    ".bridge { bottom: auto; }",
    ".bridge { bottom: 0px !important; }",
    ".slot { height: 20px; }",
    "@media all { .bridge { bottom: 0; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
