import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("pins the solid badge at the ledges within its positioned frame", () => {
  const start = container.querySelector<HTMLElement>("#start");
  const frame = container.querySelector<HTMLElement>(".slot");
  const badge = container.querySelector<HTMLElement>("#badge");
  const gem = container.querySelector<HTMLElement>(".gem");
  const portal = container.querySelector<HTMLElement>("#portal");
  for (const element of [start, frame, badge, gem, portal]) assert.exists(element);
  if (!start || !frame || !badge || !gem || !portal) return;

  const view = container.ownerDocument.defaultView!;
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  const frameRect = frame.getBoundingClientRect();
  const badgeRect = badge.getBoundingClientRect();
  const startRect = start.getBoundingClientRect();
  const gemRect = gem.getBoundingClientRect();
  const portalRect = portal.getBoundingClientRect();
  assert.equal(view.getComputedStyle(frame).position, "relative");
  assert.equal(view.getComputedStyle(badge).position, "absolute");
  assert.equal(view.getComputedStyle(badge).bottom, "40px");
  assert.equal(near(frameRect.bottom - badgeRect.bottom, 40), true);
  assert.equal(near(badgeRect.left, startRect.right), true);
  assert.equal(near(badgeRect.right, gemRect.left), true);
  assert.equal(near(badgeRect.top, startRect.top), true);
  assert.equal(near(badgeRect.top, gemRect.top), true);
  assert.equal(near(gemRect.top - portalRect.top, 20), true);
  for (const element of [start, badge, gem, portal]) {
    assert.equal(view.getComputedStyle(element).borderTopStyle, "solid");
  }
});

it("accepts only the designated selectors and bottom values", async () => {
  const response = await fetch("/game/levels/05-02-pin-the-badge/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".badge { bottom: 0; }",
    ".badge { bottom: 0px; }",
    ".badge { bottom: 40px; }",
    ".badge { bottom: 40.0px; }",
    "#badge { bottom: 40px; }",
    "#badge { bottom: 40.0px; }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  for (const css of [
    ".slot { bottom: 40px; }",
    ".badge { bottom: 20px; }",
    ".badge { bottom: 40px !important; }",
    ".badge { top: 0; }",
    "@media all { .badge { bottom: 40px; } }",
  ]) assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
});
