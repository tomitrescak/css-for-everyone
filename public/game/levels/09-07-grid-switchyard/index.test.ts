import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("closes every gap between the three grid tiles and the gem landing", () => {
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
  assert.equal(view.getComputedStyle(route).display, "grid");
  assert.equal(view.getComputedStyle(route).gridTemplateColumns, "70px 70px 70px");
  assert.equal(landing.classList.contains("gem"), true);
  const items = [start, ...Array.from(tiles), landing, portal];
  for (const item of items) {
    assert.equal(view.getComputedStyle(item).borderTopStyle, "solid");
  }
  for (let index = 0; index < items.length - 1; index += 1) {
    const before = items[index].getBoundingClientRect();
    const after = items[index + 1].getBoundingClientRect();
    assert.equal(Math.abs(before.right - after.left) < 2, true);
    assert.equal(Math.abs(before.top - after.top) < 2, true);
  }
});

it("allows only the designated selector and exact track lists", async () => {
  const response = await fetch("/game/levels/09-07-grid-switchyard/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".route { grid-template-columns: 70px 180px 70px; }",
    ".route { grid-template-columns: 70px 70px 70px; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".route { grid-template-columns: 70px 120px 70px; }",
    ".route { grid-template-columns: 70px 70px 70px !important; }",
    ".route { width: 210px; }",
    ".bridge { grid-template-columns: 70px 70px 70px; }",
    "@media all { .route { grid-template-columns: 70px 70px 70px; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
