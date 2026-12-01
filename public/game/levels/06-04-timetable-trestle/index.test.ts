import { container } from "dom-testing";
import { assert, it } from "skillpies-testing";
import { parse } from "yaml";
import { findRestrictionViolations } from "../../../../app/game-rules.ts";
import { normalizeLevelRestrictions, type CampaignLevel } from "../../../../app/level-types.ts";

it("reduces both sides of the landing cell without changing the table", () => {
  const launch = container.querySelector<HTMLElement>("#launch");
  const landing = container.querySelector<HTMLElement>("#landing");
  const portal = container.querySelector<HTMLElement>("#portal");
  const cell = container.querySelector<HTMLTableCellElement>("td.route-cell");
  assert.exists(launch);
  assert.exists(landing);
  assert.exists(portal);
  assert.exists(cell);
  assert.equal(container.querySelector("table caption")?.textContent?.trim(), "Festival timetable");
  assert.equal(container.querySelectorAll("thead th[scope=col]").length, 2);
  if (!launch || !landing || !portal || !cell) return;

  const view = container.ownerDocument.defaultView!;
  for (const header of container.querySelectorAll<HTMLElement>("thead th")) {
    assert.equal(view.getComputedStyle(header).borderLeftStyle, "none");
    assert.equal(view.getComputedStyle(header).outlineStyle, "solid");
  }
  const style = view.getComputedStyle(cell);
  // The actual run decides whether the remaining gaps are crossable.
  // Both sides must be reduced from the 80px starter; touching is not required.
  assert.equal(parseFloat(style.paddingLeft) < 80, true);
  assert.equal(parseFloat(style.paddingRight) < 80, true);
});

it("allows only the landing cell selector and padding property", async () => {
  const response = await fetch("/game/levels/06-04-timetable-trestle/level.yaml");
  assert.equal(response.ok, true);
  const definition = parse(await response.text()) as { restrictions: CampaignLevel["restrictions"] };
  const level = { restrictions: normalizeLevelRestrictions(definition.restrictions) } as unknown as CampaignLevel;
  for (const css of [
    ".route-cell { padding: 0 80px; }",
    ".route-cell { padding: 0; }",
    ".route-cell { padding: 0px; }",
    ".route-cell { padding: 0 0; }",
    ".route-cell { padding: 0 0px; }",
    ".route-cell { padding: 0px 0px; }",
    ".route-cell { padding: 0 8px; }",
    ".route-cell { padding: 0 16px; }",
    ".route-cell { padding: 0 40px; }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length, 0);
  }
  for (const css of [
    ".launch-cell { padding: 0; }",
    ".route-cell { width: 110px; }",
    ".route-cell { border: 0; }",
    ".route-cell { padding: var(--missing); }",
    ".route-cell { padding: 0; padding: var(--missing); }",
    ".route-cell { padding: 0 !important; }",
    ".route-cell { padding: 12px; }",
    ".route-cell { padding: initial; }",
    ".route-cell { --x: 0; padding: var(--x); }",
    ".route-cell { padding: 0\\70x; }",
    ".route-cell { & { padding: 0; } }",
    "@media all { .route-cell { padding: 0; } }",
  ]) {
    assert.equal(findRestrictionViolations(level, { html: "", css }).length > 0, true);
  }
});
