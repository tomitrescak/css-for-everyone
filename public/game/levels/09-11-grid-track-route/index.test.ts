import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("closes both grid gutters while retaining the fixed tracks and route", () => {
  const route = container.querySelector<HTMLElement>(".route");
  const tiles = route?.querySelectorAll<HTMLElement>(":scope > .bridge");
  const start = container.querySelector<HTMLElement>("#start");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  assert.exists(route);
  assert.exists(start);
  assert.exists(landing);
  assert.exists(portal);
  assert.equal(tiles?.length, 3);
  if (!route || !tiles || tiles.length !== 3 || !start || !landing || !portal) return;
  const view = container.ownerDocument.defaultView!;
  const style = view.getComputedStyle(route);
  assert.equal(style.display, "grid");
  assert.equal(style.gridTemplateColumns, "70px 70px 70px");
  assert.equal(style.columnGap, "0px");
  assert.equal(landing.classList.contains("gem"), true);
  const items = [start, ...Array.from(tiles), landing, portal];
  for (const item of items) {
    assert.equal(view.getComputedStyle(item).borderTopStyle, "solid");
  }
  for (let i = 0; i < items.length - 1; i += 1) {
    const before = items[i].getBoundingClientRect();
    const after = items[i + 1].getBoundingClientRect();
    assert.equal(Math.abs(before.right - after.left) < 2, true);
    assert.equal(Math.abs(before.top - after.top) < 2, true);
  }
});

it("accepts only the designated selector and gap declarations", async () => {
  const response = await fetch("/game/levels/09-11-grid-track-route/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".route { column-gap: 110px; }",
    ".route { column-gap: 140px; }",
    ".route { column-gap: 0px; }",
    ".route { gap: 0px; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".route { column-gap: 20px; }",
    ".route { column-gap: 0px !important; }",
    ".route { grid-template-columns: 70px 70px 70px; }",
    ".bridge { column-gap: 0px; }",
    "@media all { .route { column-gap: 0px; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
